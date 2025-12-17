import React from "react";

interface UtilityBoxProps {
  title: string;
  description: string;
  buttonText: string;
  onButtonClick: () => void;
  icon: React.ReactNode;
  bgColor?: string;
  color?: string;
  btnBgColor?: string;
}

const UtilityBox: React.FC<UtilityBoxProps> = ({
  title,
  description,
  buttonText,
  onButtonClick,
  icon,
  bgColor = "bg-violet-50",
  color = "text-violet-700",
  btnBgColor = "bg-violet-100",
}) => {
  return (
    <div className={`border border-slate-300 p-6 rounded-lg ${bgColor}`}>
      <h3 className={`text-2xl ${color} font-semibold pb-4`}>{title}</h3>
      <p className="text-slate-900 text-xs min-h-14">{description}</p>
      <div className="flex items-center justify-between min-h-14">
        <button
          className={`px-4 py-2 rounded-lg ${btnBgColor} ${color} font-bold text-sm hover:opacity-70 transition-opacity`}
          onClick={onButtonClick}
        >
          {buttonText}
        </button>
        <div className="mr-3 text-3xl">{icon}</div>
      </div>
    </div>
  );
};

export default UtilityBox;
