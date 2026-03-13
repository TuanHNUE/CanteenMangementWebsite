import React from 'react';
import { Container, Row, Col } from 'reactstrap';
import { Link } from 'react-router-dom';

const Page404 = () => {
    document.title = "404 Error | Smart App";
    return (
        <div className="page-content">
            <Container>
                <Row className="justify-content-center">
                    <Col xs={12} className="text-center">
                        <h1 className="display-1">404</h1>
                        <h3 className="text-uppercase">Không tìm thấy trang</h3>
                        <p className="text-muted mb-4">Trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.</p>
                        <Link to="/" className="btn btn-primary">Quay về trang chủ</Link>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Page404;
