import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogClose, DialogFooter } from "@/components/ui/dialog"

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
    return (
    <Dialog open={isOpen} onOpenChange={onClose} >
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
       <DialogDescription>
        {children}
       </DialogDescription>
       <DialogFooter>
             <DialogClose className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background px-4 py-2 hover:bg-accent hover:text-accent-foreground">Close</DialogClose>
       </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};