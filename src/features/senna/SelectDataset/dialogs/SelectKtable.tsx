import React, { useState } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button  } from '@/components/ui/button';
import { useMLFlowContext } from '@/contexts/mlFlow/store';


interface DatasetDialogProps {
    isOpen: boolean;
    onClose?: () => void;
    rawDatasets: string[];
}

const SelectRawDatasetDialog = ({ isOpen, onClose, rawDatasets }: DatasetDialogProps) => {
    const { dispatch, nextButtonHandler } = useMLFlowContext();
    const [selectedRawDataset, setSelectedRawDataset] = useState<string | null>(null);

    const onSubmit = async () => {
        if (selectedRawDataset) {
            dispatch({ type: "UPDATE_EXTRA_PARAMS", payload: { rawDatasetId: selectedRawDataset } });
            dispatch({ type: "UPSERT_A_STEP", payload: {
                name: "Dataset",
                status: "pending",
                componentKey: "dataset-selection",
                step: 1,
                icon: <span className="text-gray-400">1</span>,
                substeps: [
                    {
                        name: "Select Dataset",
                        componentKey: "dataset-selection",
                        step: 0,
                    },
                    {
                        name: "Series Configuration",
                        componentKey: "series-configuration",
                        step: 1,
                    },
                    {
                        name: "Transform Data",
                        componentKey: "transform-data",
                        step: 1,
                    }
                ]
                
            } })
            nextButtonHandler();
            setSelectedRawDataset(null);
        }
    }

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent
                    // shouldHideCloseIcon={false}
                    className="sm:max-w-[475px] lg:max-w-[512px] bg-white p-6 gap-0 flex flex-col"
                    style={{ minHeight: '500px', width: '500px' }}
                >
                    <DialogHeader className="flex-grow">
                        <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
                            Select Table
                        </DialogTitle>
                        <div className="font-nunito font-normal">
                            <div className="mt-5">
                                <Select onValueChange={(value) => {
                                    const selectedDataset = rawDatasets.find((col) => col === value);
                                    setSelectedRawDataset(selectedDataset ?? null);
                                }} value={selectedRawDataset || ""}>
                                    <SelectTrigger className="bg-white font-nunito border-slate-300 placeholder:text-slate-400 focus-visible:ring-0 focus:border-green-500 focus:ring-0 focus:ring-offset-0">
                                        <SelectValue placeholder="Select an option" className="border-none bg-white font-nunito" />
                                    </SelectTrigger>
                                    <SelectContent className="font-nunito">
                                        {rawDatasets.map((col) => (
                                            <SelectItem className="font-nunito" value={col} key={col}>{col}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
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
                            onClick={onSubmit}
                        >
                            Continue
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default SelectRawDatasetDialog;
