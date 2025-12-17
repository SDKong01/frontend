"use client";
import type React from "react";
import { ReactElement, ReactNode, useState } from "react";
import Image from "next/image";
const Attribute = "/icons/attribute.svg";
const Chart = "/icons/chart.svg";
const Calendar = "/icons/calendar.svg";
const MenuIcon = "/icons/menu.svg";

export interface DataItem {
  id: string;
  label: string;
  category: string;
  deepness: number;
}

export interface IBoxConfig {
  category: string;
  title: string;
  icon?: ReactNode;
  description: string;
  bgColor?: string;
  borderColor?: string;
  iconColor?: string;
}

interface DataCategorizationProps {
  items: DataItem[];
  onItemsChange?: (items: DataItem[]) => void;
  lastUpdated?: string;
  configs: IBoxConfig[];
}

const colorOptions = [
  {
    bgColor: "bg-gradient-to-b from-violet-50 via-violet-50 to-white",
    borderColor: "border-violet-200",
    iconColor: "text-violet-600",
  },
  {
    bgColor: "bg-gradient-to-b from-orange-50 via-orange-50 to-white",
    borderColor: "border-orange-200",
    iconColor: "text-orange-600",
  },
  {
    bgColor: "bg-gradient-to-b from-emerald-50 via-emerald-50 to-white",
    borderColor: "border-emerald-200",
    iconColor: "text-emerald-600",
  },
  {
    bgColor: "bg-gradient-to-b from-blue-50 via-blue-50 to-white",
    borderColor: "border-blue-200",
    iconColor: "text-blue-600",
  },
  {
    bgColor: "bg-gradient-to-b from-gray-50 via-gray-50 to-white",
    borderColor: "border-gray-200",
    iconColor: "text-gray-600",
  },
];

const boxConfigs: Record<string, IBoxConfig> = {
  attributes: {
    category: "attributes",
    title: "Dimensional Attributes",
    icon: <Image src={Attribute} alt="Attribute Icon" width={24} height={24} />,
    description:
      "Categorical fields or identifiers such as names, IDs, or classifications that describe entities in your dataset.",
    bgColor: "bg-gradient-to-b from-violet-50 via-violet-50 to-white",
    iconColor: "text-violet-600",
  },
  dates: {
    category: "dates",
    title: "Dates",
    icon: <Image src={Calendar} alt="Calendar Icon" width={24} height={24} />,
    description:
      "Time-based fields used for tracking creation, modification, or expiration events in your data.",
    bgColor: "bg-gradient-to-b from-orange-50 via-orange-50 to-white",
    borderColor: "border-orange-200",
    iconColor: "text-orange-600",
  },
  values: {
    category: "values",
    title: "Facts",
    icon: <Image src={Chart} alt="Chart Icon" width={24} height={24} />,
    description:
      "Numeric or measurable data points like quantities, prices, percentages, or boolean indicators.",
    bgColor: "bg-gradient-to-b from-emerald-50 via-emerald-50 to-white",
    borderColor: "border-emerald-200",
    iconColor: "text-emerald-600",
  },
};

export default function DataCategorization({
  items: initialItems,
  onItemsChange,
  lastUpdated = new Date().toLocaleDateString(),
  configs = Object.values(boxConfigs),
}: DataCategorizationProps) {
  const [items, setItems] = useState<DataItem[]>(initialItems);
  const [draggedItem, setDraggedItem] = useState<DataItem | null>(null);
  const [dragOverCategory, setDragOverCategory] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, item: DataItem) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, category: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverCategory(category);
  };

  const handleDragLeave = () => {
    setDragOverCategory(null);
  };

  const handleDrop = (
    e: React.DragEvent,
    targetCategory: string
  ) => {
    e.preventDefault();
    setDragOverCategory(null);

    if (!draggedItem || draggedItem.category === targetCategory) {
      setDraggedItem(null);
      return;
    }

    const updatedItems = items.map((item) =>
      item.id === draggedItem.id ? { ...item, category: targetCategory as DataItem["category"] } : item
    );

    setItems(updatedItems);
    onItemsChange?.(updatedItems);
    setDraggedItem(null);
  };

  const getItemsByCategory = (category: string) => {
    return items.filter((item) => item.category === category);
  };

  const renderBox = (config: IBoxConfig) => {
    const categoryItems = getItemsByCategory(config.category);
    const isDragOver = dragOverCategory === config.category;

    const colorRandomIndex = Math.floor(Math.random() * colorOptions.length);
    const { bgColor, iconColor, borderColor } = colorOptions[colorRandomIndex];

    return (
      <div>
        <div
          className={`
            bg-white rounded-lg min-h-80 flex-1
            ${isDragOver ? "bg-blue-50" : ""}
            transition-colors duration-200
          `}
          onDragOver={(e) => handleDragOver(e, config.category)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, config.category)}
        >
          {/* Header */}
          <div className={`flex items-center gap-6 py-4 px-6 ${bgColor}`}>
            <h3 className="font-bold text-xl text-slate-900">
              {config.title}
            </h3>
          </div>

          <div className="p-3 flex flex-col justify-between min-h-full">
            {/* Items */}
            <div className="space-y-2">
              {[...categoryItems]
                .sort((a, b) => a.deepness - b.deepness)
                .map((item) => (
                  <div key={item.id} className="flex gap-2 bg-white text-black text-base cursor-move hover:shadow-sm hover:border-gray-300 transition-all duration-150 select-none active:scale-95">
                    {Array.from({ length: item.deepness }).map((_, idx) => (
                      <div key={idx} className="w-5" />
                    ))}
                    <div
                      draggable
                      onDragStart={(e) => handleDragStart(e, item)}
                      className="flex gap-2 bg-white border border-slate-300 rounded px-4 py-2 text-black text-base cursor-move hover:shadow-sm hover:border-gray-300 transition-all duration-150 select-none active:scale-95 w-full"
                    >
                      <Image src={MenuIcon} alt="Menu Icon" width={20} height={20} />
                      {item.label}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const [selectedConfig, setSelectedConfig] = useState<IBoxConfig | null>(null);


  return (
    <div className="w-full mx-auto mt-14">
      <div className="grid grid-cols-5 gap-4 mb-6">
        <div className="col-span-2">
          <div className="p-5  bg-gray-50 border border-gray-200 rounded-lg py-5 px-5 h-min">
            {configs && configs.length > 0 && configs
              .filter(config => config.category !== "Sales")
              .map((config, index) => (
                <div
                  key={index}
                  className={`hover:bg-gray-200 border-gray-200 rounded-lg ${config === selectedConfig ? "bg-gray-200" : "bg-gray-100"} text-gray-800 mt-2 p-3`}
                  onClick={() => setSelectedConfig(config)}
                >
                  <div className="font-bold text-xl">{config.category}</div>
                </div>
              ))
            }
          </div>
        </div>
        <div className="col-span-3">
          <div className="">
            {selectedConfig ? renderBox(selectedConfig) : null}
          </div>
        </div>

      </div>
      {/* <div className="flex gap-6 flex-col">
        <div className="grid grid-cols-3 gap-4">
          {configs.map((config) => (
            <div key={config.category} className="col-span-1">
              {renderBox(config)}
            </div>
          ))}
        </div>
      </div> */}
    </div >
  );
}
