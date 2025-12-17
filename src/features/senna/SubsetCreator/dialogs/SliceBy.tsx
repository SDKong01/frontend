import React, { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Trash2, GripHorizontal } from 'lucide-react';
import { Selector } from '@/components/composed/Selector';

interface FactColumn {
    column: string;
    agg: string;
}

// Este es el tipo correcto según QueryParams
interface SlicePivot {
    pivot: string;
    values: string[];
}

interface SliceByDialogProps {
    isOpen: boolean;
    onClose?: () => void;
    onSave?: () => void;
    setSliceChosen?: React.Dispatch<React.SetStateAction<SlicePivot[]>>;
    groupOptions: string[];
    factColumns?: FactColumn[];
    sliceFieldsChosen: string[];
    setSliceFieldsChosen?: React.Dispatch<React.SetStateAction<string[]>>;
    filterChosen: string[];
}

const SliceByDialog = ({
    isOpen,
    onClose = () => { },
    onSave = () => { },
    setSliceChosen,
    groupOptions,
    factColumns,
    sliceFieldsChosen,
    setSliceFieldsChosen,
    filterChosen
}: SliceByDialogProps) => {
    const parsedFieldsOptions = useMemo(() => {
        return groupOptions
            .filter((item) => !filterChosen.includes(item))
            .filter((item) => !sliceFieldsChosen.includes(item))
            .map(option => {
                return {
                    label: option,
                    value: option,
                }
            });
    }, [groupOptions, filterChosen, sliceFieldsChosen]);
    
    const [sliceOptions, setSliceOptions] = useState<string[]>([]);

    const modalData = useMemo(() => {
        return {
            title: 'Select a variable to Segment By',
            description: `We will now modify the inputs you've provided. After this modification, we'll proceed to the next step. Please note that the following steps are conditional and may vary based on the modified inputs.`,
        }
    }, []);

    const onSelectSlice = (selected: string) => {
        if (!factColumns) return;

        // Crear un pivot simple con el campo seleccionado
        // El array values estará vacío inicialmente y se llenará con los datos reales
        const newPivot: SlicePivot = {
            pivot: selected,
            values: []
        };

        setSliceChosen?.((prev) => {
            // Verificar si este pivot ya existe
            const pivotExists = prev.some(p => p.pivot === selected);
            if (pivotExists) {
                return prev;
            }
            return [...prev, newPivot];
        });

        setSliceOptions((prev) => [...prev, selected]);

        setSliceFieldsChosen?.((prev) => Array.from(new Set([...prev, selected])));
    };

    const onRemoveField = (field: string) => {
        setSliceOptions((prev) => {
            const newFilters = prev.filter((slice) => slice !== field);
            return newFilters;
        });
        setSliceChosen?.((prev) => {
            const newPivots = prev.filter((slice) => slice.pivot !== field);
            return newPivots;
        });
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent
                    showCloseButton={true}
                    className="sm:max-w-[475px] lg:max-w-[512px] bg-white p-6 gap-0 flex flex-col"
                    style={{ minHeight: '500px', width: '500px' }}
                >
                    <DialogHeader className="flex-grow">
                        <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
                            {modalData.title}
                        </DialogTitle>
                        <div className="font-nunito font-normal">
                            <div className="mt-5">
                                <Selector options={parsedFieldsOptions} onChange={onSelectSlice} />
                            </div>
                            <div className="mt-5"></div>
                            {sliceOptions && sliceOptions.map((slice, index) => (
                                <>
                                    <div key={index} className="grid grid-cols-7 items-center gap-2">
                                        <div className="col-span-1">
                                            <GripHorizontal className="text-slate-400" />
                                        </div>
                                        <div className=" col-span-5">{slice}</div>
                                        <div
                                            className="flex justify-end cursor-pointer text-red-500"
                                            onClick={() => onRemoveField(slice)}
                                        >
                                            <Trash2 className="text-red-500" />
                                        </div>
                                    </div>
                                    <hr className="my-2 border-gray-300" />
                                </>
                            ))}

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

export default SliceByDialog;
