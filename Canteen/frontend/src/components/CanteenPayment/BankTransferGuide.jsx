import React from 'react';
import { Card, CardHeader, CardBody, Input, Button } from 'reactstrap';
import PropTypes from 'prop-types';

const BankTransferGuide = ({ bankInfo, transferContent, onCopy, onPaymentGateway }) => {
    return (
        <Card className="h-100 border-0 shadow-sm">
            <CardHeader className="bg-white border-bottom">
                <h5 className="mb-0">
                    <i className="ri-bank-line me-2"></i>
                    Hướng dẫn chuyển khoản
                </h5>
            </CardHeader>
            <CardBody>
                <div className="mb-3">
                    <p className="mb-2"><strong>Ngân hàng:</strong></p>
                    <p className="mb-0 text-muted">{bankInfo.bankName}</p>
                </div>

                <div className="mb-3">
                    <p className="mb-2"><strong>Số tài khoản:</strong></p>
                    <div className="d-flex gap-2 flex-column flex-sm-row">
                        <Input
                            type="text"
                            value={bankInfo.accountNo}
                            readOnly
                            className="flex-grow-1"
                        />
                        <Button
                            color="primary"
                            outline
                            onClick={() => onCopy(bankInfo.accountNo, 'số tài khoản')}
                            className="flex-shrink-0"
                        >
                            <i className="ri-file-copy-line me-1"></i>
                            Sao chép
                        </Button>
                    </div>
                </div>

                <div className="mb-3">
                    <p className="mb-2"><strong>Chủ tài khoản:</strong></p>
                    <p className="mb-0 text-muted">{bankInfo.accountName}</p>
                </div>

                <div className="mb-3">
                    <p className="mb-2"><strong>Nội dung chuyển khoản:</strong></p>
                    <div className="d-flex gap-2 flex-column flex-sm-row">
                        <Input
                            type="text"
                            value={transferContent}
                            readOnly
                            className="flex-grow-1"
                        />
                        <Button
                            color="primary"
                            outline
                            onClick={() => onCopy(transferContent, 'nội dung')}
                            className="flex-shrink-0"
                        >
                            <i className="ri-file-copy-line me-1"></i>
                            Sao chép
                        </Button>
                    </div>
                    <small className="text-muted">
                        <i className="ri-information-line me-1"></i>
                        Vui lòng ghi đúng nội dung để được xử lý tự động
                    </small>
                </div>

                <hr />

                <div className="text-center">
                    <Button
                        color="success"
                        onClick={onPaymentGateway}
                        className="w-100"
                    >
                        <i className="ri-bank-card-line me-2"></i>
                        Thanh toán qua cổng
                    </Button>
                </div>
            </CardBody>
        </Card>
    );
};

BankTransferGuide.propTypes = {
    bankInfo: PropTypes.shape({
        bankName: PropTypes.string.isRequired,
        accountNo: PropTypes.string.isRequired,
        accountName: PropTypes.string.isRequired,
        employeeCode: PropTypes.string.isRequired
    }).isRequired,
    transferContent: PropTypes.string.isRequired,
    onCopy: PropTypes.func.isRequired,
    onPaymentGateway: PropTypes.func.isRequired
};

export default BankTransferGuide;
