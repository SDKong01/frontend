import { FC } from "react";
import { Select, SelectTrigger, SelectItem, SelectValue, SelectContent } from "@/components/ui/select";

interface TargetWidgetProps {
    availableTargetCols: string[];
    setChoosenTargetcol: (targetColumn: string) => void;
    selectTitle?: string;
    selectedTargetCol?: string;
    placeholder?: string;
}

const TargetWidget = ({
    availableTargetCols,
    setChoosenTargetcol,
    selectTitle = "Target Column",
    selectedTargetCol,
    placeholder = "Select an option",
}: TargetWidgetProps) => {
    const hasOptions = availableTargetCols.length > 0;
    const defaultSelection = hasOptions ? availableTargetCols[0] : undefined;

    const selectValueProps = selectedTargetCol !== undefined
        ? { value: selectedTargetCol }
        : defaultSelection
            ? { defaultValue: defaultSelection }
            : {};

    return (
        <div>
            <div className="font-bold text-sm text-slate-900 font-nunito">{selectTitle}</div>
            <Select
                onValueChange={setChoosenTargetcol}
                disabled={!hasOptions}
                {...selectValueProps}
            >
                <SelectTrigger
                    className="bg-white font-nunito border-slate-300 placeholder:text-slate-400 focus-visible:ring-0 focus:border-green-500 focus:ring-0 focus:ring-offset-0"
                    disabled={!hasOptions}
                >
                    <SelectValue
                        placeholder={placeholder}
                        className="border-none bg-white font-nunito"
                    />
                </SelectTrigger>
                <SelectContent className="font-nunito">
                    {hasOptions ? (
                        availableTargetCols.map((col) => (
                            <SelectItem className="font-nunito" value={col} key={col}>
                                {col}
                            </SelectItem>
                        ))
                    ) : (
                        <div className="px-3 py-2 text-sm text-slate-500 font-nunito">
                            No target columns available
                        </div>
                    )}
                </SelectContent>
            </Select>
        </div>
    );
};

export default TargetWidget;