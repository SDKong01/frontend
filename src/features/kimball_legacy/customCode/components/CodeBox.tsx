import React, { useState, useEffect, useCallback } from "react";
import { TrashIcon } from "lucide-react";

interface CodeBoxProps {
    stepId: string;
    step_id: string;
    script: string;
    onCodeChange: (stepId: string, newStepId: string, newScript: string) => void;
    onRemove?: (stepId: string) => void;
    showRemove?: boolean;
}

const CodeBox = ({ 
    stepId, 
    step_id, 
    script, 
    onCodeChange, 
    onRemove, 
    showRemove = false 
}: CodeBoxProps) => {
    const [editableStepId, setEditableStepId] = useState(step_id);
    const [editableScript, setEditableScript] = useState(script);

    const memoizedOnCodeChange = useCallback(onCodeChange, []);

    useEffect(() => {
        if (step_id !== editableStepId) {
            setEditableStepId(step_id);
        }
    }, [step_id]);

    useEffect(() => {
        if (script !== editableScript) {
            setEditableScript(script);
        }
    }, [script]);

    const handleStepIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newStepId = e.target.value;
        setEditableStepId(newStepId);
        memoizedOnCodeChange(stepId, newStepId, editableScript);
    };

    const handleScriptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newScript = e.target.value;
        setEditableScript(newScript);
        memoizedOnCodeChange(stepId, editableStepId, newScript);
    };

    return (
        <div className="border border-gray-300 rounded-lg p-4 mb-4 bg-white">
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                    <label className="text-lg font-semibold" htmlFor={`step-id-${stepId}`}>
                        Step ID:
                    </label>
                    <input
                        id={`step-id-${stepId}`}
                        className="border rounded px-2 py-1 w-64 text-sm text-black"
                        placeholder="Step ID"
                        value={editableStepId}
                        onChange={handleStepIdChange}
                    />
                </div>
                {showRemove && onRemove && (
                    <button
                        onClick={() => onRemove(stepId)}
                        className="text-red-500 hover:text-red-700 p-1 rounded"
                        title="Remove step"
                    >
                        <TrashIcon size={16} />
                    </button>
                )}
            </div>
            <textarea
                className="bg-gray-100 p-3 text-black rounded overflow-x-auto w-full font-mono text-sm resize-y"
                rows={10}
                placeholder="# Write your Python code here..."
                value={editableScript}
                onChange={handleScriptChange}
            />
        </div>
    );
};

export default CodeBox;