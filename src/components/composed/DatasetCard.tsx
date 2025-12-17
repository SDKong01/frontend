import { Card } from "../ui/card";
import { DatabaseIcon } from "lucide-react";
import { PencilIcon } from "lucide-react";
import { Trash2Icon } from "lucide-react";
import { SquareXIcon } from "lucide-react";


interface DatasetCardProps {
    name: string;
    description?: string;
    owner?: string;
    tags?: string[];
    isSelected?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    onSelect?: () => void;
    children?: React.ReactNode;
}

export const DatasetCard = ({ name, description, owner, tags, isSelected = false, onEdit, onDelete, onSelect, children }: DatasetCardProps) => {
    return (
        <div className="bg-white border-[1px] border-slate-200 rounded-md px-6 py-4 font-nunito mb-4 hover:border-green-400 group-hover:text-green-500 w-full">
            <div className="flex">                
                <Card className={`cursor-pointer font-nunito !shadow-xs !flex !flex-row w-full  !p-0 ${children ? 'border-0 rounded-none' : 'border-white'}`} onClick={onSelect}>
                    <div className="relative flex flex-dir-col justify-center items-center">
                        <input
                            type="radio"
                            name="dataset-selection"
                            value={name}
                            checked={isSelected}
                            onChange={() => { }}
                            className="sr-only"
                        />
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${isSelected
                                ? 'border-green-400 bg-green-400'
                                : 'border-gray-300 bg-white'
                            }`}>
                            {isSelected && (
                                <div className="w-2 h-2 rounded-full bg-white"></div>
                            )}
                        </div>
                    </div>
                    <div className="flex xl:w-[30%] md:w-full">
                        <div className="flex max-w-80 ml-4 gap-6">
                            <div className="flex flex-dir-col justify-center items-center">
                                <DatabaseIcon className={` group-hover:text-green-500 text-green-500`} />
                            </div>
                            <div>
                                <span className="text-slate-400 text-sm">Dataset Name</span>
                                <h6 className="text-slate-600 text-xl font-bold">{name}</h6>
                                <p className="text-slate-400 text-sm">{description}</p>
                            </div>
                        </div>
                    </div>

                    <div className="xl:gap-6 md:gap-0 xl:w-[70%] md:w-full lg:flex-nowrap md:flex-wrap xl:mt-0 flex md:mt-5">
                        <div className="xl:w-1/3 md:w-1/2 lg:w-1/4">
                            <h6 className="text-slate-400 mb-1 text-sm">Owner</h6>
                            <span className="text-slate-600 text-lg">{owner}</span>
                        </div>
                        <div className="xl:w-1/3 md:w-1/2 lg:w-1/4">
                            <h6 className="text-slate-400 mb-1 text-sm">Tags</h6>
                            <ul>
                                {tags && tags.length > 0 && tags.map((tag) => (<li className="mb-3" key={tag}>
                                    <button className="flex items-center gap-2 text-xs py-0.5 px-2 border-[1px] text-slate-600 border-slate-200 bg-slate-50 rounded border-graylight" type="button">{tag}
                                        <SquareXIcon className="text-slate-400" /></button>
                                </li>))}
                            </ul>
                        </div>
                    </div>
                </Card>
                <div className="bg-white">
                    <div className="flex flex-col gap-3 justify-center lg:flex lg:w-auto lg:flex-col lg:gap-3 lg:justify-center md:flex-row md:w-full">
                        <PencilIcon className="text-slate-600 cursor-pointer group-hover:text-green-500" onClick={onEdit} />
                        <Trash2Icon className="text-slate-600 cursor-pointer group-hover:text-green-500" onClick={onDelete} />
                    </div>
                </div>
            </div>
            {children}
        </div>
    );
};