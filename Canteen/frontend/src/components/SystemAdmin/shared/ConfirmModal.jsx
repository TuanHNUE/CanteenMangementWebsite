import React from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap';
import PropTypes from 'prop-types';

const ConfirmModal = ({ isOpen, toggle, title, message, onConfirm, confirmText = 'Xác nhận', cancelText = 'Hủy', variant = 'danger' }) => {
    const handleConfirm = () => {
        onConfirm();
        toggle();
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} centered>
            <ModalHeader toggle={toggle}>
                <i className={`ri-error-warning-line text-${variant} me-2`}></i>
                {title}
            </ModalHeader>
            <ModalBody className="text-center py-4">
                <div className="mb-3">
                    <div className={`d-inline-flex align-items-center justify-content-center bg-${variant} bg-opacity-10 rounded-circle`} style={{ width: '70px', height: '70px' }}>
                        <i className={`ri-error-warning-line text-${variant}`} style={{ fontSize: '2.5rem' }}></i>
                    </div>
                </div>
                <p className="mb-0">{message}</p>
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" onClick={toggle}>
                    {cancelText}
                </Button>
                <Button color={variant} onClick={handleConfirm}>
                    {confirmText}
                </Button>
            </ModalFooter>
        </Modal>
    );
};

ConfirmModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    title: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    onConfirm: PropTypes.func.isRequired,
    confirmText: PropTypes.string,
    cancelText: PropTypes.string,
    variant: PropTypes.string
};

export default ConfirmModal;
