import React, { useState } from 'react';
import { Row, Col, Card, CardBody, CardHeader, Table, Button, Input, FormGroup, Label, FormFeedback, Alert } from 'reactstrap';
import PropTypes from 'prop-types';
import { formatCurrency, formatTransactionType, formatTransactionStatus } from '../../utils/format';
import { Badge } from 'reactstrap';

const WalletTab = ({
    walletData,
    loading,
    onDepositRequest,
    onViewAllTransactions,
    depositLoading
}) => {
    const [depositAmount, setDepositAmount] = useState('');
    const [depositError, setDepositError] = useState('');

    const handleAmountChange = (e) => {
        const value = e.target.value;
        setDepositAmount(value);
        if (depositError) setDepositError('');
    };

    const handleDepositSubmit = (e) => {
        e.preventDefault();

        const amount = parseFloat(depositAmount);
        if (!depositAmount || isNaN(amount) || amount <= 0) {
            setDepositError('Số tiền phải lớn hơn 0');
            return;
        }

        onDepositRequest(amount);
        setDepositAmount('');
        setDepositError('');
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
                <p className="mt-2 text-muted">Đang tải thông tin ví...</p>
            </div>
        );
    }

    const { balance = 0, debtAmount = 0, maxDebtLimit = 0, isLocked = false, recentTransactions = [] } = walletData || {};

    return (
        <>
            {/* Lock Warning Banner */}
            {isLocked && (
                <Alert color="danger" className="mb-3">
                    <i className="ri-alert-line me-2"></i>
                    <strong>Ví bị khóa!</strong> Tài khoản của bạn đã vượt hạn mức nợ.
                    Vui lòng nạp tiền để tiếp tục sử dụng dịch vụ.
                </Alert>
            )}

            {/* Recent Transactions */}
            <Row className="mb-4">
                <Col>
                    <Card>
                        <CardHeader className="d-flex justify-content-between align-items-center">
                            <h5 className="mb-0 font-size-15">
                                <i className="ri-history-line me-2 text-primary"></i>
                                Giao dịch gần đây
                            </h5>
                            {recentTransactions.length > 0 && (
                                <Button
                                    color="link"
                                    size="sm"
                                    className="text-primary p-0"
                                    onClick={onViewAllTransactions}
                                >
                                    Xem tất cả <i className="ri-arrow-right-line ms-1"></i>
                                </Button>
                            )}
                        </CardHeader>
                        <CardBody className="p-0">
                            {recentTransactions.length === 0 ? (
                                <div className="text-center py-4 text-muted">
                                    <i className="ri-file-list-line font-size-24 d-block mb-2"></i>
                                    Chưa có giao dịch gần đây
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <Table className="table table-hover mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Thời gian</th>
                                                <th>Loại</th>
                                                <th className="text-end">Số tiền</th>
                                                <th className="text-center">Trạng thái</th>
                                                <th>Mô tả</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentTransactions.map((txn) => {
                                                const statusInfo = formatTransactionStatus(txn.status);
                                                return (
                                                    <tr key={txn.id}>
                                                        <td className="font-size-13">
                                                            {formatDate(txn.createdAt)}
                                                        </td>
                                                        <td>
                                                            <span className="font-size-13">
                                                                {formatTransactionType(txn.transaction_type)}
                                                            </span>
                                                        </td>
                                                        <td className="text-end">
                                                            <span
                                                                className={`fw-semibold ${txn.amount >= 0 ? 'text-success' : 'text-danger'}`}
                                                            >
                                                                {txn.amount >= 0 ? '+' : ''}{formatCurrency(txn.amount)}
                                                            </span>
                                                        </td>
                                                        <td className="text-center">
                                                            <Badge color={statusInfo.variant} className="font-size-11">
                                                                {statusInfo.label}
                                                            </Badge>
                                                        </td>
                                                        <td className="font-size-13 text-muted">
                                                            {txn.description}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </Table>
                                </div>
                            )}
                        </CardBody>
                    </Card>
                </Col>
            </Row>

            {/* Deposit Section */}
            <Row>
                <Col lg={6} md={12}>
                    <Card>
                        <CardHeader>
                            <h5 className="mb-0 font-size-15">
                                <i className="ri-wallet-line me-2 text-primary"></i>
                                Nạp tiền vào ví
                            </h5>
                        </CardHeader>
                        <CardBody>
                            <form onSubmit={handleDepositSubmit}>
                                <FormGroup>
                                    <Label for="depositAmount">
                                        Số tiền muốn nạp <span className="text-danger">*</span>
                                    </Label>
                                    <Input
                                        type="number"
                                        id="depositAmount"
                                        name="depositAmount"
                                        placeholder="Nhập số tiền (VND)"
                                        value={depositAmount}
                                        onChange={handleAmountChange}
                                        invalid={!!depositError}
                                        min="0"
                                        step="1000"
                                    />
                                    {depositError && (
                                        <FormFeedback>{depositError}</FormFeedback>
                                    )}
                                    <small className="text-muted">
                                        Nhập số tiền bạn muốn nạp vào ví (VND)
                                    </small>
                                </FormGroup>

                                <Button
                                    color="primary"
                                    type="submit"
                                    className="w-100"
                                    disabled={depositLoading}
                                >
                                    {depositLoading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Đang xử lý...
                                        </>
                                    ) : (
                                        <>
                                            <i className="ri-add-circle-line me-2"></i>
                                            Tạo yêu cầu nạp
                                        </>
                                    )}
                                </Button>
                            </form>

                            <div className="alert alert-info mt-3 mb-0 font-size-13">
                                <i className="ri-information-line me-2"></i>
                                Sau khi tạo yêu cầu, bạn sẽ nhận được mã QR để chuyển khoản.
                                Vui lòng chờ Admin xác nhận sau khi chuyển khoản thành công.
                            </div>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

WalletTab.propTypes = {
    walletData: PropTypes.shape({
        balance: PropTypes.number,
        debtAmount: PropTypes.number,
        maxDebtLimit: PropTypes.number,
        isLocked: PropTypes.bool,
        recentTransactions: PropTypes.arrayOf(
            PropTypes.shape({
                id: PropTypes.string.isRequired,
                transaction_type: PropTypes.string.isRequired,
                amount: PropTypes.number.isRequired,
                status: PropTypes.string.isRequired,
                description: PropTypes.string,
                createdAt: PropTypes.string,
            })
        ),
    }),
    loading: PropTypes.bool,
    onDepositRequest: PropTypes.func.isRequired,
    onViewAllTransactions: PropTypes.func.isRequired,
    depositLoading: PropTypes.bool,
};

export default WalletTab;
