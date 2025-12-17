import { useEffect, useState } from "react";
import { useMLFlowContext } from "@/contexts/mlFlow/store";

export const useMockLoading = () => {
    const { applyMockDelay } = useMLFlowContext();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const run = async () => {
            await applyMockDelay();
            if (isMounted) {
                setLoading(false);
            }
        };

        run();

        return () => {
            isMounted = false;
        };
    }, [applyMockDelay]);

    return loading;
};


