import { X } from "lucide-react";
import type { ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  closeOnOutsideClick?: boolean;
}

export default function Modal({ open, onClose, closeOnOutsideClick = true, children }: ModalProps) {
  return (
    <div
      className={`fixed z-50 inset-0 flex justify-center items-center transition-all duration-300
      ${open ? "visible bg-black/20 backdrop-blur-sm" : "invisible bg-black/0"}
      `}
      onClick={closeOnOutsideClick ? onClose : () => {}}
      onKeyDown={(e) => {
        if (e.key === "Escape" && closeOnOutsideClick) {
          onClose();
        }
      }}
      role="presentation"
    >
      <div
        className={`glass-card rounded-2xl shadow-2xl p-6 transition-all duration-300 ease-smooth
        ${open ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 translate-y-4"}
        `}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="absolute top-3 right-3 p-1.5 rounded-full text-gray-400 bg-white/80 hover:bg-white hover:text-gray-600 transition-all duration-200 hover:rotate-90"
          onClick={onClose}
        >
          <X size={20} />
        </button>
        {children}
      </div>
    </div>
  );
}
