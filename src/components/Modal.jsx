import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from 'lucide-react';
import { useEffect } from "react";

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEscape = true,
}) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (closeOnEscape && e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose, closeOnEscape]);

  if (!isOpen) return null;

  const getSizeClasses = () => {
    const sizes = {
      sm: "max-w-sm",
      md: "max-w-md",
      lg: "max-w-lg",
      xl: "max-w-xl",
    };
    return sizes[size] || sizes.md;
  };

  const handleBackdropClick = (e) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      onClick={handleBackdropClick}
    >
      <div
        className={`ui-card ui-card--flat w-full ${getSizeClasses()} transform transition-all duration-200 ease-out`}
      >
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between px-6 py-5 border-b border-black/10 gap-4">
            {title && (
              <h2 className="ui-title text-lg font-semibold text-slate-900 flex-1">{title}</h2>
            )}
            {showCloseButton && (
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-black/5 transition-colors duration-200 flex-shrink-0"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            )}
          </div>
        )}

        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
};

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmButtonColor = "blue",
  isLoading = false,
}) => {
  const getConfirmButtonStyles = () => {
    const colors = {
      blue: "ui-btn ui-btn--primary",
      red: "ui-btn ui-btn--primary",
      green: "ui-btn ui-btn--primary",
    };
    return colors[confirmButtonColor] || colors.blue;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      closeOnBackdropClick={!isLoading}
      closeOnEscape={!isLoading}
    >
      <div className="space-y-4">
        <p className="text-slate-600">{message}</p>

        <div className="flex gap-3 pt-4">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="ui-btn ui-btn--soft flex-1"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 ${getConfirmButtonStyles()}`}
          >
            {isLoading ? "Processing..." : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
};

const AlertModal = ({
  isOpen,
  onClose,
  title = "Alert",
  message,
  type = "info",
  buttonText = "OK",
}) => {
  const getIcon = () => {
    const iconProps = { className: "w-8 h-8 mx-auto mb-4" };

    switch (type) {
      case "success":
        return (
          <CheckCircle
            {...iconProps}
            className="w-8 h-8 mx-auto mb-4 text-green-500"
          />
        );
      case "error":
        return (
          <AlertCircle
            {...iconProps}
            className="w-8 h-8 mx-auto mb-4 text-red-500"
          />
        );
      case "warning":
        return (
          <AlertTriangle
            {...iconProps}
            className="w-8 h-8 mx-auto mb-4 text-amber-500"
          />
        );
      case "info":
      default:
        return (
          <Info {...iconProps} className="w-8 h-8 mx-auto mb-4 text-blue-500" />
        );
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="text-center space-y-4">
        {getIcon()}
        <p className="text-slate-600">{message}</p>

        <button
          onClick={onClose}
          className="ui-btn ui-btn--primary w-full"
        >
          {buttonText}
        </button>
      </div>
    </Modal>
  );
};

export default Modal;
