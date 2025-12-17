"use client";
import React from "react";
import { DatabaseIcon } from "lucide-react";
import { ViewIcon } from "lucide-react";
import { FileIcon } from "lucide-react";
import { UploadCloudIcon } from "lucide-react";

interface HeaderStepperProps {
  activeStep: number;
}

const stepperData = [
  {
    name: "Acquire",
    icon: <DatabaseIcon />,
  },
  {
    name: "Discover",
    icon: <ViewIcon />,
  },
  {
    name: "Model",
    icon: <FileIcon />,
  },
  {
    name: "Deploy",
    icon: <UploadCloudIcon />,
  },
];

const HeaderStepper: React.FC<HeaderStepperProps> = ({ activeStep }) => {
  return (
    <div className="w-full">
      <div className="flex justify-start lg:justify-start sm:justify-center mt-0 xl:mt-0 sm:mt-5">
        {stepperData.map((item, index) => {
          const isCompleted = index < activeStep;
          const isActive = index === activeStep;

          return (
            <div
              key={item.name}
              className="flex items-end mr-10 last:mr-0"
            >
              {/* Step Icon */}
              <div
                className={`
                  rounded-full overflow-hidden p-2 mr-4
                  ${isCompleted 
                    ? "bg-green-600 text-white" 
                    : isActive 
                    ? "bg-orange-400 text-orange-800" 
                    : "bg-white text-slate-400"
                  }
                `}
              >
                {item.icon}
              </div>

              {/* Step Content */}
              <div className="flex flex-col">                
                <p
                  className={`text-left text-lg leading-7 ${
                    isActive
                      ? "text-slate-900 font-semibold"
                      : "text-slate-400 font-normal"
                  }`}
                >
                  {item.name}
                </p>

                <span
                  className={`
                    uppercase text-left block font-semibold text-xs py-1.5 px-2 
                    border rounded w-fit leading-3 mt-1.5
                    ${isCompleted
                      ? "text-green-600 bg-green-50 border-green-200"
                      : isActive
                      ? "text-orange-800 bg-orange-50 border-orange-200"
                      : "text-slate-400 bg-white border-slate-400"
                    }
                  `}
                >
                  {isCompleted
                    ? "Completed"
                    : isActive
                    ? "In progress"
                    : "Waiting"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HeaderStepper;