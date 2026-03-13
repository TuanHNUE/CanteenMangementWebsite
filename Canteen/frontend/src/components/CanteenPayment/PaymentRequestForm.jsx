import React from 'react';
import { Card, CardHeader, CardBody, Form, FormGroup, Label, Input, FormFeedback, Button } from 'reactstrap';
import PropTypes from 'prop-types';
import PaymentRequestList from './PaymentRequestList';

const PaymentRequestForm = ({
    formData,
    errors,
    paymentRequests,
    formatMoney,
    onInputChange,
    onSubmit
}) => {
    return (
        <Card className="h-100 border-0 shadow-sm">
            <CardHeader className="bg-white border-bottom">
                <h5 className="mb-0">
                    <i className="ri-file-list-3-line me-2"></i>
                    Tạo yêu cầu thanh toán
                </h5>
            </CardHeader>
            <CardBody>
                <Form onSubmit={onSubmit}>
                    <FormGroup>
                        <Label for="amount">
                            Số tiền <span className="text-danger">*</span>
                        </Label>
                        <Input
                            type="number"
                            id="amount"
                            name="amount"
                            value={formData.amount}
                            onChange={onInputChange}
                            invalid={!!errors.amount}
                            placeholder="Nhập số tiền"
                        />
                        <FormFeedback>{errors.amount}</FormFeedback>
                    </FormGroup>

                    <FormGroup>
                        <Label for="note">Ghi chú</Label>
                        <Input
                            type="textarea"
                            id="note"
                            name="note"
                            value={formData.note}
                            onChange={onInputChange}
                            placeholder="Ghi chú (không bắt buộc)"
                            rows="2"
                        />
                    </FormGroup>

                    <FormGroup>
                        <Label for="evidenceUrl">Đường dẫn minh chứng</Label>
                        <Input
                            type="text"
                            id="evidenceUrl"
                            name="evidenceUrl"
                            value={formData.evidenceUrl}
                            onChange={onInputChange}
                            placeholder="Link ảnh chuyển khoản (không bắt buộc)"
                        />
                    </FormGroup>

                    <Button color="primary" type="submit" className="w-100">
                        <i className="ri-send-plane-line me-2"></i>
                        Gửi yêu cầu
                    </Button>
                </Form>

                {/* Recent Requests */}
                <PaymentRequestList
                    paymentRequests={paymentRequests}
                    formatMoney={formatMoney}
                />
            </CardBody>
        </Card>
    );
};

PaymentRequestForm.propTypes = {
    formData: PropTypes.shape({
        amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        note: PropTypes.string,
        evidenceUrl: PropTypes.string
    }).isRequired,
    errors: PropTypes.object.isRequired,
    paymentRequests: PropTypes.array.isRequired,
    formatMoney: PropTypes.func.isRequired,
    onInputChange: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired
};

export default PaymentRequestForm;
