export type MockKey = string;
export type MockResponse = any;
export type MockRegistry = Record<MockKey, MockResponse>;

/**
 * Serializa un valor a string de forma consistente para usar en firmas de mock
 * - Strings: sin cambios
 * - Numbers/Booleans: toString()
 * - null/undefined: 'null'/'undefined'
 * - Objects: JSON.stringify con keys ordenadas
 * - Arrays: JSON.stringify
 */
export const serializeValue = (value: any): string => {
    // Primitivos simples
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    
    // Arrays
    if (Array.isArray(value)) {
        return JSON.stringify(value);
    }
    
    // Objetos - ordenar keys para consistencia
    if (typeof value === 'object') {
        const sortedKeys = Object.keys(value).sort();
        const sortedObj: Record<string, any> = {};
        sortedKeys.forEach(key => {
            sortedObj[key] = value[key];
        });
        return JSON.stringify(sortedObj);
    }
    
    // Fallback
    return String(value);
};

/**
 * Genera una key única basada en el nombre de función y sus parámetros
 * 
 * Ejemplos de uso:
 * 
 * generateMockKey('fetchData', 'clickhouse', 'default', 'sales')
 * → "fetchData:clickhouse:default:sales"
 * 
 * generateMockKey('fetchData', 'clickhouse', 'default', 'sales', { limit: 10 })
 * → "fetchData:clickhouse:default:sales:{"limit":10}"
 * 
 * generateMockKey('fetchOutliers', 'postgres', 'public', 'orders', 'total', 'date')
 * → "fetchOutliers:postgres:public:orders:total:date"
 */
export const generateMockKey = (functionName: string, ...args: any[]): MockKey => {
    const serializedArgs = args.map(arg => serializeValue(arg));
    // If no arguments, return just the function name (no trailing colon)
    if (serializedArgs.length === 0) {
        return functionName;
    }
    return `${functionName}:${serializedArgs.join(':')}`;
};

/**
 * Alias de generateMockKey para generar firmas fácilmente
 * Útil en consola para saber qué firma escribir
 */
export const generateSignature = generateMockKey;

/**
 * Factory para crear funciones de mock utilities para un registro específico
 * Esto evita repetir código en cada archivo de mocks
 * 
 * @param mockRegistry - El objeto Record<MockKey, MockResponse> con tus mocks
 * @returns Objeto con funciones findMock, registerMock, listAvailableMocks
 * 
 * @example
 * ```typescript
 * // En tu archivo de mocks (ej: datasetMocks.ts)
 * export const datasetMocks: MockRegistry = {
 *   "fetchData:x:y:z": [...]
 * };
 * 
 * export const { findMock, registerMock, listAvailableMocks } = createMockUtilities(datasetMocks);
 * ```
 */
export const createMockUtilities = (mockRegistry: MockRegistry) => {
    /**
     * Busca un mock por firma de función
     * Si no encuentra uno exacto, retorna el mock por defecto
     * 
     * DEBUGGING:
     * Si ves "⚠️ No mock found for: ...", copia esa firma exacta y agrégala al registro de mocks
     */
    const findMock = (functionName: string, ...args: any[]): MockResponse => {
        const key = generateMockKey(functionName, ...args);
        
        if (key in mockRegistry) {
            console.log(`🎭 Mock found for: ${key}`);
            return mockRegistry[key];
        }
        
        console.warn(`⚠️ No mock found for: ${key}`);
        console.warn(`   💡 Para agregar este mock, copia esta línea a tu archivo de mocks:`);
        console.warn(`   "${key}": [ /* tus datos aquí */ ],`);
        
        // Retornar mock por defecto si existe
        if ('__DEFAULT__' in mockRegistry) {
            return mockRegistry['__DEFAULT__'];
        }
        
        // Fallback si no hay default
        return { message: "Mock not found for this signature", data: [] };
    };

    /**
     * Registra un nuevo mock dinámicamente
     */
    const registerMock = (functionName: string, args: any[], response: MockResponse): void => {
        const key = generateMockKey(functionName, ...args);
        mockRegistry[key] = response;
        console.log(`✅ Mock registered: ${key}`);
    };

    /**
     * Lista todos los mocks disponibles (excluye __DEFAULT__)
     */
    const listAvailableMocks = (): string[] => {
        return Object.keys(mockRegistry).filter(key => key !== "__DEFAULT__");
    };

    return {
        findMock,
        registerMock,
        listAvailableMocks
    };
};

/**
 * Configuración global para el sistema de mocks
 */
export interface MockConfig {
    enabled: boolean;
    delay: number;
}

/**
 * Crea un interceptor genérico para funciones que automáticamente
 * busca mocks cuando están habilitados
 * 
 * @param mockConfig - Configuración de mocks (enabled, delay)
 * @param findMockFn - Función findMock del registro de mocks específico
 * 
 * @example
 * ```typescript
 * // En tu archivo index.ts
 * import { createMockInterceptor } from '@/utilities/mock_tool';
 * import { findMock } from './mocks/datasetMocks';
 * 
 * const mockConfig = {
 *   enabled: process.env.NEXT_PUBLIC_USE_DATASET_MOCKS === 'true',
 *   delay: parseInt(process.env.NEXT_PUBLIC_MOCK_DELAY || '500')
 * };
 * 
 * const interceptor = createMockInterceptor(mockConfig, findMock);
 * 
 * export const fetchData = interceptor('fetchData', realDatasetServices.fetchData);
 * export const fetchOutliers = interceptor('fetchOutliers', realDatasetServices.fetchOutliers);
 * ```
 */
export const createMockInterceptor = (
    mockConfig: MockConfig,
    findMockFn: (functionName: string, ...args: any[]) => MockResponse
) => {
    /**
     * Wrapper genérico que intercepta llamadas y retorna mocks si están habilitados
     */
    return <T extends (...args: any[]) => Promise<any>>(
        functionName: string,
        realFunction: T
    ): T => {
        return (async (...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> => {
            if (mockConfig.enabled) {
                // Simular delay de red
                await new Promise(resolve => setTimeout(resolve, mockConfig.delay));
                
                // Buscar y retornar mock
                const mockData = findMockFn(functionName, ...args);
                console.log(`🎭 [MOCK] ${functionName}(${args.join(', ')}) →`, mockData);
                return mockData;
            }
            
            // Llamar a la función real
            return realFunction(...args);
        }) as T;
    };
};
