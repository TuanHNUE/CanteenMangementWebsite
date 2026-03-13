import React from 'react';
import { Modal, ModalBody, Button } from 'reactstrap';
import './BookingDetailModal.scss';

const BookingDetailModal = ({ isOpen, toggle, booking, room }) => {
    if (!booking) return null;

    const formatDate = (isoStr) => {
        if (!isoStr) return '';
        const date = new Date(isoStr);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const getStatusInfo = (status) => {
        switch (status) {
            case 'APPROVED': return { label: 'Đã duyệt', color: 'success', icon: 'ri-checkbox-circle-fill' };
            case 'REJECTED': return { label: 'Từ chối', color: 'danger', icon: 'ri-close-circle-fill' };
            default: return { label: 'Chờ duyệt', color: 'warning', icon: 'ri-time-fill' };
        }
    };

    const statusInfo = getStatusInfo(booking.status);

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg" className="booking-detail-modal" centered>
            <div className="bdm-header">
                <div className="bdm-header-content">
                    <h5 className="bdm-title">Chi tiết Đặt phòng</h5>
                    <button className="bdm-close" onClick={toggle}><i className="ri-close-line"></i></button>
                </div>
            </div>

            <ModalBody className="p-0">
                <div className="bdm-status-banner" style={{ borderLeft: `5px solid var(--bs-${statusInfo.color})` }}>
                    <div className="d-flex align-items-center">
                        <div className={`bdm-status-icon text-${statusInfo.color}`}>
                            <i className={statusInfo.icon}></i>
                        </div>
                        <div className="ms-3">
                            <span className="bdm-status-label d-block text-muted small mb-1">TRẠNG THÁI</span>
                            <span className={`bdm-status-text text-${statusInfo.color} fw-bold`}>{statusInfo.label}</span>
                        </div>
                    </div>
                </div>

                <div className="bdm-content p-3 p-md-4 pt-md-3">
                    <h4 className="bdm-booking-title text-dark fw-bold">{booking.title}</h4>

                    <div className="bdm-info-list">
                        <div className="bdm-info-item item-full">
                            <i className="ri-building-2-line text-primary"></i>
                            <div className="bdm-info-text">
                                <span className="label">Phòng họp</span>
                                <span className="value fw-semibold">{room ? room.name : booking.roomId}</span>
                            </div>
                        </div>

                        <div className="bdm-info-item">
                            <i className="ri-calendar-line text-info"></i>
                            <div className="bdm-info-text">
                                <span className="label">Ngày họp</span>
                                <span className="value">{formatDate(booking.date)}</span>
                            </div>
                        </div>

                        <div className="bdm-info-item item-full">
                            <i className="ri-time-line text-success"></i>
                            <div className="bdm-info-text">
                                <span className="label">Thời gian</span>
                                <span className="value fw-bold text-dark">{booking.startTime} - {booking.endTime}</span>
                            </div>
                        </div>

                        <div className="bdm-info-item">
                            <i className="ri-user-line text-secondary"></i>
                            <div className="bdm-info-text">
                                <span className="label">Người tổ chức</span>
                                <span className="value">{booking.organizer}</span>
                            </div>
                        </div>

                        <div className="bdm-info-item">
                            <i className="ri-group-line text-warning"></i>
                            <div className="bdm-info-text">
                                <span className="label">Số người</span>
                                <span className="value">{booking.participants} người</span>
                            </div>
                        </div>
                    </div>

                    {booking.notes && (
                        <div className="bdm-notes bg-light rounded-3 border">
                            <span className="d-block small text-muted text-uppercase mb-2 fw-bold">
                                <i className="ri-chat-1-line me-1"></i> Ghi chú
                            </span>
                            <p className="mb-0 text-dark" style={{ whiteSpace: 'pre-wrap' }}>{booking.notes}</p>
                        </div>
                    )}

                    <div className="bdm-meta mt-4 text-end small text-muted">
                        Mã lịch đặt: <strong>{booking.bookingId}</strong>
                    </div>
                </div>

                <div className="bdm-footer p-3 bg-light border-top d-flex justify-content-end">
                    <Button color="secondary" onClick={toggle} className="px-4 rounded-3 border-0 bg-white text-dark shadow-sm">
                        Đóng
                    </Button>
                </div>
            </ModalBody>
        </Modal>
    );
};

export default BookingDetailModal;
