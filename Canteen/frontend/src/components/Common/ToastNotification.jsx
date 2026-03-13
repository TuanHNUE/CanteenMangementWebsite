import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Toast, ToastBody } from 'reactstrap';
import PropTypes from 'prop-types';
import './ToastNotification.scss';

const ToastContext = createContext(null);

const ToastNotification = ({ message, type = 'success', isOpen, onClose, duration = 3000 }) => {
    useEffect(() => {
        if (isOpen && duration > 0) {
            const timer = setTimeout(onClose, duration);
            return () => clearTimeout(timer);
        }
    }, [isOpen, duration, onClose]);

    const getIcon = () => {
        switch (type) {
            case 'success': return 'ri-checkbox-circle-line';
            case 'error': return 'ri-error-warning-line';
            case 'warning': return 'ri-alert-line';
            case 'info': return 'ri-information-line';
            default: return 'ri-information-line';
        }
    };

    return (
        <div className={`toast-notification-wrapper ${isOpen ? 'show' : ''}`}>
            <Toast isOpen={isOpen} className={`toast-notification toast-${type}`}>
                <ToastBody>
                    <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-2">
                            <i className={`${getIcon()} toast-icon`}></i>
                            <span className="toast-message">{message}</span>
                        </div>
                        <button className="toast-close" onClick={onClose}>
                            <i className="ri-close-line"></i>
                        </button>
                    </div>
                </ToastBody>
            </Toast>
        </div>
    );
};

ToastNotification.propTypes = {
    message: PropTypes.string.isRequired,
    type: PropTypes.oneOf(['success', 'error', 'warning', 'info']),
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    duration: PropTypes.number
};


export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    const addToast = useCallback((message, type = 'success', duration = 3000) => {
        const id = Date.now() + Math.random();
        const newToast = { id, message, type, duration };

        console.log('🔔 Adding toast:', { message, type, duration });
        setToasts(prev => {
            console.log('📝 Current toasts:', prev);
            console.log('📝 New toasts:', [...prev, newToast]);
            return [...prev, newToast];
        });

        return id;
    }, []);

    const toast = {
        success: (message, duration) => addToast(message, 'success', duration),
        error: (message, duration) => addToast(message, 'error', duration),
        info: (message, duration) => addToast(message, 'info', duration),
        warning: (message, duration) => addToast(message, 'warning', duration),
    };

    return (
        <ToastContext.Provider value={{ toasts, toast, removeToast }}>
            {children}
            <div className="toast-container">
                {console.log('🎨 Rendering toasts:', toasts)}
                {toasts.map((toastItem) => (
                    <ToastNotification
                        key={toastItem.id}
                        message={toastItem.message}
                        type={toastItem.type}
                        isOpen={true}
                        onClose={() => removeToast(toastItem.id)}
                        duration={toastItem.duration}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
};

ToastProvider.propTypes = {
    children: PropTypes.node.isRequired
};


export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

export default ToastNotification;
