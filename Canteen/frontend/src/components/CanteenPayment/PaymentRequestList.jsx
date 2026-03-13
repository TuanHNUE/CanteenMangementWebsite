import React from 'react';
import { Table, Badge } from 'reactstrap';
import PropTypes from 'prop-types';

const PaymentRequestList = ({ paymentRequests, formatMoney }) => {
    return (
        <div className="mt-4">
            <h6 className="mb-3">Yêu cầu gần đây (5 mới nhất)</h6>
            <div className="table-responsive">
                <Table className="table-sm table-hover mb-0" size="sm">
                    <thead className="table-light">
                        <tr>
                            <th className="text-nowrap">Mã YC</th>
                            <th className="text-nowrap">Thời gian</th>
                            <th className="text-nowrap text-end">Số tiền</th>
                            <th className="text-nowrap">Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paymentRequests.slice(0, 5).length === 0 ? (
                            <tr>
                                <td colSpan="4" className="text-center text-muted py-3">
                                    Chưa có yêu cầu nào
                                </td>
                            </tr>
                        ) : (
                            paymentRequests.slice(0, 5).map((req) => (
                                <tr key={req.id}>
                                    <td className="text-nowrap">
                                        <small>{req.id}</small>
                                    </td>
                                    <td className="text-nowrap">
                                        <small className="text-muted">{req.createdAt}</small>
                                    </td>
                                    <td className="text-nowrap text-end">
                                        <small className="fw-semibold">{formatMoney(req.amount)}</small>
                                    </td>
                                    <td className="text-nowrap">
                                        <Badge color="warning" className="px-2 py-1">
                                            <small>{req.status}</small>
                                        </Badge>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </Table>
            </div>
            {paymentRequests.length > 0 && (
                <div className="mt-2">
                    {paymentRequests.slice(0, 5).map((req) => (
                        req.note && (
                            <small key={req.id} className="text-muted d-block text-break">
                                <i className="ri-chat-3-line me-1"></i>
                                {req.id}: {req.note}
                            </small>
                        )
                    ))}
                </div>
            )}
        </div>
    );
};

PaymentRequestList.propTypes = {
    paymentRequests: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        amount: PropTypes.number.isRequired,
        note: PropTypes.string,
        status: PropTypes.string.isRequired,
        createdAt: PropTypes.string.isRequired
    })).isRequired,
    formatMoney: PropTypes.func.isRequired
};

export default PaymentRequestList;
