export interface Connector {
    id: string;
    name: string;
    client: string;
    params: Record<string, any>;
    summary: string;
}

export interface ListConnectors {
    id: string;
    name: string;
    client: string;
    summary: string;
} 