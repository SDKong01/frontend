import React, { useMemo } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Selector } from '@/components/composed/Selector';
import { Trash2 } from 'lucide-react';

interface TargetVariableDialogProps {
    isOpen: boolean;
    onClose?: () => void;
    onSave?: () => void;
    setTargetChosen: React.Dispatch<React.SetStateAction<Array<{ column: string; agg: string }>>>;
    targetOptions: string[];
    targetLocalChosen: string[];
    setTargetLocalChosen: React.Dispatch<React.SetStateAction<string[]>>;
    targetAggChoosen: { [key: string]: string };
    setTargetAggChosen: React.Dispatch<React.SetStateAction<{ [key: string]: string }>>;
}

const TargetVariableDialog = ({
    isOpen,
    onClose,
    onSave,
    setTargetChosen,
    targetOptions,
    targetLocalChosen,
    setTargetLocalChosen,
    targetAggChoosen,
    setTargetAggChosen,
}: TargetVariableDialogProps) => {
    const parseLocalOptions = useMemo(() => {
        return targetOptions.map(option => {
            return {
                label: option,
                value: option,
            }
        });
    }, [targetOptions]);

    const availableAggOptions = [
        { label: "SUM", value: "sum" },
        // { label: "COUNT", value: "count" },
        { label: "AVERAGE", value: "avg" },
        // { label: "MIN", value: "min" },
        // { label: "MAX", value: "max" },
    ];

    const onSelectTarget = (selected: any) => {
        setTargetLocalChosen((prev: string[]) => {
            if (!prev.includes(selected)) {
                return [...prev, selected];
            }
            return prev;
        });
    }

    const handleChoosenAgg = (targetCol: string, Agg: string) => {
        setTargetAggChosen((prev) => {
            return {
                ...prev,
                [targetCol]: Agg
            };
        });

        setTargetChosen((prev) => {
            const existingIndex = prev.findIndex(item => item.column === targetCol);
            if (existingIndex !== -1) {
                const updated = [...prev];
                updated[existingIndex] = { column: targetCol, agg: Agg };
                return updated;
            }
            return [...prev, { column: targetCol, agg: Agg }];
        });
    };

    const onRemoveField = (target: string) => {
        setTargetLocalChosen((prev) => {
            const newTarget = prev.filter((item) => item !== target);
            return newTarget;
        });
        setTargetAggChosen((prev) => {
            const newAgg = { ...prev };
            delete newAgg[target];
            return newAgg;
        });
        setTargetChosen((prev) => {
            const newTarget = prev.filter((item) => item.column !== target);
            return newTarget;
        });
    }

    const modalData = useMemo(() => {
        return {
            title: 'Select Target Variable & Aggregation Method',
        }
    }, []);

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent
                    className="sm:max-w-[425px] lg:max-w-[512px] bg-white p-6 gap-0 flex flex-col"
                    style={{ minHeight: '500px', width: '500px' }}
                >
                    <DialogHeader className="flex-grow">
                        <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
                            {modalData.title}
                        </DialogTitle>
                        <div className="font-nunito font-normal">
                            <div className="mt-5">
                                <Selector options={parseLocalOptions} onChange={onSelectTarget} />
                            </div>
                            <div className="mt-10">
                                {targetLocalChosen.map((target, index) => (
                                    <div key={index}>
                                        <div className="grid grid-cols-8 items-center gap-4">
                                            <div className="col-span-3 text-slate-900 font-semibold">{target}</div>
                                            <div className="col-span-4">
                                                <Selector
                                                    options={availableAggOptions}
                                                    onChange={(value) => handleChoosenAgg(target, value)}
                                                    valueChoosen={targetAggChoosen[target] || ""}
                                                />
                                            </div>
                                            <div
                                                className="cursor-pointer text-red-500 justify-self-end"
                                                onClick={() => onRemoveField(target)}
                                            >
                                                <Trash2 className="text-red-500" />
                                            </div>
                                        </div>
                                        <hr className="my-2 border-gray-300" />
                                    </div>
                                ))}
                            </div>

                        </div>
                    </DialogHeader>
                    <DialogFooter className="mt-auto">
                        <Button
                            className="font-nunito font-bold flex items-center gap-2 py-2 px-4 border border-slate-200 text-slate-900 bg-white hover:text-slate-900 hover:bg-slate-100 text-[14px] rounded-[6px]"
                            type="button"
                            onClick={onClose}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="font-nunito font-bold flex items-center gap-2 py-2 border-none px-4 border text-green-900 bg-green-200 hover:text-green-950 hover:bg-green-300 text-[14px] rounded-[6px]"
                            type="submit"
                            onClick={onSave}
                        >
                            Save
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default TargetVariableDialog;
