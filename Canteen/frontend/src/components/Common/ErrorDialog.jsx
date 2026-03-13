import React from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap';

const ErrorDialog = ({ isOpen, toggle, error, onRetry }) => {
    return (
        <Modal isOpen={isOpen} toggle={toggle} centered>
            <ModalHeader toggle={toggle} className="text-danger">
                <i className="ri-error-warning-line me-2"></i>
                Lỗi
            </ModalHeader>
            <ModalBody>
                <div className="text-center mb-3">
                    <i className="ri-close-circle-line text-danger" style={{ fontSize: '3rem' }}></i>
                </div>
                <p className="text-center fs-5">
                    {error?.message || "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau."}
                </p>
                {error?.code && (
                    <p className="text-center text-muted small">Mã lỗi: {error.code}</p>
                )}
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" onClick={toggle}>Đóng</Button>
                {onRetry && (
                    <Button color="primary" onClick={onRetry}>Thử lại</Button>
                )}
            </ModalFooter>
        </Modal>
    );
};

export default ErrorDialog;
