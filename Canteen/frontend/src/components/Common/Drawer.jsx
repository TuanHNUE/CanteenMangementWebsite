import React, { useEffect, useRef } from 'react';
import './Drawer.css';

const Drawer = ({ isOpen, onClose, title, children, footer, width = '500px' }) => {
    const drawerRef = useRef(null);

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }

        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="drawer-overlay" onClick={handleOverlayClick}>
            <div
                ref={drawerRef}
                className="drawer"
                style={{ width }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="drawer__header">
                    <h3 className="drawer__title">{title}</h3>
                    <button
                        className="drawer__close"
                        onClick={onClose}
                        aria-label="Close drawer"
                    >
                        <i className="ri-close-line"></i>
                    </button>
                </div>

                <div className="drawer__body">
                    {children}
                </div>

                {footer && (
                    <div className="drawer__footer">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Drawer;
