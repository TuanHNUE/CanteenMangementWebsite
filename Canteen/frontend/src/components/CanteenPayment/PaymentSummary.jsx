import React from 'react';
import { Row, Col, Card, CardBody, Badge } from 'reactstrap';
import PropTypes from 'prop-types';

const PaymentSummary = ({ summary, formatMoney }) => {
    const { balance = 0, debtAmount = 0, maxDebtLimit = 0, isLocked = false } = summary;
    const isNegativeBalance = balance < 0;

    return (
        <Row className="mb-3 g-2">
            {/* Số dư */}
            <Col md={3} sm={6}>
                <Card
                    className="text-white border-0"
                    style={{
                        background: isNegativeBalance
                            ? 'linear-gradient(135deg, #fc4a1a 0%, #f7b733 100%)'
                            : 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
                    }}
                >
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Số dư</p>
                            <h5 className="mb-0 fw-bold">
                                {formatMoney(balance)}
                            </h5>
                            {isNegativeBalance && (
                                <small className="opacity-75 font-size-11">Số dư âm</small>
                            )}
                        </div>
                        <i className="ri-wallet-3-line" style={{ fontSize: '2rem', opacity: 0.3 }}></i>
                    </CardBody>
                </Card>
            </Col>

            {/* Nợ */}
            <Col md={3} sm={6}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Công nợ</p>
                            <h5 className="mb-0 fw-bold">{formatMoney(debtAmount)}</h5>
                        </div>
                        <i className="ri-money-dollar-circle-line" style={{ fontSize: '2rem', opacity: 0.3 }}></i>
                    </CardBody>
                </Card>
            </Col>

            {/* Hạn mức nợ */}
            <Col md={3} sm={6}>
                <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Hạn mức nợ</p>
                            <h5 className="mb-0 fw-bold">{formatMoney(maxDebtLimit)}</h5>
                        </div>
                        <i className="ri-shield-check-line" style={{ fontSize: '2rem', opacity: 0.3 }}></i>
                    </CardBody>
                </Card>
            </Col>

            {/* Trạng thái ví */}
            <Col md={3} sm={6}>
                <Card
                    className="text-white border-0"
                    style={{
                        background: isLocked
                            ? 'linear-gradient(135deg, #fc4a1a 0%, #f7b733 100%)'
                            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    }}
                >
                    <CardBody className="d-flex justify-content-between align-items-center p-2">
                        <div>
                            <p className="mb-0 opacity-75 fw-medium font-size-12">Trạng thái ví</p>
                            <h5 className="mb-0 fw-bold">
                                {isLocked ? 'Bị khóa' : 'Hoạt động'}
                            </h5>
                        </div>
                        <i
                            className={`ri-${isLocked ? 'lock-line' : 'check-line'}`}
                            style={{ fontSize: '2rem', opacity: 0.3 }}
                        ></i>
                    </CardBody>
                </Card>
            </Col>
        </Row>
    );
};

PaymentSummary.propTypes = {
    summary: PropTypes.shape({
        balance: PropTypes.number,
        debtAmount: PropTypes.number,
        maxDebtLimit: PropTypes.number,
        isLocked: PropTypes.bool,
    }).isRequired,
    formatMoney: PropTypes.func.isRequired
};

export default PaymentSummary;
