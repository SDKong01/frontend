interface AnalysisTypeCardProps {
    id: string | number;
    isActive: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    title: string;
    description: string;
    selected?: boolean;
}

const AnalysisTypeCard = ({
    id,
    isActive,
    onClick,
    icon,
    title,
    description,
    selected = false,
}: AnalysisTypeCardProps) => {
    return (
        <div
            key={id}
            onClick={onClick}
            className={`group group w-full mx-auto px-6 py-3 rounded-md flex gap-6 place-items-center mb-4 border-2
        ${!isActive ? "opacity-50 cursor-not-allowed bg-gray-100 border-gray-300" : "cursor-pointer bg-white hover:border-green-400"}`
            }
        >
            {isActive ? (
                <div className="relative">
                    <input
                        type="radio"
                        name="analysis-type"
                        value={id.toString()}
                        checked={selected}
                        onChange={() => { }}
                        className="sr-only"
                    />
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selected
                            ? 'border-green-400 bg-green-400'
                            : 'border-gray-300 bg-white'
                        }`}>
                        {selected && (
                            <div className="w-2 h-2 rounded-full bg-white"></div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center bg-gray-300">
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                </div>
            )}
            <div className="w-5">
                {icon}
            </div>
            <div className="flex flex-col">
                <h6 className="font-nunito text-slate-600 text-xl font-bold">
                    {title}
                </h6>
                <p className="font-nunito text-xs font-normal text-slate-400">
                    {description}
                </p>
            </div>
        </div>
    );
};

export default AnalysisTypeCard;
