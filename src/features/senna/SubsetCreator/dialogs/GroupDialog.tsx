import React, { useMemo } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Selector } from '@/components/composed/Selector';

interface GroupByDialogProps {
    isOpen: boolean;
    onClose?: () => void;
    onSave?: () => void;
    groupChoosen?: string; // Es string, no array
    setGroupChosen?: React.Dispatch<React.SetStateAction<string | undefined>>;
    groupOptions: string[];
}


const GroupByDialog = ({
    isOpen,
    onClose = () => { },
    onSave = () => { },
    groupChoosen,
    setGroupChosen,
    groupOptions,
}: GroupByDialogProps) => {

    const parsedFieldsOptions = useMemo(() => {
        return groupOptions.map(option => {
            return {
                label: option,
                value: option,
                key: option,
                id: option,
                index: option
            }
        });
    }, [groupOptions]);


    const modalData = useMemo(() => {
        return {
            title: 'Select Date Aggregation Level',
            description: `We will now modify the inputs you've provided. After this modification, we'll proceed to the next step. Please note that the following steps are conditional and may vary based on the modified inputs.`,
            buttonText: 'Go to Dataset'
        }
    }, [])

    const handleChangeGroup = (selected: string) => {
        setGroupChosen?.(selected);
    }

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent
                    className="bg-white p-6 gap-0 flex flex-col justify-center"
                    style={{  minHeight: '500px',width: '500px'}}
                >
                    <DialogHeader className="flex-grow">
                        <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
                            {modalData.title}
                        </DialogTitle>
                        <div className="font-nunito font-normal">
                            <div className="mt-5">
                                <Selector options={parsedFieldsOptions} onChange={handleChangeGroup} valueChoosen={groupChoosen}/>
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

export default GroupByDialog;
