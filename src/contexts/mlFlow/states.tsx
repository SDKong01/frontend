import { MLFlow, FormStep } from "@/types/MLFlow"


export type State = {
    mlFlow: MLFlow;
    extraParams?: Record<string, any>;
    step: number;
    innerStep: number;
    steps: FormStep[];
    nextButtonRef: React.RefObject<HTMLButtonElement | null> | null;
    backButtonRef: React.RefObject<HTMLButtonElement | null> | null;
    temporaryNextCallback: (() => void) | null;
    temporaryBackCallback: (() => void) | null;
    pendingNextCallback?: (() => void) | null;
    pendingBackCallback?: (() => void) | null;
    nextButtonLabel: string;
    backButtonLabel: string;
    isLoading: boolean;
}