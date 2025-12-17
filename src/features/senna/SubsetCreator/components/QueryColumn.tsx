import { useEffect, useState, useMemo } from "react";
import { FilterIcon, TargetIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import FilterByDialog from "../dialogs/FilterBy";
import GroupByDialog from "../dialogs/GroupDialog";
import SliceByDialog from "../dialogs/SliceBy";
import TargetVariableDialog from "../dialogs/MeasureSelect";
import { getSliceFields } from "@/services/monza/query";
import { QueryParams } from "@/types/monza/query";
import { useMLFlowContext } from '@/contexts/mlFlow/store';

interface ButtonQueryProps {
    onClick?: () => void;
    textButton: string;
    isTarget?: boolean;
}

const ButtonQuery = ({ onClick = () => { }, textButton, isTarget = false }: ButtonQueryProps) => {
    return (
        <Button
            className={`font-nunito font-bold flex items-center gap-2 py-2.5 border-none px-4 border ${' text-green-700 bg-green-100'} hover:text-green-700 hover:bg-green-200 text-[16px] h-12 rounded-lg font-semibold`}
            onClick={onClick}
        >
            <p>{textButton}</p>
            {isTarget ? <TargetIcon size={20} /> : <FilterIcon size={20} />}
        </Button>
    );
}

interface QueryColumnProps {
    initialGroupOption: string[];
    initialSliceOptions: string[];
    initialFilterOptions: string[];
    initialColumnFactOptions: string[];
    queryParams: QueryParams;
    setQueryParams?: (queryParams: QueryParams) => void;
}

const QueryColumn = ({
    initialGroupOption,
    initialSliceOptions,
    initialFilterOptions,
    initialColumnFactOptions,
    queryParams,
    setQueryParams,
}: QueryColumnProps
) => {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const { state } = useMLFlowContext();
    const { mlFlow } = state;
    const isSinglePredictiveModel = useMemo(() => mlFlow.analysis_sub_type === "single-line", [mlFlow]);

    type TargetVar = { column: string; agg: string };

    const [groupDialogOpen, setGroupDialogOpen] = useState(false);
    const [filterDialogOpen, setFilterDialogOpen] = useState(false);
    const [sliceDialogOpen, setSliceDialogOpen] = useState(false);
    const [targetDialogOpen, setTargetDialogOpen] = useState(false);

    const [groupChosen, setGroupChosen] = useState<string | undefined>();
    const [filterChosen, setFilterChosen] = useState<any[]>([]);
    const [sliceChosen, setSliceChosen] = useState<{ pivot: string; values: string[] }[]>([]);
    const [targetVariableChosen, setTargetVariableChosen] = useState<TargetVar[]>([]);

    const [filterFieldsChosen, setFilterFieldsChosen] = useState<string[]>([]);
    const [pivotFieldsChosen, setPivotFieldsChosen] = useState<string[]>([]);
    const [targetLocalChosen, setTargetLocalChosen] = useState<string[]>([]);
    const [targetAggChoosen, setTargetAggChosen] = useState<Record<string, string>>({});

    const [fieldsName, setFieldsName] = useState<string[]>([]);
    const [filterLocalChosen, setFilterLocalChosen] = useState<Record<string, any[]>>({});
    const [filterLocalOptions, setFilterLocalOptions] = useState<any[]>([]);

    useEffect(() => {
        if (queryParams.group_by) {
            setGroupChosen(queryParams.group_by);
        }
        if (queryParams.fields) {
            const parsedTargets = queryParams.fields.map((target) => {
                return {
                    column: target.field,
                    agg: target.operator,
                }
            });
            setTargetLocalChosen(parsedTargets.map((target) => target.column));
            setTargetAggChosen(parsedTargets.reduce((acc, target) => {
                acc[target.column] = target.agg.toLowerCase();
                return acc;
            }, {} as Record<string, string>));
            setTargetVariableChosen(parsedTargets);
        } else {
            setTargetDialogOpen(true);
        }
        if (queryParams.pivot) {
            setSliceChosen(queryParams.pivot);
        }

        if (queryParams.filters) {
            setFieldsName(queryParams.filters.map((filter) => filter.field));
            setFilterLocalChosen(queryParams.filters.reduce((acc, filter) => {
                if (!acc[filter.field]) {
                    acc[filter.field] = [];
                }
                const valueExists = acc[filter.field].some(item => item.value === filter.value);
                if (!valueExists) {
                    acc[filter.field].push({ label: filter.value, value: filter.value });
                }
                return acc;
            }, {} as Record<string, any[]>));
            setFilterChosen(queryParams.filters);
            for (let i = 0; i < queryParams.filters.length; i++) {
                const selected = queryParams.filters[i].field
                console.log("default schema", DEFAULT_SCHEMA);
                getSliceFields(DEFAULT_SCHEMA, queryParams, selected).then((res) => {
                    const fields = res;
                    const fieldsParsed = fields.map(field => {
                        return {
                            label: field,
                            value: field,
                            key: field,
                            id: field,
                            index: field
                        }
                    });
                    setFilterLocalOptions(prev => {
                        const newOption = [selected, fieldsParsed];
                        // console.log("new option", newOption);
                        const isDuplicate = prev.some(option => option[0] === selected);
                        return isDuplicate ? prev : [...prev, newOption];
                    });
                })
            }



        }

    }, []);

    const onCloseFilters = () => {
        setFilterDialogOpen(false);
    };

    const onSaveFilters = () => {
        setFilterDialogOpen(false);
        if (filterChosen) {
            setQueryParams?.({
                ...queryParams,
                filters: filterChosen,
            });
        }
    };

    const onCloseSlice = () => {
        setSliceDialogOpen(false);
    };

    const onSaveGroup = () => {
        setGroupDialogOpen(false);
        if (groupChosen) {
            setQueryParams?.({
                ...queryParams,
                group_by: groupChosen,
            });
        }
        // if (!sliceChosen.length) {
        //     setSliceDialogOpen(true);
        // }
    }

    const onCloseGroup = () => {
        setGroupDialogOpen(false);
    }

    const onSaveSlice = () => {
        setSliceDialogOpen(false);
        if (sliceChosen) {
            setQueryParams?.({
                ...queryParams,
                pivot: sliceChosen,
            });
        }
    }

    const onCloseTarget = () => {
        setTargetDialogOpen(false);
    }
    const onSaveTarget = () => {
        setTargetDialogOpen(false);
        const fields: { field: string; operator: string; value: string; }[] = [];
        targetVariableChosen.map((target) => {
            fields.push({
                field: target.column,
                operator: target.agg,
                value: target.column
            })
        })
        setQueryParams?.({
            ...queryParams,
            fields: fields,
        });
        if (!groupChosen) {
            setGroupDialogOpen(true);
        }
    }

    const onClickGroup = () => {
        setGroupDialogOpen(true);
    }

    return (
        <>

            <TargetVariableDialog
                isOpen={targetDialogOpen}
                onClose={onCloseTarget}
                onSave={onSaveTarget}
                setTargetChosen={setTargetVariableChosen}
                targetOptions={initialColumnFactOptions}
                targetLocalChosen={targetLocalChosen}
                setTargetLocalChosen={setTargetLocalChosen}
                targetAggChoosen={targetAggChoosen}
                setTargetAggChosen={setTargetAggChosen}
            />
            <FilterByDialog
                isOpen={filterDialogOpen}
                onClose={onCloseFilters}
                onSave={onSaveFilters}
                queryParams={queryParams}
                setFilterChosen={setFilterChosen}
                filterOptions={initialFilterOptions}
                setFilterFieldsChosen={setFilterFieldsChosen}
                pivotsChosen={pivotFieldsChosen}
                fieldsName={fieldsName}
                setFieldsName={setFieldsName}
                filterLocalChosen={filterLocalChosen}
                setFilterLocalChosen={setFilterLocalChosen}
                filterLocalOptions={filterLocalOptions}
                setFilterLocalOptions={setFilterLocalOptions}
            />
            <GroupByDialog
                isOpen={groupDialogOpen}
                onClose={onCloseGroup}
                onSave={onSaveGroup}
                groupChoosen={groupChosen}
                setGroupChosen={setGroupChosen}
                groupOptions={initialGroupOption}
            />
            <SliceByDialog
                isOpen={sliceDialogOpen}
                onClose={onCloseSlice}
                onSave={onSaveSlice}
                setSliceChosen={setSliceChosen}
                groupOptions={initialSliceOptions}
                factColumns={targetVariableChosen}
                sliceFieldsChosen={pivotFieldsChosen}
                setSliceFieldsChosen={setPivotFieldsChosen}
                filterChosen={filterFieldsChosen}
            />
            <div className="flex flex-row gap-4">
                <div className="font-nunito">
                    <ButtonQuery onClick={() => { setTargetDialogOpen(true) }} textButton={"Target Variable"} isTarget={true} />
                </div>
                <div>
                    <ButtonQuery onClick={onClickGroup} textButton={"Aggregation Level"} />
                </div>
                {!isSinglePredictiveModel && <div>
                    <ButtonQuery onClick={() => { setSliceDialogOpen(true) }} textButton={"Segment"} />
                </div>}
                <div>
                    <ButtonQuery onClick={() => { setFilterDialogOpen(true) }} textButton={"Filter"} />
                </div>

                {/* <div className="flex justify-end items-center gap-4 ml-auto">
                    <Button
                        className={`font-nunito font-bold flex items-center gap-2 py-2.5 border-none px-4 border ${' text-green-700 bg-green-100'} hover:text-green-700 hover:bg-green-200 text-[16px] h-12 rounded-lg font-semibold`}
                        onClick={() => { setIsOpenSaveDataset(true) }}
                    >
                        <p>Save Dataset</p>
                    </Button>
                </div> */}

            </div>
        </>
    );
}

export default QueryColumn;