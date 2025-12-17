import { useMLFlowContext } from "@/contexts/mlFlow/store";

/**
 * Hook personalizado para manejar los botones Next y Back del MLFlow
 * Permite establecer callbacks temporales que se ejecutan una sola vez
 * antes de volver al comportamiento por defecto
 */
export const useMLFlowButtons = () => {
    const { 
        nextButtonHandler, 
        backButtonHandler, 
        setTemporaryNextCallback, 
        setTemporaryBackCallback,
        setNextButtonLabel,
        setBackButtonLabel,
        setLoading,
        state
    } = useMLFlowContext();

    /**
     * Establece un callback temporal para el botón Next
     * Este callback se ejecutará UNA SOLA VEZ y luego se limpiará
     * @param callback - Función a ejecutar cuando se presione Next
     */
    const setTemporaryNext = (callback: () => void) => {
        setTemporaryNextCallback(callback);
    };

    /**
     * Establece un callback temporal para el botón Back
     * Este callback se ejecutará UNA SOLA VEZ y luego se limpiará
     * @param callback - Función a ejecutar cuando se presione Back
     */
    const setTemporaryBack = (callback: () => void) => {
        setTemporaryBackCallback(callback);
    };

    /**
     * Ejecuta la acción del botón Next
     * Si hay un callback temporal, lo ejecuta y lo limpia
     * Si no, ejecuta el comportamiento por defecto (avanzar step)
     */
    const handleNext = () => {
        nextButtonHandler();
    };

    /**
     * Ejecuta la acción del botón Back
     * Si hay un callback temporal, lo ejecuta y lo limpia
     * Si no, ejecuta el comportamiento por defecto (retroceder step)
     */
    const handleBack = () => {
        backButtonHandler();
    };

    /**
     * Actualiza el texto del botón Next
     * @param label - Nuevo texto para el botón
     */
    const updateNextLabel = (label: string) => {
        setNextButtonLabel(label);
    };

    /**
     * Actualiza el texto del botón Back
     * @param label - Nuevo texto para el botón
     */
    const updateBackLabel = (label: string) => {
        setBackButtonLabel(label);
    };

    /**
     * Controla el estado de loading de los botones
     * @param loading - Estado de loading
     */
    const setButtonsLoading = (loading: boolean) => {
        setLoading(loading);
    };

    /**
     * Indica si hay un callback temporal configurado para Next
     */
    const hasTemporaryNext = state.temporaryNextCallback !== null;

    /**
     * Indica si hay un callback temporal configurado para Back
     */
    const hasTemporaryBack = state.temporaryBackCallback !== null;

    return {
        setTemporaryNext,
        setTemporaryBack,
        handleNext,
        handleBack,
        updateNextLabel,
        updateBackLabel,
        setButtonsLoading,
        hasTemporaryNext,
        hasTemporaryBack,
        currentStep: state.step,
        totalSteps: state.steps.length,
        nextButtonLabel: state.nextButtonLabel,
        backButtonLabel: state.backButtonLabel,
        isLoading: state.isLoading,
        nextButtonRef: state.nextButtonRef,
        backButtonRef: state.backButtonRef
    };
};
