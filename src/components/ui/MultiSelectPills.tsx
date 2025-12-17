"use client";
import { useState, useRef, useEffect } from "react";
import { X, ChevronDown } from "lucide-react";

export interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectPillsProps {
  options: MultiSelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  className?: string;
  disabled?: boolean;
}

export const MultiSelectPills: React.FC<MultiSelectPillsProps> = ({
  options,
  selected,
  onChange,
  className = "",
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleRemove = (value: string) => {
    onChange(selected.filter((s) => s !== value));
  };

  const handleToggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((s) => s !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const selectedOptions = options.filter((opt) => selected.includes(opt.value));
  const availableOptions = options.filter((opt) => !selected.includes(opt.value));

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Main container - white input field with border */}
      <div className="flex items-center gap-2 min-h-[42px] w-full px-3 py-2 bg-white border border-gray-300 rounded-md">
        {/* Selected pills container */}
        <div className="flex items-center gap-2 flex-wrap flex-1">
          {selectedOptions.map((option) => (
            <div
              key={option.value}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 border border-gray-300 rounded-md"
            >
              <span className="text-sm text-gray-800 font-normal">{option.label}</span>
              <button
                onClick={() => handleRemove(option.value)}
                disabled={disabled}
                className="flex items-center justify-center w-4 h-4 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                type="button"
              >
                <X className="w-3 h-3 text-gray-600" />
              </button>
            </div>
          ))}
        </div>
        
        {/* Dropdown chevron */}
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className="flex items-center justify-center flex-shrink-0 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown menu */}
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
            {availableOptions.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500">
                No more options available
              </div>
            ) : (
              availableOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    handleToggle(option.value);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-gray-900 transition-colors"
                >
                  {option.label}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

