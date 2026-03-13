
import React from 'react';
import { Card, CardBody, Row, Col } from 'reactstrap';

const PurchaseSummary = ({ stats }) => {
    return (
        <Row className="mb-3 g-2 stats-container">
            <Col md={3}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Tổng số phiếu</p>
                            <h5 className="mb-0 fw-bold">{stats.total}</h5>
                        </div>
                    </CardBody>
                </Card>
            </Col>
            <Col md={3}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Chờ duyệt</p>
                            <h5 className="mb-0 fw-bold">{stats.pending}</h5>
                        </div>
                    </CardBody>
                </Card>
            </Col>
            <Col md={3}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Hoàn thành</p>
                            <h5 className="mb-0 fw-bold">{stats.done}</h5>
                        </div>
                    </CardBody>
                </Card>
            </Col>
            <Col md={3}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Tổng chi</p>
                            <h5 className="mb-0 fw-bold">{stats.amount}đ</h5>
                        </div>
                    </CardBody>
                </Card>
            </Col>
        </Row>
    );
};

export default PurchaseSummary;
