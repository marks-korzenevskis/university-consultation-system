import { createContext, useCallback, useContext, useState } from "react";
import Toast from "../components/Toast.jsx";

const ToastContext = createContext(null);

// Lets any component call showToast(type, title, text); type is "success" or "error"
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, title, text) => {
    setToast({ id: Date.now(), type, title, text });
  }, []);

  const close = useCallback(() => setToast(null), []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* a new id restarts the timer and the animation */}
      {toast && <Toast key={toast.id} {...toast} onClose={close} />}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
