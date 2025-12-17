export type MLFlow = {
    id: string;
    dataset_source: Record<string, unknown>;
    analysis_type: string;
    analysis_sub_type?: string;
    name: string;
    description: string;
    created_at: string;
    updated_at: string;
    computed: Record<string, unknown>;
    parameters: Record<string, unknown>;
};

export type AnalisysTypeDescription = {
    type: string;
    name: string;
    description: string;
    is_active: boolean;
    subtypes?: string[];
}

export type FormSubStep = {
    name: string;
    componentKey: string;
    step: number;
    
}

export type FormStep = {
    name: string;
    description?: string;
    componentKey: string;
    status: 'pending' | 'current' | 'completed';
    step: number;
    icon: React.ReactNode;
    substeps?: FormSubStep[];
    hasExtraHeaderComponentRight?: boolean; // TODO: Change to more modular approach
}

export type MLFlowUpsertParams = {
    name: string;
    description: string;
    computed: Record<string, unknown>;
    parameters: Record<string, unknown>;
} 
