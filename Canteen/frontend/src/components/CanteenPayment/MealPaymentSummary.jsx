import React from 'react';
import { Card, CardBody, Button, Alert } from 'reactstrap';
import PropTypes from 'prop-types';
import { formatCurrency } from '../../utils/format';
import './MealPaymentTab.scss';

/**
 * MealPaymentSummary - Payment summary panel
 * Shows selected meals count and total amount
 * Desktop: side panel, Mobile: sticky bottom panel
 */
const MealPaymentSummary = ({ selectedMeals, walletBalance, walletLocked, debtInfo, onPayment, isLoading }) => {
    const totalAmount = selectedMeals.reduce((sum, meal) => sum + meal.totalPrice, 0);
    const hasSelection = selectedMeals.length > 0;
    const estimatedBalance = walletBalance !== null && walletBalance !== undefined
        ? walletBalance - totalAmount
        : null;

    return (
        <Card className="meal-payment-summary">
            <CardBody>
                <h5 className="mb-3">
                    <i className="ri-shopping-cart-line me-2"></i>
                    Thanh toán
                </h5>

                <div className="summary-item">
                    <span className="text-muted">Số suất đã chọn:</span>
                    <span className="fw-bold">{selectedMeals.length}</span>
                </div>

                <div className="summary-item">
                    <span className="text-muted">Tổng tiền:</span>
                    <span className="fw-bold text-primary fs-5">
                        {formatCurrency(totalAmount)}
                    </span>
                </div>

                {debtInfo && (
                    <>
                        <hr className="my-2" />
                        <div className="summary-item">
                            <span className="text-muted">Công nợ hiện tại:</span>
                            <span className={`fw-semibold ${debtInfo.currentDebt > 0 ? 'text-danger' : 'text-success'}`}>
                                {formatCurrency(debtInfo.currentDebt)}
                            </span>
                        </div>
                        <div className="summary-item mb-3">
                            <span className="text-muted">Hạn mức nợ:</span>
                            <span className="fw-semibold text-info">
                                {formatCurrency(debtInfo.debtLimit)}
                            </span>
                        </div>
                    </>
                )}

                {walletLocked && (
                    <Alert color="danger" className="mb-3">
                        <i className="ri-lock-line me-2"></i>
                        <small>Ví bị khóa do vượt hạn mức nợ</small>
                    </Alert>
                )}

                <Button
                    color="success"
                    size="lg"
                    block
                    onClick={onPayment}
                    disabled={!hasSelection || walletLocked || isLoading}
                >
                    {isLoading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Đang xử lý...
                        </>
                    ) : (
                        <>
                            <i className="ri-check-line me-2"></i>
                            Thanh toán đã chọn
                        </>
                    )}
                </Button>

                {!hasSelection && !walletLocked && (
                    <p className="text-muted text-center mt-2 mb-0 small">
                        Vui lòng chọn ít nhất 1 suất ăn
                    </p>
                )}
            </CardBody>
        </Card>
    );
};

MealPaymentSummary.propTypes = {
    selectedMeals: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        totalPrice: PropTypes.number.isRequired,
    })).isRequired,
    walletBalance: PropTypes.number,
    walletLocked: PropTypes.bool,
    debtInfo: PropTypes.shape({
        currentDebt: PropTypes.number,
        debtLimit: PropTypes.number,
    }),
    onPayment: PropTypes.func.isRequired,
    isLoading: PropTypes.bool,
};

MealPaymentSummary.defaultProps = {
    walletBalance: null,
    walletLocked: false,
    debtInfo: null,
    isLoading: false,
};

export default MealPaymentSummary;
