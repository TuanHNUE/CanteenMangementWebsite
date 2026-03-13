import React, { useState, useEffect } from 'react';
import { Toast, ToastBody } from 'reactstrap';
import PropTypes from 'prop-types';
import './ToastNotification.scss';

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

export default ToastNotification;
