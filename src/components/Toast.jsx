import { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertTriangle, X, Info, XCircle } from 'lucide-react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = (message, type = 'success', duration = 4000) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
    };

    const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id));

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <div className="fixed top-4 right-4 z-[100] space-y-2">
                <AnimatePresence>
                    {toasts.map(toast => (
                        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
}

export const useToast = () => useContext(ToastContext);

const icons = {
    success: <CheckCircle size={18} className="text-green-400" />,
    warning: <AlertTriangle size={18} className="text-yellow-400" />,
    error: <XCircle size={18} className="text-red-400" />,
    info: <Info size={18} className="text-blue-400" />,
};

const bgColors = {
    success: 'border-green-500/30 bg-green-950/80',
    warning: 'border-yellow-500/30 bg-yellow-950/80',
    error: 'border-red-500/30 bg-red-950/80',
    info: 'border-blue-500/30 bg-blue-950/80',
};

function Toast({ toast, onClose }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.95 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-lg shadow-xl min-w-[280px] ${bgColors[toast.type]}`}
        >
            {icons[toast.type]}
            <span className="text-sm text-white flex-1">{toast.message}</span>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                <X size={14} />
            </button>
        </motion.div>
    );
}
