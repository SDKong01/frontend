import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

interface Props {
  open: boolean;
  initialValues?: { num1: number; num2: number };
  onSave: (values: { num1: number; num2: number }) => void;
  onClose: () => void;
}

export const AddNumbersDialog = ({ open, initialValues, onSave, onClose }: Props) => {
  const [num1, setNum1] = useState(initialValues?.num1 ?? 0);
  const [num2, setNum2] = useState(initialValues?.num2 ?? 0);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-80 shadow-lg">
        <h2 className="text-lg font-semibold mb-4">Add Two Numbers</h2>
        <div className="flex flex-col gap-3 mb-4">
          <Input
            type="number"
            value={num1}
            onChange={(e) => setNum1(Number(e.target.value))}
            className="border rounded-md p-2"
            placeholder="First number"
          />
          <Input
            type="number"
            value={num2}
            onChange={(e) => setNum2(Number(e.target.value))}
            className="border rounded-md p-2"
            placeholder="Second number"
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            className="bg-gray-50 text-gray-700 border-gray-400 hover:bg-gray-700 hover:text-white flex items-center space-x-2"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            variant="outline"
            className="bg-blue-50 text-blue-700 border-blue-400 hover:bg-blue-700 hover:text-white flex items-center space-x-2"
            onClick={() => {
              onSave({ num1, num2 });
              onClose();
            }}
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
};
