import React from 'react';
import { Card, CardBody, Row, Col } from 'reactstrap';

const RegistrationStats = ({ stats }) => {
    return (
        <Row className="mb-4 registration-stats">
            <Col lg={3} md={6} xs={12} className="mb-3 mb-lg-0">
                <Card className="text-white bg-warning border-0 shadow-sm h-100">
                    <CardBody className="d-flex justify-content-between align-items-center p-3">
                        <div>
                            <p className="stats-label text-white font-weight-bold text-uppercase mb-1">Tổng đăng ký</p>
                            <h4 className="stats-amount mb-0 font-weight-bold text-white">{stats.total || 0}</h4>
                        </div>
                        <div className="icon-box bg-white-transparent rounded-circle d-flex align-items-center justify-content-center">
                            <i className="ri-restaurant-line text-white"></i>
                        </div>
                    </CardBody>
                </Card>
            </Col>
            <Col lg={3} md={6} xs={12} className="mb-3 mb-lg-0">
                <Card className="text-white bg-success border-0 shadow-sm h-100">
                    <CardBody className="d-flex justify-content-between align-items-center p-3">
                        <div>
                            <p className="stats-label text-white font-weight-bold text-uppercase mb-1">Sắp tới</p>
                            <h4 className="stats-amount mb-0 font-weight-bold text-white">{stats.upcoming || 0}</h4>
                        </div>
                        <div className="icon-box bg-white-transparent rounded-circle d-flex align-items-center justify-content-center">
                            <i className="ri-time-line text-white"></i>
                        </div>
                    </CardBody>
                </Card>
            </Col>
            <Col lg={3} md={6} xs={12} className="mb-3 mb-lg-0">
                <Card className="text-white bg-info border-0 shadow-sm h-100">
                    <CardBody className="d-flex justify-content-between align-items-center p-3">
                        <div>
                            <p className="stats-label text-white font-weight-bold text-uppercase mb-1">Hôm nay</p>
                            <h4 className="stats-amount mb-0 font-weight-bold text-white">{stats.today || 0}</h4>
                        </div>
                        <div className="icon-box bg-white-transparent rounded-circle d-flex align-items-center justify-content-center">
                            <i className="ri-calendar-check-line text-white"></i>
                        </div>
                    </CardBody>
                </Card>
            </Col>
            <Col lg={3} md={6} xs={12} className="mb-3 mb-lg-0">
                <Card className="text-white bg-danger border-0 shadow-sm h-100">
                    <CardBody className="d-flex justify-content-between align-items-center p-3">
                        <div>
                            <p className="stats-label text-white font-weight-bold text-uppercase mb-1">Tổng suất ăn</p>
                            <h4 className="stats-amount mb-0 font-weight-bold text-white">{stats.totalQuantity || 0}</h4>
                        </div>
                        <div className="icon-box bg-white-transparent rounded-circle d-flex align-items-center justify-content-center">
                            <i className="ri-cup-line text-white"></i>
                        </div>
                    </CardBody>
                </Card>
            </Col>
        </Row>
    );
};

export default RegistrationStats;
