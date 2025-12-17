import React, { useEffect, useRef } from 'react';
import { Hash, X, Maximize2 } from 'lucide-react';

interface CellContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onFormatCell: () => void;
  onCellSize?: () => void;
  onClearFormat?: () => void;
  hasFormat?: boolean;
}

const CellContextMenu: React.FC<CellContextMenuProps> = ({
  x,
  y,
  onClose,
  onFormatCell,
  onCellSize,
  onClearFormat,
  hasFormat = false
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  // Adjust position if menu goes off screen
  useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let adjustedX = x;
      let adjustedY = y;

      if (rect.right > viewportWidth) {
        adjustedX = viewportWidth - rect.width - 10;
      }

      if (rect.bottom > viewportHeight) {
        adjustedY = viewportHeight - rect.height - 10;
      }

      menuRef.current.style.left = `${adjustedX}px`;
      menuRef.current.style.top = `${adjustedY}px`;
    }
  }, [x, y]);

  return (
    <div
      ref={menuRef}
      className="fixed z-[100] bg-white rounded-lg shadow-2xl border border-gray-200 py-1 min-w-[200px] animate-in fade-in zoom-in-95 duration-100"
      style={{ left: `${x}px`, top: `${y}px` }}
    >
      <button
        onClick={() => {
          onFormatCell();
          onClose();
        }}
        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-3 transition-colors"
      >
        <Hash className="w-4 h-4" />
        <span>Format Cells...</span>
      </button>
      
      {onCellSize && (
        <button
          onClick={() => {
            onCellSize();
            onClose();
          }}
          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-3 transition-colors"
        >
          <Maximize2 className="w-4 h-4" />
          <span>Cell Size...</span>
        </button>
      )}
      
      {hasFormat && onClearFormat && (
        <>
          <div className="border-t border-gray-200 my-1"></div>
          <button
            onClick={() => {
              onClearFormat();
              onClose();
            }}
            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 flex items-center gap-3 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Clear Format</span>
          </button>
        </>
      )}
    </div>
  );
};

export default CellContextMenu;

