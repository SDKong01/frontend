"use client";

import type React from "react";

interface ProductBoxProps {
  id: string;
  title?: string;
  subTitle?: string;
  icon?: React.ReactNode;
  description: string;
  features?: { title: string; logo: React.JSX.Element }[];
  buttonText: string;
  onButtonClick: () => void;
  className?: string;
  footer?: React.JSX.Element;
  children?: React.ReactNode;
  bgImage?: React.JSX.Element;
}

export function ProductBox({
  id,
  title,
  subTitle,
  icon,
  description,
  features = [],
  buttonText,
  onButtonClick,
  className = "",
  children,
  bgImage,
  footer,
}: ProductBoxProps) {
  return (
    <div
      key={id}
      className={`p-8 h-full flex flex-col justify-between relative overflow-hidden rounded-lg bg-gradient-to-r from-green-700 to-green-400 ${className}`}
    >
      <div className="flex justify-between">
        <div className="mb-4 w-fit">
          {title && (
            <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
          )}
          {subTitle && <p className="text-2xl text-white mb-2">{subTitle}</p>}
          {icon && <div>{icon}</div>}
          <p className="text-white text-sm leading-relaxed font-bold mt-4 max-w-md w-full">
            {description}
          </p>
        </div>

        {features.length > 0 && (
          <div className="justify-center flex flex-wrap max-w-xs gap-2 mb-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-green-900 text-sm font-semibold"
              >
                {feature?.logo && <div>{feature?.logo}</div>}
                {feature?.title}
              </div>
            ))}
          </div>
        )}

        {children}
      </div>

      {bgImage && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 opacity-50">
          {bgImage}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={onButtonClick}
          className="bg-white py-2 px-4 rounded-lg hover:bg-white/30 text-green-600 font-bold text-sm transition-colors"
        >
          {buttonText}
        </button>
        {footer && <div>{footer}</div>}
      </div>
    </div>
  );
}
