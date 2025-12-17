'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { dynamicXmlaService } from '@/services/monza';
import { useLocalStorage, clearLocalStorageKeys } from '@/hooks';
import {
    Connection,
    ConnectionStatus,
    TestConnectionResult,
    ConnectionContextValue,
    ConnectionProviderProps,
    CreateConnectionData,
    UpdateConnectionData,
    LocalStorageKey,
} from '@/types/monza/connectionContext';

const ConnectionContext = createContext<ConnectionContextValue | undefined>(undefined);

export const useConnection = (): ConnectionContextValue => {
    const context = useContext(ConnectionContext);
    if (!context) {
        throw new Error('useConnection must be used within a ConnectionProvider');
    }
    return context;
};

export const ConnectionProvider: React.FC<ConnectionProviderProps> = ({ children }) => {
    const [connections, setConnections] = useLocalStorage<Connection[]>('olapConnections', []);
    const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedConnectionId, setSelectedConnectionId] = useLocalStorage<string | null>('selectedConnectionId', null);

    // Load connections from localStorage on mount and set up default connection
    useEffect(() => {
        // Create default connection from environment variables if it doesn't exist
        const defaultConnectionName: string = process.env['NEXT_PUBLIC_MONZA_DEFAULT_CONNECTION_NAME'] || 'Default Monza Connection';
        const defaultOlapUrl: string = process.env['NEXT_PUBLIC_MONZA_DEFAULT_OLAP_URL'] || 'http://3.135.214.254:8080/monza/xmla';
        const defaultCatalog: string = process.env['NEXT_PUBLIC_MONZA_DEFAULT_CATALOG'] || 'Monza';
        
        let defaultConnection: Connection | undefined = connections.find((conn: Connection) => conn.name === defaultConnectionName);
        
        if (!defaultConnection) {
            defaultConnection = {
                id: 'default-connection',
                name: defaultConnectionName,
                url: defaultOlapUrl,
                catalog: defaultCatalog,
                username: '',
                password: ''
            };
            setConnections([...connections, defaultConnection]);
        }

        // Try to restore the last selected connection, or use default connection
        let connectionToSelect: Connection | null = null;
        
        if (selectedConnectionId) {
            connectionToSelect = connections.find((conn: Connection) => conn.id === selectedConnectionId) || null;
        }
        
        // If no saved connection or saved connection not found, use default connection
        if (!connectionToSelect) {
            connectionToSelect = defaultConnection;
        }
        // Automatically select the connection
        if (connectionToSelect) {
            handleConnectionSelect(connectionToSelect);
        }
    }, [connections]);

    const addConnection = (connection: CreateConnectionData): Connection => {
        const newConnection: Connection = {
            ...connection,
            id: 'id' in connection ? (connection as Connection).id : Date.now().toString()
        };
        setConnections((prev: Connection[]) => [...prev, newConnection]);
        return newConnection;
    };

    const updateConnection = (connectionId: string, updatedConnection: UpdateConnectionData): void => {
        setConnections((prev: Connection[]) => 
            prev.map((conn: Connection) => 
                conn.id === connectionId 
                    ? { ...conn, ...updatedConnection }
                    : conn
            )
        );
    };

    const deleteConnection = (connectionId: string): void => {
        setConnections((prev: Connection[]) => prev.filter((conn: Connection) => conn.id !== connectionId));
        
        // If the deleted connection was selected, clear the selection
        if (selectedConnection && selectedConnection.id === connectionId) {
            handleConnectionClear();
        }
    };

    const handleConnectionSelect = async (connection: Connection): Promise<void> => {
        setIsLoading(true);
        setError(null);
        setConnectionStatus(null);

        try {
            // Set the active connection in the service
            await dynamicXmlaService.setActiveConnection(connection);
            
            // Test the connection
            const testResult: TestConnectionResult = await dynamicXmlaService.testConnection();
            
            if (testResult.success) {
                setSelectedConnection(connection);
                setConnectionStatus({
                    type: 'success',
                    message: `Connected to ${connection.name} successfully!`
                });
                
                // Save the selected connection ID
                setSelectedConnectionId(connection.id);
            } else {
                setConnectionStatus({
                    type: 'error',
                    message: `Failed to connect to ${connection.name}: ${testResult.message}`
                });
                setSelectedConnection(null);
            }
        } catch (error: unknown) {
            console.error('Error setting connection:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            setError(`Failed to set connection: ${errorMessage}`);
            setConnectionStatus({
                type: 'error',
                message: `Connection error: ${errorMessage}`
            });
            setSelectedConnection(null);
        } finally {
            setIsLoading(false);
        }
    };

    const handleConnectionClear = (): void => {
        setSelectedConnection(null);
        setConnectionStatus(null);
        setError(null);
        setSelectedConnectionId(null);
        dynamicXmlaService.clearConnections();
    };

    const testConnection = async (connection: Connection): Promise<TestConnectionResult> => {
        try {
            const response: Response = await fetch('http://localhost:3001/test-connection', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    url: connection.url,
                    username: connection.username,
                    password: connection.password,
                    catalog: connection.catalog
                })
            });
            
            const result = await response.json() as { message?: string };
            return { success: response.ok, message: result.message || 'Connection test completed' };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown network error';
            return { success: false, message: `Network error: ${errorMessage}` };
        }
    };

    const resetLocalStorage = (): { success: boolean; message: string } => {
        try {
            // Clear specific localStorage keys that might be corrupted
            clearLocalStorageKeys(['olapConnections', 'selectedConnectionId'] as LocalStorageKey[]);
            
            // Reset state to initial values
            setConnections([]);
            setSelectedConnectionId(null);
            setSelectedConnection(null);
            setConnectionStatus(null);
            setError(null);
            
            // Force a re-render to recreate default connection
            setTimeout(() => {
                window.location.reload();
            }, 100);
            
            return { success: true, message: 'LocalStorage reset successfully. Page will reload.' };
        } catch (error: unknown) {
            console.error('Error resetting localStorage:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            return { success: false, message: `Error resetting localStorage: ${errorMessage}` };
        }
    };

    const value: ConnectionContextValue = {
        connections,
        selectedConnection,
        connectionStatus,
        isLoading,
        error,
        addConnection,
        updateConnection,
        deleteConnection,
        handleConnectionSelect,
        handleConnectionClear,
        testConnection,
        resetLocalStorage,
        setError,
        setConnectionStatus
    };

    return (
        <ConnectionContext.Provider value={value}>
            {children}
        </ConnectionContext.Provider>
    );
};

 