import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface SelectorOption {
    value: string;
    label: string;
}

interface SelectorProps {
    options?: SelectorOption[];
    onChange: (value: string) => void;
    valueChoosen?: string;
    className?: string;
    disabled?: boolean;
}

export const Selector = ({ 
    options, 
    onChange, 
    valueChoosen = "",
    className = "",
    disabled = false
}: SelectorProps) => {
    return (
        <Select 
            onValueChange={onChange}
            disabled={disabled}
            value={valueChoosen}
        >
            <SelectTrigger className={`font-nunito bg-white text-slate-900 border-slate-300 placeholder:text-slate-400 shadow-none focus-visible:ring-0 focus:shadow-none focus:border-green-500 focus:ring-0 focus:ring-offset-0 ${className}`}>
                <SelectValue placeholder={valueChoosen || "Select an option"} />
            </SelectTrigger>
            <SelectContent className="font-nunito">
                {options?.map((col) => (
                    <SelectItem className="font-nunito text-slate-900 focus:bg-green-200" value={col.value} key={col.value}>{col.label}</SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}