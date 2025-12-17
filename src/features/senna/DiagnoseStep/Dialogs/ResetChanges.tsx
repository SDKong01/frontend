import React, { useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface EditFlowDialogProps {
    isOpen: boolean;
    onClose?: () => void;
    onContinue?: () => void;
}

const EditFlowDialog = ({ isOpen, onClose = () => { }, onContinue = () => { } }: EditFlowDialogProps) => {
    const modalData = useMemo(() => {
        return {
            title: 'Input Modification Notice',
            description: `We will now modify the inputs you've provided. After this modification, we'll proceed to the next step. Please note that the following steps are conditional and may vary based on the modified inputs.`,
            buttonText: 'Go to Dataset'
        }
    }, [])

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent
                    className="sm:max-w-[425px] lg:max-w-[512px] bg-white p-6 gap-0"
                >
                    <DialogHeader>
                        <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
                            {modalData.title}
                        </DialogTitle>
                        <DialogDescription className="font-nunito font-normal">
                            <span className="text-sm text-slate-500 my-2 leading-5">
                                {modalData.description}
                            </span>
                            <DialogFooter className="mt-4">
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
                                    onClick={onContinue}
                                >
                                    {modalData.buttonText}
                                </Button>
                            </DialogFooter>

                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default EditFlowDialog;
