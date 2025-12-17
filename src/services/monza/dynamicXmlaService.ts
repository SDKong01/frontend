/**
 * Dynamic XMLA Service for Monza
 * 
 * This service supports two connection modes controlled by the environment variable:
 * NEXT_PUBLIC_MONZA_CONNECTION_MODE
 * 
 * - 'proxy' (default): Uses Next.js API proxy at /api/proxy/monza/xmla
 * - 'service': Makes direct calls to the backend server
 * 
 * When using 'service' mode, ensure CORS is properly configured on the backend server.
 * The proxy mode helps avoid CORS issues during development.
 */

import QueryOptimizer from '@/utilities/queryOptimizer';
import type {
    Connection,
    StoredConnection,
    CubeMetadata,
    FieldInfo,
    DiscoveredFields,
    calculatedMember,
    ConnectionTestResult,
    CubeMetadataAPIResponse,
    QueryOptimizerAnalysis,
    CubeHierarchy,
    CubeDimension,
    Aggregator,
    CubeMeasure
} from '@/types/monza/dynamicXmlaService';
import { FilterValues } from '@/types/monza/utils';
import { v4 as uuidv4 } from "uuid";
import { getAccessToken } from "@/contexts/auth/reducers";


class DynamicXMLAService {
    private connections: Map<string, StoredConnection>;
    private activeConnectionId: string | null;
    private sessionIds: Map<string, string>;
    private cubeMetadata?: CubeMetadata[];
    private isRefreshingToken = false;

    constructor() {
        this.connections = new Map<string, StoredConnection>();
        this.activeConnectionId = null;
        this.sessionIds = new Map<string, string>(); // Store session IDs per connection
    }

    // Get connection mode from environment variable
    private getConnectionMode(): 'proxy' | 'service' {
        const mode = process.env['NEXT_PUBLIC_MONZA_CONNECTION_MODE'] || 'proxy';
        return mode === 'service' ? 'service' : 'proxy';
    }

    // Get the appropriate URL based on connection mode
    private getXMLAUrl(): string {
        const connectionMode = this.getConnectionMode();
        if (connectionMode === 'service') {
            return process.env['NEXT_PUBLIC_MONZA_DEFAULT_OLAP_URL'] || 'http://3.135.214.254:8080/monza/xmla';
        } else {
            return '/api/proxy/monza/xmla';
        }
    }

    // Get the appropriate API URL based on connection mode
    private getAPIUrl(): string {
        const connectionMode = this.getConnectionMode();
        if (connectionMode === 'service') {
            return process.env['NEXT_PUBLIC_MONZA_API_URL'] || 'http://3.135.214.254:8080';
        } else {
            return process.env['NEXT_PUBLIC_MONZA_API_URL'] || 'http://localhost';
        }
    }

    

    async getHTTPToken(): Promise<Record<string, string> | null> {
        try {
            if (typeof window !== 'undefined' && !this.isRefreshingToken) {
                const token = await getAccessToken();
                if (token) {
                    return { 'Authorization': `Bearer ${token}` };
                }
            }
        } catch (error) {
            console.warn('Failed to get OIDC token:', error);
            if (!this.isRefreshingToken) {
                this.isRefreshingToken = true;
            }
        }
        return null;
    }

    // Set the active connection
    async setActiveConnection(connection: Connection): Promise<boolean> {
        if (!connection || !connection.id) {
            throw new Error('Invalid connection provided');
        }

        this.activeConnectionId = connection.id;

        // Store connection locally - no external API call needed
        try {
            // Validate connection details
            if (!connection.url) {
                throw new Error('Connection URL is required');
            }

            // Store connection details locally
            this.connections.set(connection.id, {
                ...connection,
                baseUrl: connection.url // Use the actual XMLA server URL
            });
            return true;
        } catch (error) {
            console.error('Failed to set active connection:', error);
            throw error;
        }
    }

    // Get the current active connection
    getActiveConnection(): StoredConnection | null {
        if (!this.activeConnectionId) {
            return null;
        }
        return this.connections.get(this.activeConnectionId) || null;
    }

    // Begin a new session for the active connection
    async beginSession(): Promise<string | null> {
        const connection = this.getActiveConnection();
        if (!connection) {
            throw new Error('No active connection set. Please select a connection first.');
        }

        try {
            const beginSessionXml = `
                <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
                               xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
                               xmlns:xsd="http://www.w3.org/2001/XMLSchema">
                    <soap:Header/>
                    <soap:Body>
                        <BeginSession xmlns="urn:schemas-microsoft-com:xml-analysis"/>
                    </soap:Body>
                </soap:Envelope>`;

            const response = await this.makeXMLARequest(beginSessionXml);

            // Extract session ID from response
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(response, 'text/xml');

            let sessionElement = xmlDoc.querySelector('SessionId');

            if (!sessionElement) {
                sessionElement = xmlDoc.querySelector('*[SessionId]');
            }

            if (!sessionElement) {
                sessionElement = xmlDoc.querySelector('soap\\:Header SessionId, Header SessionId');
            }

            if (!sessionElement) {
                sessionElement = xmlDoc.querySelector('[SessionId]');
            }

            if (sessionElement) {
                const sessionId = sessionElement.textContent || sessionElement.getAttribute('SessionId');
                this.sessionIds.set(this.activeConnectionId || '', sessionId || '');
                return sessionId;
            } else {
                const fallbackSessionId = 'fallback-session-' + Date.now();
                this.sessionIds.set(this.activeConnectionId || '', fallbackSessionId);
                return fallbackSessionId;
            }
        } catch (error) {
            console.error('Error beginning session:', error);
            const fallbackSessionId = 'fallback-session-' + Date.now();
            this.sessionIds.set(this.activeConnectionId || '', fallbackSessionId);
            return fallbackSessionId;
        }
    }

    // Execute a query with session management and retry logic
    async executeQuery(
        query: string,
        // catalog: string | null = null,
        format: 'Tabular' | 'Multidimensional' | 'Raw' = 'Tabular',
        maxRetries: number = 2
    ): Promise<string> {
        const connection = this.getActiveConnection();
        if (!connection) {
            throw new Error('No active connection set. Please select a connection first.');
        }

        // const targetCatalog = catalog || connection.catalog || 'Monza';
        const targetCatalog = 'Monza Catalog'; // Force using Monza Catalog for now
        let lastError: unknown;

        // Analyze query complexity and provide suggestions
        const analysis: QueryOptimizerAnalysis = QueryOptimizer.analyzeQuery(query);

        if (analysis.complexity === 'high' && analysis.suggestions.length > 0) {
            console.warn('High complexity query detected. Consider optimization suggestions:', analysis.suggestions);
        }

        for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
            try {
                // Ensure we have a session for this connection
                if (!this.sessionIds.has(this.activeConnectionId || '')) {
                    await this.beginSession();
                }

                const sessionId = this.sessionIds.get(this.activeConnectionId || '');
                let executeXml;

                if (sessionId && !sessionId.startsWith('fallback-session-')) {
                    executeXml = `
                        <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
                                       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
                                       xmlns:xsd="http://www.w3.org/2001/XMLSchema">
                            <soap:Header>
                                <Session xmlns="urn:schemas-microsoft-com:xml-analysis" SessionId="${sessionId}" />
                            </soap:Header>
                            <soap:Body>
                                <Execute xmlns="urn:schemas-microsoft-com:xml-analysis">
                                    <Command>
                                        <Statement>
                                            ${query}
                                        </Statement>
                                    </Command>
                                    <Properties>
                                        <PropertyList>
                                            <Catalog>${targetCatalog}</Catalog>
                                            <Format>${format}</Format>
                                            <Timeout>300</Timeout>
                                        </PropertyList>
                                    </Properties>
                                </Execute>
                            </soap:Body>
                        </soap:Envelope>`;
                } else {
                    executeXml = `
                        <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
                                       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
                                       xmlns:xsd="http://www.w3.org/2001/XMLSchema">
                            <soap:Header/>
                            <soap:Body>
                                <Execute xmlns="urn:schemas-microsoft-com:xml-analysis">
                                    <Command>
                                        <Statement>
                                            ${query}
                                        </Statement>
                                    </Command>
                                    <Properties>
                                        <PropertyList>
                                            <Catalog>${targetCatalog}</Catalog>
                                            <Format>${format}</Format>
                                            <Timeout>300</Timeout>
                                        </PropertyList>
                                    </Properties>
                                </Execute>
                            </soap:Body>
                        </soap:Envelope>`;
                }

                const timeout = analysis.complexity === 'high' ? 1800000 : 1200000;
                const response = await this.makeXMLARequest(executeXml, timeout);
                return response;

            } catch (error) {
                lastError = error;
                console.error(`Attempt ${attempt} failed:`, error instanceof Error ? error.message : String(error));

                if (attempt <= maxRetries) {
                    const waitTime = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
                    await new Promise(resolve => setTimeout(resolve, waitTime));

                    try {
                        await this.beginSession();
                    } catch (sessionError) {
                        console.warn('Failed to start new session for retry:', sessionError);
                    }
                }
            }
        }

        throw new Error(`Query execution failed after ${maxRetries + 1} attempts. Last error: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
    }

    // Execute a specific MDX query
    async executeMDX(
        mdxQuery: string,
        // catalog: string | null = null,
        format: 'Tabular' | 'Multidimensional' | 'Raw' = 'Tabular'
    ): Promise<string> {
        return this.executeQuery(mdxQuery, format);
    }

    // Make the actual HTTP request with enhanced timeout and retry logic
    async makeXMLARequest(xmlBody: string, timeout: number = 1800000): Promise<string> {
        const connection = this.getActiveConnection();
        if (!connection) {
            throw new Error('No active connection set. Please select a connection first.');
        }

        try {
            const xmlaUrl = this.getXMLAUrl();
            const connectionMode = this.getConnectionMode();

            // Get token header if available
            const tokenHeader = await this.getHTTPToken();

            // Configure fetch options based on connection mode
            const fetchOptions: RequestInit = {
                method: 'POST',
                body: xmlBody,
                headers: {
                    ...(connectionMode === 'service'
                        ? {
                            'Content-Type': 'text/xml; charset=utf-8',
                            'Accept': 'text/xml, application/xml, */*',
                        }
                        : {
                            'Content-Type': 'text/xml',
                            'SOAPAction': 'urn:schemas-microsoft-com:xml-analysis:Execute',
                            'Accept': 'text/xml, application/xml, */*',
                            'User-Agent': 'XMLA-Client/1.0'
                        }),
                    ...(tokenHeader || {})
                }
            };

            if (connectionMode === 'service') {
                fetchOptions.mode = 'cors';
                fetchOptions.credentials = 'include';
            }

            // Make request to either proxy or direct service based on connection mode
            const response = await fetch(xmlaUrl, fetchOptions);

            if (!response.ok) {
                throw new Error(`XMLA Server Error: ${response.status} - ${response.statusText}`);
            }

            // Read the response as text
            const responseText = await response.text();

            if (!responseText) {
                throw new Error('Empty response from XMLA server');
            }

            return responseText;

        } catch (error) {
            const connectionMode = this.getConnectionMode();
            console.error(`XMLA ${connectionMode} request failed:`, error);

            if (error instanceof Error) {
                if (error.message.includes('timed out')) {
                    throw new Error(`XMLA query timed out after ${timeout / 1000} seconds. This is normal for complex queries. Consider:\n1. Simplifying your query\n2. Adding more specific filters\n3. Breaking the query into smaller parts\n4. Using the query optimizer`);
                } else if (error.message.includes('Failed to fetch') || error.message.includes('Cannot connect')) {
                    const serverInfo = connectionMode === 'service'
                        ? `XMLA server at ${this.getXMLAUrl()}`
                        : `proxy server (mode: ${connectionMode})`;
                    throw new Error(`Cannot connect to ${serverInfo}. Please ensure:\n1. Server is running and accessible\n2. ${connectionMode === 'service' ? 'CORS is properly configured on the server' : 'Proxy is working correctly'}\n3. Network connectivity is working\n4. Server URL is correct`);
                } else if (error.message.includes('HTTP error') || error.message.includes('XMLA Server Error')) {
                    throw new Error(`XMLA server error (mode: ${connectionMode}): ${error.message}. Please check:\n1. Server is running properly\n2. Authentication credentials are correct\n3. The requested operation is supported`);
                } else {
                    throw new Error(`Unexpected error (mode: ${connectionMode}): ${error.message}`);
                }
            }

            throw error;
        }
    }


    // End the current session
    async endSession(): Promise<void> {
        const connection = this.getActiveConnection();
        if (!connection || !this.activeConnectionId || !this.sessionIds.has(this.activeConnectionId)) {
            return;
        }

        try {
            const sessionId = this.sessionIds.get(this.activeConnectionId);
            const endSessionXml = `
                <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
                               xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
                               xmlns:xsd="http://www.w3.org/2001/XMLSchema">
                    <soap:Header>
                        <Session xmlns="urn:schemas-microsoft-com:xml-analysis" SessionId="${sessionId}" />
                    </soap:Header>
                    <soap:Body>
                        <EndSession xmlns="urn:schemas-microsoft-com:xml-analysis"/>
                    </soap:Body>
                </soap:Envelope>`;

            await this.makeXMLARequest(endSessionXml);
            this.sessionIds.delete(this.activeConnectionId);
        } catch (error) {
            console.error('Error ending session:', error);
            this.sessionIds.delete(this.activeConnectionId);
            throw error;
        }
    }

    // Get current session ID
    getSessionId(): string | undefined {
        if (!this.activeConnectionId) return undefined;
        return this.sessionIds.get(this.activeConnectionId);
    }

    // Check if session is active
    isSessionActive(): boolean {
        return this.activeConnectionId !== null && this.sessionIds.has(this.activeConnectionId);
    }

    // Test XMLA connection
    async testConnection(): Promise<ConnectionTestResult> {
        const connection = this.getActiveConnection();
        if (!connection) {
            throw new Error('No active connection set. Please select a connection first.');
        }

        try {
            const sessionId = await this.beginSession();

            if (sessionId) {
                try {
                    await this.endSession();
                } catch (endSessionError) {
                    console.warn('Could not end test session:', endSessionError);
                }

                return {
                    success: true,
                    message: 'XMLA connection established successfully',
                    sessionId: sessionId,
                    connectionName: connection.name
                };
            } else {
                throw new Error('Failed to establish XMLA session');
            }
        } catch (error) {
            console.error('XMLA connection test failed:', error);
            return {
                success: false,
                message: error instanceof Error ? error.message : String(error),
                error: error instanceof Error ? error : new Error(String(error)),
                connectionName: connection.name
            };
        }
    }

    // Fetch cube metadata from external API
    async fetchCubeMetadata(): Promise<CubeMetadataAPIResponse> {
        try {
            const apiUrl = this.getAPIUrl();
            const tokenHeader = await this.getHTTPToken();

            // Make request to either proxy or direct service based on connection mode
            const response = await fetch(`${apiUrl}/admin/cubes/list`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json, text/xml, */*',
                    ...(tokenHeader || {})
                }
            });

            if (!response.ok && response instanceof Response) {
                throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
            }

            const contentType = response.headers.get('content-type');
            let data;

            if (contentType && contentType.includes('application/json')) {
                // Parse as JSON
                const jsonResponse = await response.json();

                // ✅ If array of cube objects containing XML strings
                if (Array.isArray(jsonResponse)) {
                    data = jsonResponse.map(item => {
                        if(item.active){
                            const parsed = item.xml ? this.parseXmlToJson(item.xml) : null;
                            return {
                                ...item,
                                parsedXml: parsed
                            };
                        }
                        return null;
                    }).filter((item: any) => item !== null);
                } else {
                    // Just in case it's a single object
                    data = jsonResponse.xml
                        ? { ...jsonResponse, parsedXml: this.parseXmlToJson(jsonResponse.xml) }
                        : jsonResponse;
                }

            } else if (contentType && (contentType.includes('text/xml') || contentType.includes('application/xml'))) {
                // Parse plain XML response
                const xmlText = await response.text();
                data = this.parseXmlToJson(xmlText);

            } else {
                // Fallback — try JSON first, then XML
                try {
                    const jsonResponse = await response.json();

                    if (Array.isArray(jsonResponse)) {
                        data = jsonResponse.map(item => ({
                            ...item,
                            parsedXml: item.xml ? this.parseXmlToJson(item.xml) : null
                        }));
                    } else {
                        data = jsonResponse.xml
                            ? { ...jsonResponse, parsedXml: this.parseXmlToJson(jsonResponse.xml) }
                            : jsonResponse;
                    }

                } catch {
                    const text = await response.text();
                    data = this.parseXmlToJson(text);
                }
            }

            // ✅ Store the metadata for drill-down operations
            this.cubeMetadata = data;
            return data;
        } catch (error) {
            console.error('Error fetching cube metadata from API:', error);
            throw new Error(`Failed to fetch cube metadata: ${error instanceof Error ? error.message : String(error)}. Please ensure the API endpoint is accessible.`);
        }
    }


    // Parse XML response to JSON format
    parseXmlToJson(xmlText: string): CubeMetadata[] {
        try {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

            // Check for parsing errors
            const parseError = xmlDoc.querySelector('parsererror');
            if (parseError) {
                throw new Error('Failed to parse XML response');
            }

            const cubes: CubeMetadata[] = [];
            const cubeElements = xmlDoc.querySelectorAll('Cube');

            cubeElements.forEach(cubeElement => {
                const cubeName = cubeElement.getAttribute('name');
                if (!cubeName) return;

                const tableElement = cubeElement.querySelector('Table');
                const tableName = tableElement ? tableElement.getAttribute('name') : '';

                const cube: CubeMetadata = {
                    name: cubeName,
                    tableName: tableName || '',
                    dimensions: [],
                    measures: [],
                    calculatedMembers: []
                };

                // --- Parse Dimensions ---
                const dimensionElements = cubeElement.querySelectorAll('Dimension');
                dimensionElements.forEach(dimElement => {
                    const dimName = dimElement.getAttribute('name');
                    if (!dimName) return;

                    const dimension: CubeDimension = {
                        name: dimName,
                        hierarchies: []
                    };

                    // --- Parse Hierarchies ---
                    const hierarchyElements = dimElement.querySelectorAll('Hierarchy');
                    hierarchyElements.forEach(hierElement => {
                        const hierarchy: CubeHierarchy = {
                            name: hierElement.getAttribute('allMemberName') || 'Hierarchy',
                            allMemberName: hierElement.getAttribute('allMemberName') || 'All',
                            hasAll: hierElement.getAttribute('hasAll') === 'true',
                            levels: []
                        };

                        // --- Parse Levels ---
                        const levelElements = hierElement.querySelectorAll('Level');
                        levelElements.forEach(levelElement => {
                            const levelName = levelElement.getAttribute('name');
                            const levelColumn = levelElement.getAttribute('column');
                            if (levelName && levelColumn) {
                                hierarchy.levels.push({
                                    name: levelName,
                                    column: levelColumn
                                });
                            }
                        });

                        dimension.hierarchies.push(hierarchy);
                    });

                    cube?.dimensions?.push(dimension);
                });

                // --- Parse Measures ---
                const measureElements = cubeElement.querySelectorAll('Measure');
                measureElements.forEach(measureElement => {
                    const measureName = measureElement.getAttribute('name');
                    const measureColumn = measureElement.getAttribute('column');
                    const aggregator = measureElement.getAttribute('aggregator') || 'sum';
                    const formatString = measureElement.getAttribute('formatString') || '#,###.00';

                    if (measureName && measureColumn) {
                        cube?.measures?.push({
                            name: measureName,
                            column: measureColumn,
                            aggregator: aggregator as Aggregator,
                            formatString: formatString
                        });
                    }
                });

                // --- Parse Calculated Members ---
                const calcElements = cubeElement.querySelectorAll('CalculatedMember');
                calcElements.forEach(calcEl => {
                    const calcName = calcEl.getAttribute('name');
                    const calcFormula = calcEl.getAttribute('formula');

                    if (!calcName || !calcFormula) return;

                    // Extract CalculatedMemberProperty elements
                    let formatString = '#,##0.00';
                    let solveOrder = '0';

                    calcEl.querySelectorAll('CalculatedMemberProperty').forEach(prop => {
                        const propName = prop.getAttribute('name');
                        const propValue = prop.getAttribute('value');

                        if (propName === 'FORMAT_STRING' && propValue) {
                            formatString = propValue;
                        } else if (propName === 'SOLVE_ORDER' && propValue) {
                            solveOrder = propValue;
                        }
                    });

                    // ✅ Initialize the array if undefined, then push safely
                    (cube.calculatedMembers ??= []).push({
                        id: uuidv4(), // optional unique id
                        name: calcName,
                        formula: calcFormula,
                        formatString,
                        solveOrder,
                        visible: true
                    });
                });

                cubes.push(cube);
            });
            return cubes;
        } catch (error) {
            console.error('Error parsing XML to JSON:', error);
            throw new Error(`Failed to parse XML response: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    // Parse cube metadata from API response
    parseCubeMetadata(metadata: CubeMetadata[] | CubeMetadataAPIResponse): CubeMetadata[] {
        const cubes: CubeMetadata[] = [];

        // If the response is an array of XML cube objects
        if (Array.isArray(metadata)) {
            metadata.forEach(item => {
                if ('xml' in item && typeof item.xml === 'string') {
                    // Parse the XML string into CubeMetadata[]
                    const parsedXmlCubes = this.parseXmlToJson(item.xml);

                    // parseXmlToJson may return multiple cubes, so merge them
                    parsedXmlCubes.forEach(xmlCube => {
                        const parsedCube: CubeMetadata = {
                            name: xmlCube.name,
                            caption: xmlCube.name,
                            type: xmlCube.type || 'CUBE',
                            tableName: xmlCube.tableName || '',
                            dimensions: [],
                            measures: [],
                            calculatedMembers: xmlCube.calculatedMembers || []
                        };

                        // Parse dimensions
                        if (Array.isArray(xmlCube.dimensions)) {
                            xmlCube.dimensions.forEach(dimension => {
                                if (dimension.name) {
                                    const parsedDimension: CubeDimension = {
                                        name: dimension.name,
                                        caption: dimension.name,
                                        type: 'UNKNOWN',
                                        cardinality: 0,
                                        uniqueName: dimension.name,
                                        hierarchies: []
                                    };

                                    // Parse hierarchies
                                    if (Array.isArray(dimension.hierarchies)) {
                                        dimension.hierarchies.forEach(hierarchy => {
                                            if (hierarchy.name) {
                                                const parsedHierarchy: CubeHierarchy = {
                                                    name: hierarchy.name,
                                                    caption: hierarchy.name,
                                                    uniqueName: hierarchy.name,
                                                    displayFolder: null,
                                                    origin: 'USER_DEFINED',
                                                    cardinality: 0,
                                                    defaultMember: null,
                                                    allMember: hierarchy.allMemberName || 'All',
                                                    hasAll: hierarchy.hasAll || false,
                                                    levels: []
                                                };

                                                // Parse levels
                                                if (Array.isArray(hierarchy.levels)) {
                                                    hierarchy.levels.forEach(level => {
                                                        if (level.name && level.column) {
                                                            parsedHierarchy.levels.push({
                                                                name: level.name,
                                                                caption: level.name,
                                                                number: parsedHierarchy.levels.length,
                                                                type: 'REGULAR',
                                                                cardinality: 0,
                                                                column: level.column
                                                            });
                                                        }
                                                    });
                                                }

                                                parsedDimension.hierarchies.push(parsedHierarchy);
                                            }
                                        });
                                    }

                                    (parsedCube.dimensions ??= []).push(parsedDimension);
                                }
                            });
                        }

                        // Parse measures
                        if (Array.isArray(xmlCube.measures)) {
                            xmlCube.measures.forEach(measure => {
                                if (measure.name && measure.column) {
                                    (parsedCube.measures ??= []).push({
                                        name: measure.name,
                                        caption: measure.name,
                                        uniqueName: `[Measures].[${measure.name}]`,
                                        groupName: 'Measures',
                                        dataType: 'NUMERIC',
                                        precision: 18,
                                        scale: 2,
                                        units: null,
                                        column: measure.column,
                                        aggregator: measure.aggregator || 'sum',
                                        formatString: measure.formatString || '#,###.00'
                                    });
                                }
                            });
                        }

                        cubes.push(parsedCube);
                    });
                }
            });
        }

        return cubes;
    }

    // Discover available cubes using the external API
    async discoverCubes(): Promise<CubeMetadata[]> {
        try {
            const metadata = this.cubeMetadata || await this.fetchCubeMetadata();

            if (!metadata) {
                throw new Error('Cube metadata not found');
            }

            const cubes = this.parseCubeMetadata(metadata);

            // Return cubes in the expected format
            return cubes.map(cube => ({
                name: cube.name,
                dimensions: cube.dimensions || [],
                measures: cube.measures || [],
                calculatedMembers: cube.calculatedMembers || [],
                caption: cube.caption || cube.name,
                type: cube.type || 'CUBE',
                lastSchemaUpdate: null,
                lastDataUpdate: null,
                tableName: cube.tableName
            }));
        } catch (error) {
            throw new Error(`Failed to discover cubes: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    // Discover dimensions for a specific cube using the external API
    async discoverDimensions(cubeName: string): Promise<CubeDimension[] | undefined> {
        try {
            const metadata = await this.cubeMetadata || await this.fetchCubeMetadata();
            if (!metadata) {
                throw new Error('Cube metadata not found');
            }

            const cubes = this.parseCubeMetadata(metadata);

            const targetCube = cubes.find(cube => cube.name === cubeName);
            if (!targetCube) {
                throw new Error(`Cube '${cubeName}' not found`);
            }

            return targetCube.dimensions?.map(dim => ({
                name: dim.name,
                hierarchies: dim.hierarchies || [],
                caption: dim.caption || dim.name,
                type: dim.type || 'UNKNOWN',
                cardinality: dim.cardinality || 0,
                uniqueName: dim.uniqueName || dim.name
            }));
        } catch (error) {
            throw new Error(`Failed to discover dimensions: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    // Discover measures for a specific cube using the external API
    async discoverMeasures(cubeName: string): Promise<CubeMeasure[]> {
        try {
            const metadata = await this.cubeMetadata || await this.fetchCubeMetadata();
            if (!metadata) {
                throw new Error('Cube metadata not found');
            }
            const cubes = this.parseCubeMetadata(metadata);

            const targetCube = cubes.find(cube => cube.name === cubeName);
            if (!targetCube) {
                throw new Error(`Cube '${cubeName}' not found`);
            }

            // Return measures from the parsed cube metadata
            return targetCube.measures || [];
        } catch (error) {
            console.error('Error discovering measures:', error);
            throw new Error(`Failed to discover measures: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    // Decode XML element names to get actual member names
    decodeElementName(elementName: string): string | null {
        try {
            // Decode URL-encoded characters in element names
            // Example: _x005b_..._x005d_ -> [...]
            const decoded = elementName
                .replace(/_x005b_/g, '[')
                .replace(/_x005d_/g, ']')
                .replace(/_x002e_/g, '.')
                .replace(/_x0020_/g, ' ')  // Space character
                .replace(/_x0021_/g, '!')  // Exclamation mark
                .replace(/_x0022_/g, '"')  // Double quote
                .replace(/_x0023_/g, '#')  // Hash
                .replace(/_x0024_/g, '$')  // Dollar sign
                .replace(/_x0025_/g, '%')  // Percent
                .replace(/_x0026_/g, '&')  // Ampersand
                .replace(/_x0027_/g, "'")  // Single quote
                .replace(/_x0028_/g, '(')  // Left parenthesis
                .replace(/_x0029_/g, ')')  // Right parenthesis
                .replace(/_x002a_/g, '*')  // Asterisk
                .replace(/_x002b_/g, '+')  // Plus
                .replace(/_x002c_/g, ',')  // Comma
                .replace(/_x002d_/g, '-')  // Hyphen
                .replace(/_x002f_/g, '/')  // Forward slash
                .replace(/_x003a_/g, ':')  // Colon
                .replace(/_x003b_/g, ';')  // Semicolon
                .replace(/_x003c_/g, '<')  // Less than
                .replace(/_x003d_/g, '=')  // Equals
                .replace(/_x003e_/g, '>')  // Greater than
                .replace(/_x003f_/g, '?')  // Question mark
                .replace(/_x0040_/g, '@')  // At symbol
                .replace(/_x0030_/g, '0')
                .replace(/_x0031_/g, '1')
                .replace(/_x0032_/g, '2')
                .replace(/_x0033_/g, '3')
                .replace(/_x0034_/g, '4')
                .replace(/_x0035_/g, '5')
                .replace(/_x0036_/g, '6')
                .replace(/_x0037_/g, '7')
                .replace(/_x0038_/g, '8')
                .replace(/_x0039_/g, '9');

            // Extract the member name from the MDX notation
            // Example: [Date].[2016] -> 2016
            const match = decoded.match(/\[([^\]]+)\]$/);
            return match ? match[1] : null;
        } catch (error) {
            console.warn('Error decoding element name:', error);
            return null;
        }
    }

    // Discover dimension members for a specific dimension
    async discoverDimensionMembers(cubeName: string, dimensionName: string, parentMember?: string, cubeInfo?: { dimensionLevels?: Array<{ name: string; levels?: Array<{ name: string }> }> }): Promise<Array<{ key: string; value: string; path: string[] }>> {
        try {
            // Generate dynamic MDX query based on cube structure
            const mdxQuery = this.generateDimensionMembersQuery(cubeName, dimensionName, parentMember, cubeInfo);


            const xmlResponse = await this.executeMDX(mdxQuery);

            // Parse the XML response to extract member names
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlResponse, 'text/xml');

            const members: Array<{ key: string; value: string; path: string[] }> = [];
            // First try to get members from Member elements (standard approach)
            const memberElements = xmlDoc.querySelectorAll('Member');
            if (memberElements.length > 0) {
                memberElements.forEach(member => {
                    const caption = member.getAttribute('Caption');
                    if (caption && caption !== 'All Members' && caption !== 'All') {
                        const path = parentMember ? [...parentMember.split('->'), caption] : [caption];
                        members.push({
                            key: caption,
                            value: caption,
                            path: path
                        });
                    }
                });
            } else {
                // Parse from row data (like the XML you provided)
                const rowElements = xmlDoc.querySelectorAll('row');
                rowElements.forEach(row => {
                    // Get all child elements that represent dimension members
                    const childElements = Array.from(row.children);
                    childElements.forEach(element => {
                        const elementName = element.tagName;
                        const elementValueRaw = (element.textContent || "").trim();

                        // Decode the element name to get the actual member name (if present)
                        const decodedName = this.decodeElementName(elementName);

                        // Determine displayValue:
                        // - Prefer the element text if it's meaningful (not '0' and not empty)
                        // - Otherwise, fall back to decodedName (covers cases like your sample)
                        // - If both are missing, skip the element
                        let displayValue: string | null = null;
                        if (elementValueRaw && elementValueRaw !== '0') {
                          displayValue = elementValueRaw;
                        } else if (decodedName) {
                          displayValue = decodedName;
                        } else {
                          // Try common attributes (Caption, Value) before skipping
                          const attrCaption = element.getAttribute && element.getAttribute('Caption');
                          const attrValue = element.getAttribute && element.getAttribute('Value');
                          if (attrCaption) displayValue = attrCaption;
                          else if (attrValue && attrValue !== '0') displayValue = attrValue;
                        }

                        if (displayValue) {
                            // Build path using decodedName if available (keeps hierarchy), otherwise use displayValue
                            const memberKey = decodedName || displayValue;
                            const path = parentMember ? [...parentMember.split('->'), memberKey] : [memberKey];

                            members.push({
                                key: memberKey,
                                value: displayValue,
                                path: path
                            });
                        } else {
                            // Nothing usable found; skip but log for debugging
                            console.debug("Skipped element while discovering members (no usable value):", elementName, elementValueRaw, decodedName);
                        }
                    });
                });
            }

            return members;
        } catch (error) {
            console.error('Error discovering dimension members:', error);
            // Return empty array instead of hardcoded data
            return [];
        }
    }

    // Generate dynamic MDX query based on cube structure
    generateDimensionMembersQuery(cubeName: string, dimensionName: string, parentMember?: string, cubeInfo?: { dimensionLevels?: Array<{ name: string; levels?: Array<{ name: string }> }> }): string {
        const hierarchy = cubeInfo ? this.getDimensionHierarchy(cubeInfo, dimensionName) : { levels: [dimensionName], topLevel: dimensionName };

        if (parentMember) {
            // Drill down to children of specific member using full hierarchy path
            // Convert "2016->Q2" to "[Date].[2016].[Q2].Children"
            const pathParts = parentMember.split('->');
            const hierarchyPath = pathParts.map(part => `[${part}]`).join('.');

            return `
                SELECT 
                    {AddCalculatedMembers({[${dimensionName}].${hierarchyPath}.Children})} DIMENSION PROPERTIES MEMBER_TYPE ON COLUMNS 
                FROM [${cubeName}]
            `;
        } else {
            // Get top-level members using the first level of the hierarchy
            const topLevel = hierarchy.topLevel;
            return `
                SELECT 
                    {AddCalculatedMembers({[${dimensionName}].[${topLevel}].Members})} DIMENSION PROPERTIES MEMBER_TYPE ON COLUMNS 
                FROM [${cubeName}]
            `;
        }
    }

    // Get dimension hierarchy structure for dynamic MDX generation
    getDimensionHierarchy(cubeInfo: { dimensionLevels?: Array<{ name: string; levels?: Array<{ name: string }> }> }, dimensionName: string): { levels: string[], topLevel: string } {
        try {
            const dimension = cubeInfo.dimensionLevels?.find((dim) =>
                dim.name === dimensionName || dim.name.toLowerCase() === dimensionName.toLowerCase()
            );

            if (dimension && dimension.levels && dimension.levels.length > 0) {
                const levels = dimension.levels.map((level) => level.name);
                const topLevel = levels[0]; // First level is typically the top level
                return { levels, topLevel };
            }

            // Fallback: use dimension name as top level
            return { levels: [dimensionName], topLevel: dimensionName };
        } catch (error) {
            console.warn('Error getting dimension hierarchy:', error);
            return { levels: [dimensionName], topLevel: dimensionName };
        }
    }

    // Helper function to extract simplified name from MDX notation
    extractSimplifiedName(mdxName: string): string {
        if (!mdxName) return '';

        // Remove brackets and extract the last part
        const cleanName = mdxName.replace(/[[\]]/g, '');

        // Split by dots and get the last meaningful part
        const parts = cleanName.split('.');

        // For measures, return the measure name
        if (parts[0] === 'Measures') {
            return parts[1] || parts[0];
        }

        // For dimensions, return the dimension name
        return parts[0] || cleanName;
    }

    async discoverAllFields(cubeName: string): Promise<DiscoveredFields> {
        try {
            // Load dimensions and measures in parallel for better performance
            const [dimensionsData, measuresData] = await Promise.all([
                this.discoverDimensions(cubeName),
                this.discoverMeasures(cubeName)
            ]);

            let calculatedMembers: calculatedMember[] = [];
            const metadata = this.cubeMetadata || await this.fetchCubeMetadata();
            if (metadata) {
                const cubes = this.parseCubeMetadata(metadata);
                const targetCube = cubes.find(cube => cube.name === cubeName);
                if (targetCube?.calculatedMembers) {
                    calculatedMembers = targetCube.calculatedMembers;
                }
            }

            // Filter out the Measures dimension as it's not for rows/columns
            const filteredDimensions = dimensionsData?.filter(dim =>
                dim.name &&
                dim.name !== 'Measures' &&
                dim.name !== 'MEASURES'
            );

            // Convert dimensions to field format
            const dimensionFields = filteredDimensions?.map(dim => ({
                name: dim.name,
                caption: this.extractSimplifiedName(dim.caption || dim.name),
                type: 'dimension',
                hasIssue: false,
                uniqueName: dim.uniqueName,
                cardinality: dim.cardinality
            }));

            // Convert measures to field format
            const measureFields = measuresData.map(measure => ({
                name: measure.name,
                caption: this.extractSimplifiedName(measure.caption || measure.name),
                type: 'measure',
                hasIssue: false,
                uniqueName: measure.uniqueName,
                groupName: measure.groupName,
                dataType: measure.dataType
            }));

            const calculatedMemberFields = calculatedMembers.map(member => ({
                name: member.name,
                caption: this.extractSimplifiedName(member.name),
                type: 'member',
                hasIssue: false,
                uniqueName: member.name,
                groupName: 'Calculated Members',
                dataType: 'NUMERIC',
                dimension: member.dimension || '',
                sqlField: member.name
            }));

            // Combine all fields
            const allFields = [...(dimensionFields || []), ...measureFields, ...calculatedMemberFields];
            return {
                fields: allFields as FieldInfo[],
                dimensions: filteredDimensions as CubeDimension[],
                measures: measuresData,
                dimensionLevels: filteredDimensions?.map(dim => ({
                    name: dim?.caption || dim?.name || '',
                    allMember: dim?.hierarchies?.[0]?.allMember ?? '',
                    levels: dim?.hierarchies?.[0]?.levels ?? [],
                    length: dim?.hierarchies?.[0]?.levels?.length ?? 0
                })) || [],
                dimensionCount: filteredDimensions?.length ?? 0,
                measureCount: measuresData.length,
                totalCount: allFields.length,
                calculatedMembers
            };
        } catch (error) {
            throw new Error(`Failed to discover fields for cube '${cubeName}': ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    // Discover the top level of a specific dimension
    async discoverTopLevelOfDimension(cubeName: string, dimensionName: string): Promise<string> {
        try {
            const metadata = await this.cubeMetadata;
            if (!metadata) {
                throw new Error('Cube metadata not found');
            }
            const cubes = this.parseCubeMetadata(metadata);

            const targetCube = cubes.find(cube => cube.name === cubeName);
            if (!targetCube) {
                throw new Error(`Cube '${cubeName}' not found`);
            }

            const targetDimension = targetCube.dimensions?.find(dim => dim.name === dimensionName);
            if (!targetDimension) {
                throw new Error(`Dimension '${dimensionName}' not found in cube '${cubeName}'`);
            }

            // Get the first hierarchy (most dimensions have only one)
            if (targetDimension.hierarchies && targetDimension.hierarchies.length > 0) {
                const hierarchy: CubeHierarchy | null = targetDimension.hierarchies[0] || null;

                // Get the first level (top level)
                if (hierarchy?.allMember) {
                    return hierarchy.allMember;
                }
            }

            // Fallback: return the dimension name if no levels found
            return dimensionName;
        } catch (error) {
            console.error('Error discovering top level of dimension:', error);
            // Return the dimension name as fallback
            return dimensionName;
        }
    }

    // Generate drill-down MDX query when clicking on specific items
    async generateDrillDownMDXQuery(
        cubeName: string,
        values: string[] = [],
        rows: string[] = [],
        columns: string[] = [],
        columnSet: string | null = null,
        rowSet: string | null = null,
        filterValues: FilterValues = {}
    ): Promise<string> {
        try {
            if (!cubeName) {
                throw new Error('Cube name is required');
            }

            // If no values (measures) are selected, use Sales Revenue as default
            if (values.length === 0) {
                values = ['Sales Revenue'];
            }

            // Build the VALUES clause (measures)
            const valuesClause = values.map(value => {
                if (value.startsWith('[') && value.endsWith(']')) {
                    return value;
                } else {
                    return `[Measures].[${value}]`;
                }
            }).join(', ');

            const fromClause = `FROM [${cubeName}] ${values.length === 1 && columns.length > 0 ? `WHERE [Measures].[${values[0]}]` : ''}`;

            // Helper function to get the top level of a dimension dynamically
            const getTopLevelOfDimension = async (dimensionName: string) => {
                try {
                    // Try to discover the top level dynamically from the cube
                    const topLevel = await this.discoverTopLevelOfDimension(cubeName, dimensionName);
                    return topLevel;
                } catch {
                    console.warn(`Could not discover top level for ${dimensionName}, using dimension name as fallback`);
                    return dimensionName;
                }
            };



            // Build the COLUMNS clause with drill-down support
            let onColumnsClause = '';

            // If columnSet is provided, use it directly
            if (columnSet && columnSet !== '{}') {
                onColumnsClause = `${columnSet} ON COLUMNS`;
            } else if (columns.length > 0) {
                // Default logic for top level of dimensions
                const columnSets = await Promise.all(columns.map(async (col) => {
                    const cleanDimensionName = col.replace(/[[\]]/g, '');
                    let topLevel;
                    try {
                        topLevel = await this.discoverTopLevelOfDimension(cubeName, cleanDimensionName);
                    } catch {
                        topLevel = await getTopLevelOfDimension(cleanDimensionName);
                    }
                    return `DrilldownLevel([${cleanDimensionName}].[${topLevel}],,,INCLUDE_CALC_MEMBERS)`;
                }));

                const columnDrillDown = columnSets.join(' * ');
                if (values.length > 1) {
                    onColumnsClause = `NON EMPTY CrossJoin(Hierarchize({${columnDrillDown}}),{${valuesClause}}) DIMENSION PROPERTIES MEMBER_CAPTION ON COLUMNS`;
                } else {
                    onColumnsClause = `NON EMPTY Hierarchize({${columnDrillDown}}) DIMENSION PROPERTIES MEMBER_CAPTION ON COLUMNS`;
                }

            } else {
                onColumnsClause = `{${valuesClause}} ON COLUMNS`;
            }

            // Build the ROWS clause with drill-down support
            let onRowsClause = '';

            // If rowSet is provided, use it directly
            if (rowSet && rowSet !== '{}') {
                onRowsClause = `${rowSet} ON ROWS`;
            } else if (rows.length > 0) {
                const rowSets = await Promise.all(rows.map(async (row) => {
                    const cleanDimensionName = row.replace(/[[\]]/g, '');
                    let topLevel;
                    try {
                        topLevel = await this.discoverTopLevelOfDimension(cubeName, cleanDimensionName);
                    } catch {
                        topLevel = getTopLevelOfDimension(cleanDimensionName);
                    }

                    return `DrilldownLevel([${cleanDimensionName}].[${topLevel}],,,INCLUDE_CALC_MEMBERS)`;
                }));

                const rowDrillDown = rowSets.join(' * ');
                onRowsClause = `NON EMPTY Hierarchize({${rowDrillDown}}) DIMENSION PROPERTIES MEMBER_CAPTION ON ROWS`;
            }

            // Build subquery for filters using the pattern you specified
            let subqueryClause = '';
            const filterClauses: string[] = [];

            // Process each filter to build the subquery
            Object.entries(filterValues).forEach(([fieldName, filterData]) => {
                if (filterData.values.length > 0 && filterData.fieldLocation) {
                    const { values } = filterData;

                    // Helper function to extract leaf nodes from hierarchical structure
                    interface HierarchicalNode {
                        key?: string;
                        children?: HierarchicalNode[];
                    }

                    const extractLeafNodes = (hierarchy: HierarchicalNode[]): string[] => {
                        const leafNodes: string[] = [];

                        const processNode = (node: HierarchicalNode, path: string[] = []) => {
                            if (node.key) {
                                const currentPath = [...path, node.key];

                                // If no children or empty children array, this is a leaf node
                                if (!node.children || node.children.length === 0) {
                                    leafNodes.push(currentPath.join('.'));
                                } else {
                                    // Process children recursively
                                    node.children.forEach((child: HierarchicalNode) => processNode(child, currentPath));
                                }
                            }
                        };

                        hierarchy.forEach(node => processNode(node));
                        return leafNodes;
                    };

                    // Extract leaf nodes from the hierarchical structure
                    const leafNodes = extractLeafNodes(values as HierarchicalNode[]);

                    // Convert leaf node paths to MDX member references
                    const mdxMembers = leafNodes.map(leafPath => {
                        // Build the complete member path including the dimension name
                        const memberPath = leafPath.split('.').map(part => `[${part}]`).join('.');
                        const result = `[${fieldName}].${memberPath}`;
                        return result;
                    });

                    if (mdxMembers.length > 0) {
                        const memberSet = `{${mdxMembers.join(', ')}}`;
                        filterClauses.push(`(${memberSet}) ON ${filterData.fieldLocation === 'rows' ? 'ROWS' : 'COLUMNS'}`);
                    }
                }
            });

            // If we have filters, wrap the main query in a subquery
            if (filterClauses.length > 0) {
                const subquery = `SELECT ${filterClauses.join(' , ')} ${fromClause}`;
                subqueryClause = ` FROM (${subquery})`;
            } else {
                subqueryClause = ` ${fromClause}`;
            }

            // Build the complete MDX query with subquery pattern
            const mdxQuery = `SELECT ${onColumnsClause} ${onRowsClause ? `, ${onRowsClause}` : ''}${subqueryClause}`;

            return mdxQuery;
        } catch (error) {
            throw new Error(`Failed to generate drill-down MDX query: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    // Filter out parent members if children exist
    private filterOutParentMembers(mdxMembers: string[]): string[] {
        const filteredMembers: string[] = [];

        for (const member of mdxMembers) {
            // Check if this member is a parent of any other member
            const isParent = mdxMembers.some(otherMember =>
                otherMember !== member && otherMember.startsWith(member + '.')
            );

            // Only remove parent if ALL its children are also selected
            // This prevents removing a parent when only some children are selected
            if (isParent) {
                const children = mdxMembers.filter(otherMember =>
                    otherMember !== member && otherMember.startsWith(member + '.')
                );

                // Check if all possible children are selected
                // For now, we'll be conservative and only remove if we have multiple children
                // This prevents removing parents when we want to keep them as separate selections
                if (children.length > 1) {
                    // Only include if it's not a parent with multiple children
                    continue;
                }
            }

            filteredMembers.push(member);
        }

        return filteredMembers;
    }

    // Discover a suitable default dimension for the cube
    async discoverDefaultDimension(cubeName: string): Promise<string | null> {
        try {
            // Get all dimensions for the cube
            const dimensions = await this.discoverDimensions(cubeName);

            if (dimensions?.length === 0) {
                return null;
            }

            // Look for common dimension types that are good defaults
            const preferredDimensions = ['Date', 'Time', 'Customer', 'Product', 'Geography', 'Region'];

            // First try to find a preferred dimension
            for (const preferred of preferredDimensions) {
                const found = dimensions?.find(d =>
                    d.name.toLowerCase().includes(preferred.toLowerCase()) ||
                    d.caption?.toLowerCase().includes(preferred.toLowerCase())
                );
                if (found) {
                    return found.name;
                }
            }

            // If no preferred dimension found, return the first available dimension
            return dimensions?.[0]?.name || null;
        } catch (error) {
            console.warn('Could not discover default dimension:', error);
            return null;
        }
    }

    // Clear all connections
    clearConnections(): void {
        this.connections.clear();
        this.sessionIds.clear();
        this.activeConnectionId = null;
    }

    // Check if a connection is active
    isConnectionActive(): boolean {
        return this.activeConnectionId !== null && this.connections.has(this.activeConnectionId);
    }
}

// Create a singleton instance
const dynamicXmlaService: DynamicXMLAService = new DynamicXMLAService();

export default dynamicXmlaService;