import { SubsetList } from '@/features/senna/SelectDataset/components/SubsetList';
import type { Subset } from '@/types/monza/subsets';
import { XIcon } from 'lucide-react';

interface DatasetPickerDialogProps {
  open: boolean;
  mode: 'table' | 'chart' | 'stats' | 'forcastChart' | 'forcastTable';
  onSelect: (subset: Subset) => void;
  onClose: () => void;
}

export function DatasetPickerDialog({ open, mode, onSelect, onClose }: DatasetPickerDialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-0 w-[860px] max-h-[80vh] shadow-lg flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="text-lg font-semibold">
            {mode === 'table' ? 'Select Dataset' : mode === 'chart' ? 'Insert Chart' : 'Insert Statistics'}
          </div>
          <button
            className="p-1 rounded hover:bg-gray-100"
            onClick={onClose}
            aria-label="Close"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-auto p-4">
          <SubsetList handleDatasetSelect={(subset) => { onSelect(subset); onClose(); }} />
        </div>
      </div>
    </div>
  );
}


