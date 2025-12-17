import React, { useState, useEffect } from 'react';
import { X, Maximize2 } from 'lucide-react';

interface CellSizeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (width?: number, height?: number) => void;
  currentWidth?: number;
  currentHeight?: number;
  cellType: 'row' | 'column' | 'cell';  // Determines what sizing options to show
  cellLabel?: string;  // Display name for the cell/row/column
}

const CellSizeDialog: React.FC<CellSizeDialogProps> = ({
  isOpen,
  onClose,
  onApply,
  currentWidth,
  currentHeight,
  cellType,
  cellLabel = 'Cell'
}) => {
  const [width, setWidth] = useState<number | undefined>(currentWidth);
  const [height, setHeight] = useState<number | undefined>(currentHeight);
  const [useAutoWidth, setUseAutoWidth] = useState(!currentWidth);
  const [useAutoHeight, setUseAutoHeight] = useState(!currentHeight);

  useEffect(() => {
    if (isOpen) {
      setWidth(currentWidth);
      setHeight(currentHeight);
      setUseAutoWidth(!currentWidth);
      setUseAutoHeight(!currentHeight);
    }
  }, [isOpen, currentWidth, currentHeight]);

  if (!isOpen) return null;

  const handleApply = () => {
    const finalWidth = useAutoWidth ? undefined : width;
    const finalHeight = useAutoHeight ? undefined : height;
    onApply(finalWidth, finalHeight);
    onClose();
  };

  // Determine what options to show based on cell type
  const showWidthControl = cellType === 'column' || cellType === 'cell';
  const showHeightControl = cellType === 'row' || cellType === 'cell';

  const getTitle = () => {
    if (cellType === 'row') return `Row Height - ${cellLabel}`;
    if (cellType === 'column') return `Column Width - ${cellLabel}`;
    return `Cell Size - ${cellLabel}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in duration-200">
      <div className="bg-white rounded-lg shadow-2xl w-[500px] max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2">
            <Maximize2 className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">{getTitle()}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {showWidthControl && (
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">
                Column Width:
              </label>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="auto-width"
                  checked={useAutoWidth}
                  onChange={(e) => {
                    setUseAutoWidth(e.target.checked);
                    if (e.target.checked) {
                      setWidth(undefined);
                    } else if (!width) {
                      setWidth(150); // Default width
                    }
                  }}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="auto-width" className="text-sm text-gray-700">
                  Auto Width
                </label>
              </div>

              {!useAutoWidth && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="50"
                    max="1000"
                    value={width || 150}
                    onChange={(e) => setWidth(Math.max(50, Math.min(1000, parseInt(e.target.value) || 150)))}
                    className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">pixels</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setWidth((width || 150) + 10)}
                      className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded transition-colors"
                    >
                      +
                    </button>
                    <button
                      onClick={() => setWidth(Math.max(50, (width || 150) - 10))}
                      className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded transition-colors"
                    >
                      −
                    </button>
                  </div>
                </div>
              )}

              {!useAutoWidth && (
                <div className="text-xs text-gray-500">
                  Recommended: 50-500 pixels for optimal display
                </div>
              )}
            </div>
          )}

          {showHeightControl && (
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">
                Row Height:
              </label>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="auto-height"
                  checked={useAutoHeight}
                  onChange={(e) => {
                    setUseAutoHeight(e.target.checked);
                    if (e.target.checked) {
                      setHeight(undefined);
                    } else if (!height) {
                      setHeight(40); // Default height
                    }
                  }}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="auto-height" className="text-sm text-gray-700">
                  Auto Height
                </label>
              </div>

              {!useAutoHeight && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="20"
                    max="500"
                    value={height || 40}
                    onChange={(e) => setHeight(Math.max(20, Math.min(500, parseInt(e.target.value) || 40)))}
                    className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">pixels</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setHeight((height || 40) + 5)}
                      className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded transition-colors"
                    >
                      +
                    </button>
                    <button
                      onClick={() => setHeight(Math.max(20, (height || 40) - 5))}
                      className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded transition-colors"
                    >
                      −
                    </button>
                  </div>
                </div>
              )}

              {!useAutoHeight && (
                <div className="text-xs text-gray-500">
                  Recommended: 20-100 pixels for optimal display
                </div>
              )}
            </div>
          )}

          {/* Preview Section */}
          <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Preview:
            </label>
            <div className="flex justify-center items-center min-h-[100px]">
              <div
                className="border-2 border-blue-500 bg-white flex items-center justify-center text-sm text-gray-600"
                style={{
                  width: showWidthControl ? (useAutoWidth ? 'auto' : `${width || 150}px`) : '200px',
                  height: showHeightControl ? (useAutoHeight ? 'auto' : `${height || 40}px`) : '60px',
                  minWidth: '80px',
                  minHeight: '30px',
                  padding: '8px'
                }}
              >
                Sample Cell
              </div>
            </div>
          </div>

          {/* Info message */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-800">
              {cellType === 'row' && <strong>Note:</strong>}
              {cellType === 'column' && <strong>Note:</strong>}
              {cellType === 'cell' && <strong>Note:</strong>}
              {cellType === 'row' && ' This will set the height for the entire row.'}
              {cellType === 'column' && ' This will set the width for the entire column.'}
              {cellType === 'cell' && ' This will set both width and height for this specific cell position.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-6 py-2 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};

export default CellSizeDialog;

