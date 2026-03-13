import React, { createContext, useContext, useState, useCallback } from 'react';
import { Toast, ToastBody, ToastHeader, ToastContainer } from 'reactstrap';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', title = 'Thông báo') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type, title }]);

        setTimeout(() => {
            removeToast(id);
        }, 5000);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
                {toasts.map(toast => (
                    <Toast key={toast.id} isOpen={true}>
                        <ToastHeader
                            icon={toast.type === 'error' ? 'danger' : toast.type === 'success' ? 'success' : 'primary'}
                            toggle={() => removeToast(toast.id)}
                        >
                            {toast.title}
                        </ToastHeader>
                        <ToastBody>
                            {toast.message}
                        </ToastBody>
                    </Toast>
                ))}
            </ToastContainer>
        </ToastContext.Provider>
    );
};
