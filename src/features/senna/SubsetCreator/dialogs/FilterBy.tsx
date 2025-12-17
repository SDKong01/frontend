import React, { useMemo } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import MultipleSelector, { Option } from '@/components/ui/MultipleSelector';
import { getSliceFields } from '@/services/monza/query';
import { Trash2 } from 'lucide-react';
import { Selector } from '@/components/composed/Selector';

interface FilterItem {
    field: string;
    operator: string;
    value: any;
}

interface FilterByDialogProps {
    isOpen: boolean;
    onClose?: () => void;
    onSave?: () => void;
    queryParams: any;
    setFilterChosen?: React.Dispatch<React.SetStateAction<FilterItem[]>>;
    filterOptions: string[];
    setFilterFieldsChosen?: React.Dispatch<React.SetStateAction<string[]>>;
    pivotsChosen?: string[];
    fieldsName: string[];
    setFieldsName?: React.Dispatch<React.SetStateAction<string[]>>;
    filterLocalChosen: { [key: string]: Option[] };
    setFilterLocalChosen?: React.Dispatch<React.SetStateAction<{ [key: string]: Option[] }>>;
    filterLocalOptions: Array<[string, Option[]]>;
    setFilterLocalOptions?: React.Dispatch<React.SetStateAction<Array<[string, Option[]]>>>;
}


const FilterByDialog = ({
    isOpen,
    onClose,
    onSave,
    queryParams,
    setFilterChosen,
    filterOptions,
    setFilterFieldsChosen,
    pivotsChosen,
    fieldsName,
    setFieldsName,
    filterLocalChosen,
    setFilterLocalChosen,
    filterLocalOptions,
    setFilterLocalOptions,
}: FilterByDialogProps) => {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    // const [fieldsName, setFieldsName] = useState([]);
    // const [filterLocalOptions, setFilterLocalOptions] = useState([]);
    // const [filterLocalChosen, setFilterLocalChosen] = useState({});

    const parsedFilterOptions = useMemo(() => {
        return filterOptions.filter((item) => !(pivotsChosen ?? []).includes(item)).map(option => {
            return {
                label: option,
                value: option,
            }
        });
    }, [filterOptions, pivotsChosen]);

    const handleChangeFilter = (slice: string, x: Option[]) => {
        const newFilters: FilterItem[] = [];
        const fieldsNames: string[] = [];

        setFilterLocalChosen?.(prev => ({
            ...prev,
            [slice]: x
        }));

        x.forEach((item) => {
            if (item.value !== undefined && item.value !== null) {
                newFilters.push({
                    field: slice,
                    operator: 'eq',
                    value: item.value
                });
                fieldsNames.push(slice);
            }
        });
        if (newFilters.length > 0) {
            setFilterChosen?.(prev => {
                // const sameSlice = prev.filter((filter) => filter.field === slice);
                const differentSlice = prev.filter((filter) => filter.field !== slice);
                const updatedFilters = [...differentSlice, ...newFilters];
                return Array.from(new Set(updatedFilters.map((f) => JSON.stringify(f)))).map((s) => JSON.parse(s));
            });
            setFilterFieldsChosen?.(prev => {
                const newFilters = [...prev, ...fieldsNames];
                return Array.from(new Set(newFilters));
            });
        } else {
            setFilterChosen?.(prev => {
                const newFilters = prev.filter((filter) => filter.field !== slice);
                return newFilters;
            });
            setFilterFieldsChosen?.(prev => {
                const newFilters = prev.filter((filter) => filter !== slice);
                return newFilters;
            });
        }
            

        
    };

    const modalData = useMemo(() => {
        return {
            title: 'Select a variable to Filter By',
        }
    }, []);

    const onSelectField = (selected: string) => {
        setFieldsName?.(prev => {
            const newFields = [...prev, selected];
            return Array.from(new Set(newFields));
        });
        getSliceFields(DEFAULT_SCHEMA, queryParams, selected).then((res) => {
            const fields = res;
            const fieldsParsed: Option[] = fields.map((field: string) => {
                return {
                    label: field,
                    value: field,
                    key: field,
                    id: field,
                    index: field
                }
            });
            setFilterLocalOptions?.(prev => {
                const newOption: [string, Option[]] = [selected, fieldsParsed];
                console.log("new option", newOption);
                const isDuplicate = prev.some(option => option[0] === selected);
                return isDuplicate ? prev : [...prev, newOption];
            });
        }
        )
    }

    const onRemoveField = (field: string) => {
        setFilterLocalOptions?.((prev) => {
            const newFilters = prev.filter((slice) => slice[0] !== field);
            return newFilters;
        });
        setFilterChosen?.((prev) => {
            const newFilters = prev.filter((slice) => slice.field !== field);
            return newFilters;
        })
        setFieldsName?.((prev) => {
            const newFields = prev.filter((slice) => slice !== field);
            return newFields;
        });
    }

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent
                    showCloseButton={true}
                    className="sm:max-w-[725px] lg:max-w-[725px] bg-white p-6 gap-0 flex flex-col"
                    style={{ minHeight: '500px', width: '500px' }}
                >
                    <DialogHeader className="flex-grow">
                        <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
                            {modalData.title}
                        </DialogTitle>
                        <div className="font-nunito font-normal">
                            <div className="mt-5">
                                <Selector options={parsedFilterOptions?.filter(c => !fieldsName.includes(c.label))} onChange={onSelectField} />
                            </div>
                            <div className='mt-5'>
                                {filterLocalOptions && filterLocalChosen && filterLocalOptions.map((slice, index) => (
                                    <div key={index}>
                                        <div key={index} className="flex items-center gap-2">
                                            <div>{slice[0]}</div>
                                            <MultipleSelector
                                                className="border-slate-300 bg-slate-50"
                                                badgeClassName={"bg-green-500"}
                                                onChange={(value) => handleChangeFilter(slice[0], value ?? [])}
                                                value={filterLocalChosen[slice[0]]}
                                                options={slice[1]}
                                                placeholder={filterLocalChosen[slice[0]] && filterLocalChosen[slice[0]].length > 0 ? "" : "Select an option"}
                                                emptyIndicator={
                                                    <div className="text-center text-lg leading-10 text-white bg-green-500">
                                                        no results found.
                                                    </div>
                                                }
                                            />
                                            <div
                                                className="cursor-pointer text-red-500"
                                                onClick={() => onRemoveField(slice[0])}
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

export default FilterByDialog;
