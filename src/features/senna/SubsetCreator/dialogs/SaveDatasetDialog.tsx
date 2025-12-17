import React, { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

import { useMLFlowContext } from '@/contexts/mlFlow/store';

interface SaveDatasetDialogProps {
    isOpen: boolean;
    onClose?: () => void;
    onSave: (name: string, description: string) => void;
}

const SaveDatasetDialog = ({ isOpen, onClose = () => { }, onSave = () => {} }: SaveDatasetDialogProps) => {

    const { state } = useMLFlowContext();
    const { mlFlow } = state;

    const [flowName, setFlowName] = useState(mlFlow.name || '');
    const [flowDescription, setFlowDescription] = useState(mlFlow.description || '');
    const [errors, setErrors] = useState<{ name?: string; description?: string }>({});

    useEffect(() => {
        setFlowName(mlFlow.name || '');
        setFlowDescription(mlFlow.description || '');
    }, [mlFlow.name, mlFlow.description]);

    const validateForm = (): boolean => {
        const newErrors: { name?: string; description?: string } = {};
        
        if (!flowName.trim()) {
            newErrors.name = 'Flow Name is required';
        }
        
        if (!flowDescription.trim()) {
            newErrors.description = 'Flow Description is required';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const flowSaveHandler = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (validateForm()) {
            onSave(flowName, flowDescription);
            
        }
    };

    const modalData = useMemo(() => {
        return {
            title: 'Please input the name of the Dataset',
            description: 'Your Dataset has been saved successfully!',
            buttonText: 'Save'
        }
    }, []);

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent
                    showCloseButton={true}
                    className="sm:max-w-[425px] lg:max-w-[512px] bg-white p-6 gap-0"
                >
                    <DialogHeader>
                        <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
                            {modalData.title}
                        </DialogTitle>
                        <DialogDescription className="font-nunito font-normal">
                            <form onSubmit={flowSaveHandler}>
                                <div className="mt-2">
                                    <Input
                                        className="bg-white placeholder:text-slate-400 focus-visible:ring-0 focus:outline-primary focus:focus-visible:border-color-primary shadow-none focus-visible:ring-offset-0 px-3 py-2 border border-slate-200 rounded-[6px]"
                                        type="text"
                                        placeholder="Enter flow name here"
                                        value={flowName}
                                        onChange={(e) => {
                                            setFlowName(e.target.value);
                                            if (errors.name) {
                                                setErrors(prev => ({ ...prev, name: undefined }));
                                            }
                                        }}
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-red-500 mt-1">{errors.name}</p>
                                    )}
                                </div>
                                
                                <div className="mt-5">
                                    <Input
                                        className="bg-white placeholder:text-slate-400 focus-visible:ring-0 focus:outline-primary focus:focus-visible:border-color-primary shadow-none focus-visible:ring-offset-0 px-3 py-2 border border-slate-200 rounded-[6px]"
                                        type="text"
                                        placeholder="Enter flow description here"
                                        value={flowDescription}
                                        onChange={(e) => {
                                            setFlowDescription(e.target.value);
                                            if (errors.description) {
                                                setErrors(prev => ({ ...prev, description: undefined }));
                                            }
                                        }}
                                    />
                                    {errors.description && (
                                        <p className="text-sm text-red-500 mt-1">{errors.description}</p>
                                    )}
                                </div>
                                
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
                                    >
                                        {modalData.buttonText}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default SaveDatasetDialog;
