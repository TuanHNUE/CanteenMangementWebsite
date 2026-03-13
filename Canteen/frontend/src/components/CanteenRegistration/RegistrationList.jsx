import React from 'react';
import { Table, Badge, Button, UncontrolledTooltip } from 'reactstrap';

const RegistrationList = ({ registrations, loading, onCancel, onEdit, onView, startIndex = 0 }) => {
    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary m-1" role="status">
                    <span className="sr-only">Loading...</span>
                </div>
                <div className="mt-3 text-muted">Đang tải dữ liệu...</div>
            </div>
        );
    }

    if (registrations.length === 0) {
        return (
            <div className="text-center py-5 bg-white rounded shadow-sm">
                <i className="ri-restaurant-line display-4 text-muted mb-3"></i>
                <h5 className="text-muted">Chưa có đăng ký nào</h5>
                <p className="text-muted mb-0">Hãy tạo đăng ký suất ăn mới!</p>
            </div>
        );
    }

    const formatDate = (isoString) => {
        const date = new Date(isoString);
        return date.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    const getStatusBadge = (dateStr, status) => {
        if (status === 'CANCELLED') return <Badge color="danger" className="px-3 py-2 rounded-pill fw-bold">Đã hủy</Badge>;

        const bookingDate = new Date(dateStr);
        bookingDate.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (bookingDate.getTime() === today.getTime()) return <Badge color="warning" className="px-3 py-2 rounded-pill fw-bold">Hôm nay</Badge>;
        if (bookingDate.getTime() < today.getTime()) return <Badge color="secondary" className="px-3 py-2 rounded-pill fw-bold">Đã qua</Badge>;
        return <Badge color="success" className="px-3 py-2 rounded-pill fw-bold" style={{ backgroundColor: '#198754' }}>Sắp tới</Badge>;
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    };

    return (
        <>
            <div className="table-responsive bg-white rounded shadow-sm p-3 d-none d-md-block">
                <Table hover className="align-middle mb-0 text-center">
                    <thead className="table-light">
                        <tr>
                            <th className="text-start">Mã đăng ký</th>
                            <th className="text-start">Ngày đăng ký</th>
                            <th>Số suất</th>
                            <th>Loại đăng ký</th>
                            <th className="text-start">Chi tiết / Món ăn</th>
                            <th>Tổng tiền</th>
                            <th>Trạng thái</th>
                            <th style={{ width: '150px' }}>Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {registrations.map((reg, index) => (
                            <tr key={reg.id}>
                                <td className="text-start fw-bold text-primary">
                                    {reg.booking_code || '---'}
                                </td>
                                <td className="text-start">
                                    <span className="d-block">{formatDate(reg.booking_date)}</span>
                                </td>
                                <td className="fw-bold">
                                    {reg.quantity || 1}
                                </td>
                                <td>
                                    {reg.is_guest_booking ? (
                                        <Badge color="info" className="p-2">Suất khách</Badge>
                                    ) : (
                                        <Badge color="primary" className="p-2">Suất thường</Badge>
                                    )}
                                </td>
                                <td className="text-start">
                                    {reg.is_guest_booking ? (
                                        <>
                                            <div className="fw-bold">{reg.guest_name || 'Khách vãng lai'}</div>
                                            {reg.guest_org && <small className="text-muted d-block">{reg.guest_org}</small>}
                                            <div className="small mt-1 text-muted">
                                                {reg.items?.map((item, idx) => {
                                                    const displayQty = reg.quantity > 1
                                                        ? Math.round(item.quantity / reg.quantity)
                                                        : item.quantity;
                                                    return (
                                                        <span key={idx} className="d-block">
                                                            - {item.dish_name || `Món ăn #${item.dish_id}`} (x{displayQty})
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </>
                                    ) : (
                                        <span className="text-muted">Suất ăn cá nhân</span>
                                    )}
                                </td>
                                <td className="fw-bold text-success">
                                    {formatCurrency(reg.amount)}
                                </td>
                                <td>
                                    {getStatusBadge(reg.booking_date, reg.status)}
                                </td>
                                <td>
                                    <div className="d-flex justify-content-center gap-2">
                                        <button
                                            className="action-btn action-btn--view"
                                            id={`view-desk-${reg.id}`}
                                            onClick={() => onView(reg)}
                                            title="Xem chi tiết"
                                        >
                                            <i className="ri-eye-line"></i>
                                        </button>
                                        <UncontrolledTooltip target={`view-desk-${reg.id}`}>Xem chi tiết</UncontrolledTooltip>

                                        {reg.status !== 'CANCELLED' && new Date(reg.booking_date) >= new Date(new Date().setHours(0, 0, 0, 0)) && (
                                            <>
                                                {reg.is_guest_booking && (
                                                    <>
                                                        <button
                                                            className="action-btn action-btn--edit"
                                                            id={`edit-desk-${reg.id}`}
                                                            onClick={() => onEdit(reg, false)}
                                                            title="Sửa"
                                                        >
                                                            <i className="ri-edit-line"></i>
                                                        </button>
                                                        <UncontrolledTooltip target={`edit-desk-${reg.id}`}>Sửa</UncontrolledTooltip>
                                                    </>
                                                )}

                                                <button
                                                    className="action-btn action-btn--delete"
                                                    id={`cancel-desk-${reg.id}`}
                                                    onClick={() => onCancel(reg.id)}
                                                    title="Hủy"
                                                >
                                                    <i className="ri-delete-bin-line"></i>
                                                </button>
                                                <UncontrolledTooltip target={`cancel-desk-${reg.id}`}>Hủy</UncontrolledTooltip>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </div>

            <div className="d-block d-md-none">
                {registrations.map((reg) => (
                    <div key={reg.id} className="card border shadow-sm mb-3">
                        <div className="card-body p-3">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="fw-bold text-primary font-size-16">{reg.booking_code || '---'}</span>
                                {getStatusBadge(reg.booking_date, reg.status)}
                            </div>

                            <div className="mb-2 text-muted small">
                                <i className="ri-calendar-line me-1"></i> {formatDate(reg.booking_date)}
                            </div>

                            <div className="mb-2 d-flex align-items-center flex-wrap gap-2">
                                {reg.is_guest_booking ? (
                                    <div className="flex-grow-1">
                                        <Badge color="info">Suất khách</Badge>
                                        <span className="fw-bold ms-1">{reg.guest_name}</span>
                                        {reg.guest_org && <div className="text-secondary small mt-1">{reg.guest_org}</div>}
                                    </div>
                                ) : (
                                    <Badge color="primary">Suất thường</Badge>
                                )}
                                <span className="ms-auto badge bg-light text-dark border">
                                    {reg.quantity || 1} suất
                                </span>
                            </div>

                            <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                                <span className="fw-bold text-success font-size-15">{formatCurrency(reg.amount)}</span>
                                <div className="d-flex gap-2">
                                    <button
                                        className="action-btn action-btn--view"
                                        onClick={() => onView(reg)}
                                        title="Xem chi tiết"
                                    >
                                        <i className="ri-eye-line"></i>
                                    </button>

                                    {reg.status !== 'CANCELLED' && new Date(reg.booking_date) >= new Date(new Date().setHours(0, 0, 0, 0)) && (
                                        <>
                                            {reg.is_guest_booking && (
                                                <button
                                                    className="action-btn action-btn--edit"
                                                    onClick={() => onEdit(reg, false)}
                                                    title="Sửa"
                                                >
                                                    <i className="ri-edit-line"></i>
                                                </button>
                                            )}
                                            <button
                                                className="action-btn action-btn--delete"
                                                onClick={() => onCancel(reg.id)}
                                                title="Hủy"
                                            >
                                                <i className="ri-delete-bin-line"></i>
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
};

export default RegistrationList;
