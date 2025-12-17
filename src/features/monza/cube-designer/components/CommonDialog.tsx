"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { ReactNode } from "react";

type CommonDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string | ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  loading?: boolean;
  className?: string;
  footer?: ReactNode;
  disabled?: boolean;
  confirmIcon?: ReactNode; 
};

export default function CommonDialog({
  open,
  onOpenChange,
  title,
  description,
  icon,
  children,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  loading = false,
  className,
  footer,
  disabled = false,
  confirmIcon,
}: CommonDialogProps) {
  // Combine both states
  const isButtonDisabled = loading || disabled;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={className}
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        {/* Header */}
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            {icon}
            <span>{title}</span>
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        {/* Body */}
        <div className="py-2 flex-1">{children}</div>

        {/* Footer */}
        {footer ? (
          footer
        ) : (
          <div className="flex justify-end space-x-3 mt-6">
            {/* Cancel Button */}
            {cancelText && onCancel && (
              <Button
                variant="outline"
                onClick={() => {
                  onCancel?.();
                  onOpenChange(false);
                }}
                disabled={isButtonDisabled}
              >
                {cancelText}
              </Button>
            )}
            {/* Confirm Button */}
            {confirmText && onConfirm && (
              <Button
                onClick={onConfirm}
                disabled={isButtonDisabled}
                className="bg-green-600 hover:bg-green-700 text-white flex items-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {confirmIcon}
                    {confirmText}
                  </>
                )}
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
