import React from 'react';
import { Card, CardBody, Row, Col } from 'reactstrap';

const WarehouseStats = ({ stats }) => {
    return (
        <Row className="mb-3 g-2">
            <Col md={3}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Tổng số kho</p>
                            <h5 className="mb-0 fw-bold">{stats.total}</h5>
                        </div>
                    </CardBody>
                </Card>
            </Col>
            <Col md={3}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Đang hoạt động</p>
                            <h5 className="mb-0 fw-bold">{stats.active}</h5>
                        </div>
                    </CardBody>
                </Card>
            </Col>
            <Col md={3}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Bảo trì</p>
                            <h5 className="mb-0 fw-bold">{stats.maintenance}</h5>
                        </div>
                    </CardBody>
                </Card>
            </Col>
            <Col md={3}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Tổng diện tích</p>
                            <h5 className="mb-0 fw-bold">{stats.totalArea}m²</h5>
                        </div>
                    </CardBody>
                </Card>
            </Col>
        </Row>
    );
};

export default WarehouseStats;
