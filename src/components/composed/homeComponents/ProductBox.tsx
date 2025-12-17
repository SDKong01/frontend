import Image from "next/image";

const sennaLogo = 'icons/logos/sennaLogo.svg';
const kimballLogo = 'icons/logos/kimballLogo.svg';
const monzaLogo = 'icons/logos/monzaLogo.svg';
const miradorLogo = 'icons/logos/mirador-logo.svg';

type ProductName = "SENNA" | "KIMBALL" | "MONZA" | "mirador";

interface ProductBoxProps {
    productName: ProductName;
    description: string;
    onClick: () => void;
    isActive: boolean;
}

const mapBackgroundColor = (name: string) => {
    switch (name) {
        case "SENNA":
            return "linear-gradient(102.2deg, #0F172A 0.37%, #334F90 100%)";
        case "KIMBALL":
            return "linear-gradient(276.61deg, #60A5FA 0%, #1D4ED8 99.83%)";
        case "MONZA":
            return "linear-gradient(276.61deg, #4ADE80 0%, #15803D 99.83%)";
        case "mirador":
            return "linear-gradient(276.61deg, #7A4D89 0%, #320E3F 99.83%)";
        default:
            return "linear-gradient(276.61deg, #4ADE80 0%, #15803D 99.83%)";
    }
};

const mapButtonStyles = (name: string) => {
    switch (name) {
        case "SENNA":
            return "bg-white text-blue-700 hover:bg-gray-100";
        case "KIMBALL":
            return "bg-white text-blue-700 hover:bg-gray-100";
        case "MONZA":
            return "bg-white text-green-700 hover:bg-gray-100";
        case "mirador":
            return "bg-white text-purple-700 hover:bg-gray-100";
        default:
            return "bg-white text-blue-700 hover:bg-gray-100";
    }
}

const mapIcons = (name: string) => {
    switch (name) {
        case "SENNA":
            return sennaLogo;
        case "KIMBALL":
            return kimballLogo;
        case "MONZA":
            return monzaLogo;
        case "mirador":
            return miradorLogo;
        default:
            return sennaLogo;
    }
};

export const TinyProductBox: React.FC<ProductBoxProps> = ({
    productName,
    description,
    onClick,
    isActive,
}) => {
    return (
        <div
            style={{
                background: isActive ? mapBackgroundColor(productName) : "linear-gradient(102.2deg, #9CA3AF 0.37%, #6B7280 100%)",
            }}
            className={`p-10 rounded-md flex flex-col items-center justify-between h-full ${isActive ? 'cursor-pointer' : 'cursor-not-allowed'} relative group`}
            onClick={isActive ? onClick : undefined}
        >
            <div className="flex flex-col flex-1 w-full items-center justify-between">
                <Image
                    src={mapIcons(productName)}
                    alt={`${productName} logo`}
                    width={173}
                    height={47}
                    style={{ height: "auto", width: "173px", opacity: isActive ? 1 : 0.5 }}
                />
                <p className={`text-white text-justify mt-6 flex-1 ${!isActive && 'opacity-50'}`}>{description}</p>
                {/* <button
                    className={`${mapButtonStyles(productName)} p-2 rounded-md w-full`}
                    onClick={onClick}
                >
                    Use {String(productName).charAt(0).toUpperCase() + String(productName).slice(1)}
                </button> */}
            </div>
            {!isActive && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm">
                        Producto no activo
                    </div>
                </div>
            )}
        </div>
    );
};

export const BigProductBox: React.FC<ProductBoxProps> = ({
    productName,
    description,
    onClick,
}) => {
    return (
        <div
            style={{
                background: mapBackgroundColor(productName),
            }}
            className="p-10 rounded-md flex flex-col items-center justify-between h-full"
            onClick={onClick}
        >
            <div>
                <Image
                    src={mapIcons(productName)}
                    alt={`${productName} logo`}
                    width={173}
                    height={47}
                    style={{ height: "auto", width: "173px" }}
                />
            </div>

            <div className="flex justify-between">
                <div className="w-3/4 mr-4">
                    <p className="text-white">{description}</p>
                </div>
                <div className="w-1/4 flex items-center">
                    <button
                        className={`${mapButtonStyles(productName)} p-2 rounded-md w-full`}
                        onClick={onClick}
                    >
                        Use {String(productName).charAt(0).toUpperCase() + String(productName).slice(1)}
                    </button>
                </div>

            </div>


        </div>
    );
};