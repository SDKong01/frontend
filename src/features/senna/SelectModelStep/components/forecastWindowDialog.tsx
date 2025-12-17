import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface ForecastWindowDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (forecastWindow: number) => void | boolean | Promise<void | boolean>;
    initialValue?: number;
    min?: number;
    max?: number;
    title?: string;
    confirmLabel?: string;
}

const ForecastWindowDialog: React.FC<ForecastWindowDialogProps> = ({
    isOpen,
    onClose,
    onSave,
    initialValue = 6,
    min = 1,
    max = 12,
    title = 'Please input the forecast window',
    confirmLabel = 'Next',
}) => {
    const [value, setValue] = useState<string>(String(initialValue));
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            setValue(String(initialValue));
            setError(null);
        }
    }, [initialValue, isOpen]);

    const helperText = useMemo(() => `Enter a value between ${min} and ${max} months.`, [min, max]);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setValue(event.target.value);
        if (error) {
            setError(null);
        }
    };

    const closeDialog = () => {
        setValue(String(initialValue));
        setError(null);
        onClose();
    };

    const handleCancel = () => {
        closeDialog();
    };

    const handleSave = async () => {
        const parsedValue = Number(value);

        if (!Number.isFinite(parsedValue)) {
            setError('Please enter a valid number.');
            return;
        }

        if (parsedValue < min || parsedValue > max) {
            setError(`Forecast window must be between ${min} and ${max}.`);
            return;
        }

        const result = await Promise.resolve(onSave(parsedValue));

        if (result !== false) {
            closeDialog();
        }
    };

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            closeDialog();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-[425px] lg:max-w-[512px] bg-white p-6 gap-4">
                <DialogHeader>
                    <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
                        {title}
                    </DialogTitle>
                    <DialogDescription className="font-nunito font-normal">
                        {helperText}
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-2">
                    <Input
                        className="mt-2 bg-white placeholder:text-slate-400 focus-visible:ring-0 focus:outline-primary focus:focus-visible:border-color-primary shadow-none focus-visible:ring-offset-0 px-3 py-2 border border-slate-200 rounded-[6px]"
                        type="number"
                        value={value}
                        onChange={handleChange}
                        min={min}
                        max={max}
                    />
                    {error && (
                        <p className="text-sm text-red-600 font-nunito">{error}</p>
                    )}
                </div>
                <DialogFooter className="mt-4">
                    <Button
                        className="font-nunito font-bold flex items-center gap-2 py-2 px-4 border border-slate-200 text-slate-900 bg-white hover:text-slate-900 hover:bg-slate-100 text-[14px] rounded-[6px]"
                        type="button"
                        onClick={handleCancel}
                    >
                        Cancel
                    </Button>
                    <Button
                        className="font-nunito font-bold flex items-center gap-2 py-2 border-none px-4 border text-green-900 bg-green-200 hover:text-green-950 hover:bg-green-300 text-[14px] rounded-[6px]"
                        type="button"
                        onClick={handleSave}
                    >
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ForecastWindowDialog;
