interface FeatureBoxProps {
    title: string
    description: string;
    iconChild: React.ReactNode;
    onClick: () => void;
    isActive: boolean;
}

export const SmallFeatureBox: React.FC<FeatureBoxProps> = ({
    title,
    description,
    iconChild,
    onClick,
    isActive
}) => {
    return (
        <div
            className={`bg-gray-50 border-2 border-slate-200 p-10 rounded-md flex flex-col justify-between h-full transition-all duration-200 ${
                isActive
                    ? 'cursor-pointer hover:shadow-lg hover:border-slate-300 hover:-translate-y-1'
                    : ''
            }`}
            onClick={onClick}
        >
            <div className="flex flex-row flex-1 w-full justify-between">
                <div className={`text-lg font-bold w-4/5 ${isActive ? '' : 'text-gray-400'}`}>{title}</div>
                <div className={`w-1/5 ${isActive ? '' : 'text-gray-400'}`}>{iconChild}</div>
            </div>
            <p className={`text-justify mt-6 flex-1 ${isActive ? 'text-black' : 'text-gray-400'}`}>{description}</p>
        </div>
    );
};

export const BigFeatureBox: React.FC<FeatureBoxProps> = ({
    title,
    description,
    iconChild,
    onClick,
    isActive
}) => {
    return (
        <div
            className={`bg-gray-50 border-2 border-slate-200 p-10 rounded-md flex flex-col h-full transition-all duration-200 ${
                isActive
                    ? 'cursor-pointer hover:shadow-lg hover:border-slate-300 hover:-translate-y-1'
                    : ''
            }`}
            onClick={onClick}
        >
            <div className="flex font-semibold justify-start align-middle text-2xl">
                <div className={`${isActive ? '' : 'text-gray-400'}`}>{title}</div>

            </div>
            <div className="flex flex-row flex-1 mt-10 w-full justify-between">
                <div className={`w-4/5 ${isActive ? '' : 'text-gray-400'}`}>{description}</div>
                <div className={`flex justify-end w-1/5 ${isActive ? '' : 'text-gray-400'}`}>{iconChild}</div>
            </div>
        </div>
    );
};