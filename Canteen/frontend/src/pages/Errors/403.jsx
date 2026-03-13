import React from 'react';
import { Container, Row, Col } from 'reactstrap';
import { Link } from 'react-router-dom';

const Page403 = () => {
    document.title = "403 Access Denied | Smart App";
    return (
        <div className="page-content">
            <Container>
                <Row className="justify-content-center">
                    <Col xs={12} className="text-center">
                        <h1 className="display-1">403</h1>
                        <h3 className="text-uppercase">Truy cập bị từ chối</h3>
                        <p className="text-muted mb-4">Bạn không có quyền truy cập vào trang này.</p>
                        <Link to="/" className="btn btn-primary">Quay về trang chủ</Link>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Page403;
