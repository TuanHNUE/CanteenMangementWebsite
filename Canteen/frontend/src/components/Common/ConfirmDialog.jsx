import React from 'react';
import PropTypes from 'prop-types';
import './ConfirmDialog.scss';

const ConfirmDialog = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Xác nhận',
    message = 'Bạn có chắc chắn muốn thực hiện hành động này?',
    confirmText = 'Xác nhận',
    cancelText = 'Hủy',
    isDestructive = false
}) => {
    if (!isOpen) return null;

    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <div className="confirm-dialog-overlay" onClick={onClose}>
            <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
                <div className="confirm-dialog__header">
                    <h3 className="confirm-dialog__title">
                        {isDestructive && <i className="ri-error-warning-line"></i>}
                        {title}
                    </h3>
                    <button className="confirm-dialog__close" onClick={onClose}>
                        <i className="ri-close-line"></i>
                    </button>
                </div>

                <div className="confirm-dialog__body">
                    <p>{message}</p>
                </div>

                <div className="confirm-dialog__actions">
                    <button
                        className="btn btn--secondary"
                        onClick={onClose}
                    >
                        {cancelText}
                    </button>
                    <button
                        className={`btn ${isDestructive ? 'btn--danger' : 'btn--primary'}`}
                        onClick={handleConfirm}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

ConfirmDialog.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onConfirm: PropTypes.func.isRequired,
    title: PropTypes.string,
    message: PropTypes.string,
    confirmText: PropTypes.string,
    cancelText: PropTypes.string,
    isDestructive: PropTypes.bool
};

export default ConfirmDialog;
