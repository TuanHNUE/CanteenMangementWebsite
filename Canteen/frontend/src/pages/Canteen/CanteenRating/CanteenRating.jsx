import React, { useState } from "react";
import { Container, Row, Col, Button, Modal, ModalHeader, ModalBody } from 'reactstrap';
import ReviewForm from "../../../components/Review/ReviewForm";
import ReviewDashboard from "../../../components/Review/ReviewDashboard";
import "./CanteenRating.scss";

const CanteenRating = () => {
    const [modal, setModal] = useState(false);
    const toggleModal = () => setModal(!modal);

    const handleSubmit = () => {
        toggleModal();
    };

    return (
        <div className="page-content rating-page">
            <Container fluid>
                <Row className="mb-4 align-items-center">
                    <Col>
                        <h4 className="card-title text-uppercase font-size-18 text-primary mb-1">Đánh giá chất lượng</h4>
                        <p className="text-muted mb-0 font-size-13">Theo dõi và cải thiện chất lượng dịch vụ canteen</p>
                    </Col>
                    <Col xs="auto">
                        <Button color="primary" className="rounded-pill shadow-sm px-4" onClick={toggleModal}>
                            <i className="ri-edit-line me-2"></i> Đánh giá ngay
                        </Button>
                    </Col>
                </Row>

                <div className="rating-content">
                    <ReviewDashboard />
                </div>

                <Modal isOpen={modal} toggle={toggleModal} centered size="lg">
                    <ModalHeader toggle={toggleModal} className="border-bottom-0 pb-0">
                        <h5 className="modal-title fw-bold text-primary">GỬI PHẢN HỒI CHẤT LƯỢNG</h5>
                    </ModalHeader>
                    <ModalBody className="pt-0">
                        <ReviewForm onSubmit={handleSubmit} isModal={true} />
                    </ModalBody>
                </Modal>
            </Container>
        </div>
    );
};

export default CanteenRating;
