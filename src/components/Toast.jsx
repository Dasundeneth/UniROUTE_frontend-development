import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from 'lucide-react';
import { useCallback, useEffect, useState } from "react";

const Toast = ({ toast, onRemove }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const handleClose = useCallback(() => {
    setIsLeaving(true);
    setTimeout(() => {
      onRemove(toast.id);
    }, 300);
  }, [toast.id, onRemove]);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (toast.duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, toast.duration);
      return () => clearTimeout(timer);
    }
  }, [toast.duration, handleClose]);

  const typeConfig = {
    success: {
      bg: "bg-emerald-50/90 border-emerald-200/60",
      text: "text-emerald-800",
      icon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
      progress: "from-emerald-400 to-green-500",
    },
    error: {
      bg: "bg-red-50/90 border-red-200/60",
      text: "text-red-800",
      icon: <AlertCircle className="w-5 h-5 text-red-500" />,
      progress: "from-red-400 to-rose-500",
    },
    warning: {
      bg: "bg-amber-50/90 border-amber-200/60",
      text: "text-amber-800",
      icon: <AlertTriangle className="w-5 h-5 text-amber-500" />,
      progress: "from-amber-400 to-orange-500",
    },
    info: {
      bg: "bg-blue-50/90 border-blue-200/60",
      text: "text-blue-800",
      icon: <Info className="w-5 h-5 text-blue-500" />,
      progress: "from-blue-400 to-indigo-500",
    },
  };

  const config = typeConfig[toast.type] || typeConfig.info;

  return (
    <div
      className={`p-4 rounded-xl border backdrop-blur-xl shadow-xl max-w-sm w-full mb-3 transform transition-all duration-300 ease-out ${config.bg} ${
        isLeaving
          ? "translate-x-full opacity-0 scale-95"
          : isVisible
          ? "translate-x-0 opacity-100 scale-100"
          : "translate-x-8 opacity-0 scale-95"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          {config.icon}
        </div>
        <div className="flex-1 min-w-0">
          {toast.title && (
            <h4 className={`text-sm font-semibold ${config.text}`}>
              {toast.title}
            </h4>
          )}
          <p className={`text-sm ${toast.title ? "mt-0.5" : ""} ${config.text} opacity-80`}>
            {toast.message}
          </p>
        </div>
        <button
          onClick={handleClose}
          className="flex-shrink-0 p-1 rounded-lg hover:bg-black/5 transition-colors duration-200"
        >
          <X className="w-4 h-4 opacity-40 hover:opacity-70 transition-opacity" />
        </button>
      </div>

      {toast.duration > 0 && (
        <div className="mt-3 w-full bg-black/5 rounded-full h-1 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${config.progress}`}
            style={{
              width: "100%",
              animation: `toast-progress ${toast.duration}ms linear forwards`,
            }}
          />
        </div>
      )}
    </div>
  );
};

const ToastContainer = ({
  toasts = [],
  removeToast,
  position = "top-right",
  maxToasts = 5,
}) => {
  const getContainerStyles = () => {
    const positions = {
      "top-right": "top-20 right-4",
      "top-left": "top-20 left-4",
      "bottom-right": "bottom-4 right-4",
      "bottom-left": "bottom-4 left-4",
      "top-center": "top-20 left-1/2 -translate-x-1/2",
      "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
    };
    return `fixed z-[100] ${positions[position]}`;
  };

  const visibleToasts = toasts.slice(-maxToasts);

  if (visibleToasts.length === 0) return null;

  return (
    <div className={getContainerStyles()}>
      {visibleToasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  );
};

export { ToastContainer };
export default Toast;
