// components/ui/use-toast.tsx

import { useState, useCallback } from 'react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastState {
  open: boolean;
  type: ToastType;
  title: string;
    description?: string
}

const initialToastState: ToastState = {
  open: false,
  type: "success",
  title: "",
    description: "",
};

export function useToast() {
  const [toastState, setToastState] = useState<ToastState>(initialToastState);


   const toast = useCallback((options: {title: string, type?: ToastType, description?: string}) => {
      setToastState({
        open: true,
       title: options.title,
       type: options.type || 'success',
        description: options.description
      });
       setTimeout(() => {
          setToastState(initialToastState);
       }, 3000)
   }, [])


   return {
        toast,
       toastState,
   }
}