// ConnectionContext Component Types

import React, { ReactNode } from 'react';

// Connection object interface
export interface Connection {
    id: string;
    name: string;
    url: string;
    catalog: string;
    username: string;
    password: string;
}

// Connection status interface
export interface ConnectionStatus {
    type: 'success' | 'error';
    message: string;
}

// Test connection result interface
export interface TestConnectionResult {
    success: boolean;
    message: string;
}

// Connection context value interface
export interface ConnectionContextValue {
    connections: Connection[];
    selectedConnection: Connection | null;
    connectionStatus: ConnectionStatus | null;
    isLoading: boolean;
    error: string | null;
    addConnection: (connection: Omit<Connection, 'id'>) => Connection;
    updateConnection: (connectionId: string, updatedConnection: Partial<Connection>) => void;
    deleteConnection: (connectionId: string) => void;
    handleConnectionSelect: (connection: Connection) => Promise<void>;
    handleConnectionClear: () => void;
    testConnection: (connection: Connection) => Promise<TestConnectionResult>;
    resetLocalStorage: () => { success: boolean; message: string };
    setError: (error: string | null) => void;
    setConnectionStatus: (status: ConnectionStatus | null) => void;
}

// Connection provider props interface
export interface ConnectionProviderProps {
    children: ReactNode;
}

// Connection creation interface (without id)
export interface CreateConnectionData {
    name: string;
    url: string;
    catalog: string;
    username: string;
    password: string;
}

// Connection update interface
export interface UpdateConnectionData {
    name?: string;
    url?: string;
    catalog?: string;
    username?: string;
    password?: string;
}

// Environment variables interface
export interface ConnectionEnvVars {
    defaultConnectionName: string;
    defaultOlapUrl: string;
    defaultCatalog: string;
}

// Local storage keys type
export type LocalStorageKey = 'olapConnections' | 'selectedConnectionId';

// Connection state interface
export interface ConnectionState {
    connections: Connection[];
    selectedConnection: Connection | null;
    connectionStatus: ConnectionStatus | null;
    isLoading: boolean;
    error: string | null;
    selectedConnectionId: string | null;
}

// Connection action types
export type ConnectionActionType = 
    | 'SET_CONNECTIONS'
    | 'SET_SELECTED_CONNECTION'
    | 'SET_CONNECTION_STATUS'
    | 'SET_LOADING'
    | 'SET_ERROR'
    | 'SET_SELECTED_CONNECTION_ID'
    | 'ADD_CONNECTION'
    | 'UPDATE_CONNECTION'
    | 'DELETE_CONNECTION'
    | 'CLEAR_CONNECTION';

// Connection action interface
export interface ConnectionAction {
    type: ConnectionActionType;
    payload?: Connection | ConnectionStatus | boolean | string | null;
}

// Connection reducer state interface
export interface ConnectionReducerState {
    connections: Connection[];
    selectedConnection: Connection | null;
    connectionStatus: ConnectionStatus | null;
    isLoading: boolean;
    error: string | null;
    selectedConnectionId: string | null;
}

// Connection validation result interface
export interface ConnectionValidationResult {
    isValid: boolean;
    errors: string[];
}

// Connection form data interface
export interface ConnectionFormData {
    name: string;
    url: string;
    catalog: string;
    username: string;
    password: string;
}

// Connection test request interface
export interface ConnectionTestRequest {
    url: string;
    username: string;
    password: string;
    catalog: string;
}

// Connection test response interface
export interface ConnectionTestResponse {
    success: boolean;
    message: string;
}

// Default connection configuration interface
export interface DefaultConnectionConfig {
    id: string;
    name: string;
    url: string;
    catalog: string;
    username: string;
    password: string;
}

// Connection selection result interface
export interface ConnectionSelectionResult {
    connection: Connection | null;
    status: ConnectionStatus | null;
    error: string | null;
}

// Connection management result interface
export interface ConnectionManagementResult {
    success: boolean;
    message: string;
    connection?: Connection;
}

// Connection context hook return type
export type UseConnectionReturn = ConnectionContextValue;

// Connection provider component type
export type ConnectionProviderComponent = React.FC<ConnectionProviderProps>;

// Connection context type
export type ConnectionContextType = React.Context<ConnectionContextValue | undefined>;

// Connection utility function types
export type ValidateConnectionFunction = (connection: Connection) => ConnectionValidationResult;
export type CreateDefaultConnectionFunction = (envVars: ConnectionEnvVars) => DefaultConnectionConfig;
export type FindConnectionByIdFunction = (connections: Connection[], id: string) => Connection | undefined;
export type FindConnectionByNameFunction = (connections: Connection[], name: string) => Connection | undefined;

// Connection service interface
export interface ConnectionService {
    setActiveConnection: (connection: Connection) => Promise<void>;
    testConnection: () => Promise<TestConnectionResult>;
    clearConnections: () => void;
}

// Connection hook interface
export interface UseConnectionHook {
    (): ConnectionContextValue;
}

// Connection provider hook interface
export interface UseConnectionProviderHook {
    (props: ConnectionProviderProps): React.JSX.Element;
}

// Connection state management interface
export interface ConnectionStateManager {
    state: ConnectionState;
    actions: {
        addConnection: (connection: CreateConnectionData) => Connection;
        updateConnection: (connectionId: string, updatedConnection: UpdateConnectionData) => void;
        deleteConnection: (connectionId: string) => void;
        selectConnection: (connection: Connection) => Promise<void>;
        clearConnection: () => void;
        testConnection: (connection: Connection) => Promise<TestConnectionResult>;
        resetLocalStorage: () => { success: boolean; message: string };
        setError: (error: string | null) => void;
        setConnectionStatus: (status: ConnectionStatus | null) => void;
    };
}

// Connection persistence interface
export interface ConnectionPersistence {
    saveConnections: (connections: Connection[]) => void;
    loadConnections: () => Connection[];
    saveSelectedConnectionId: (id: string | null) => void;
    loadSelectedConnectionId: () => string | null;
    clearStorage: () => void;
}

// Connection validation rules interface
export interface ConnectionValidationRules {
    required: (keyof Connection)[];
    urlPattern: RegExp;
    minLength: Record<keyof Connection, number>;
    maxLength: Record<keyof Connection, number>;
}

// Connection error types
export type ConnectionErrorType = 
    | 'CONNECTION_FAILED'
    | 'INVALID_URL'
    | 'INVALID_CREDENTIALS'
    | 'NETWORK_ERROR'
    | 'TIMEOUT'
    | 'UNKNOWN_ERROR';

// Connection error interface
export interface ConnectionError {
    type: ConnectionErrorType;
    message: string;
    details?: Record<string, unknown>;
}

// Connection event types
export type ConnectionEventType = 
    | 'CONNECTION_ADDED'
    | 'CONNECTION_UPDATED'
    | 'CONNECTION_DELETED'
    | 'CONNECTION_SELECTED'
    | 'CONNECTION_CLEARED'
    | 'CONNECTION_TESTED'
    | 'CONNECTION_STATUS_CHANGED'
    | 'ERROR_OCCURRED';

// Connection event interface
export interface ConnectionEvent {
    type: ConnectionEventType;
    payload?: Connection | ConnectionStatus | ConnectionError | string | null;
    timestamp: number;
}

// Connection event handler interface
export interface ConnectionEventHandler {
    (event: ConnectionEvent): void;
}

// Connection event emitter interface
export interface ConnectionEventEmitter {
    on: (eventType: ConnectionEventType, handler: ConnectionEventHandler) => void;
    off: (eventType: ConnectionEventType, handler: ConnectionEventHandler) => void;
    emit: (event: ConnectionEvent) => void;
}

// Connection configuration interface
export interface ConnectionConfig {
    defaultConnection: DefaultConnectionConfig;
    validation: ConnectionValidationRules;
    persistence: ConnectionPersistence;
    events: ConnectionEventEmitter;
}

// Connection factory interface
export interface ConnectionFactory {
    createConnection: (data: CreateConnectionData) => Connection;
    createDefaultConnection: (envVars: ConnectionEnvVars) => DefaultConnectionConfig;
    validateConnection: (connection: Connection) => ConnectionValidationResult;
}

// Connection manager interface
export interface ConnectionManager {
    connections: Connection[];
    selectedConnection: Connection | null;
    addConnection: (connection: CreateConnectionData) => Connection;
    updateConnection: (connectionId: string, updatedConnection: UpdateConnectionData) => void;
    deleteConnection: (connectionId: string) => void;
    selectConnection: (connection: Connection) => Promise<void>;
    clearConnection: () => void;
    testConnection: (connection: Connection) => Promise<TestConnectionResult>;
    getConnectionById: (id: string) => Connection | undefined;
    getConnectionByName: (name: string) => Connection | undefined;
    validateConnection: (connection: Connection) => ConnectionValidationResult;
}
