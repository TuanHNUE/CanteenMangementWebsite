import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Row, Col, Button, Input } from 'reactstrap';
import AssignmentModal from './AssignmentModal';
import ConfirmModal from '../Common/ConfirmModal';
import Pagination from '../Common/Pagination';
import dispatchService, { BOOKING_STATUS } from '../../services/dispatchService';
import './BookingRequestList.scss';

const PAGE_SIZE = 3;

const getPriorityLevel = (priority) => {
    if (priority === 'URGENT') return 'high';
    if (priority === 'HIGH') return 'medium';
    return 'low';
};

const getPriorityLabel = (priority) => {
    if (priority === 'URGENT') return 'Khẩn cấp';
    if (priority === 'HIGH') return 'Cao';
    return 'Bình thường';
};

const BookingRequestList = ({
    bookings,
    vehicles,
    drivers,
    onApprove,
    onReject,
    onAssign,
    onUpdate
}) => {
    const [filter, setFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
        variant: 'danger'
    });

    // Map: bookingId -> { hasAvailableVehicle: bool, hasAvailableDriver: bool }
    const [availabilityMap, setAvailabilityMap] = useState({});
    const fetchingRef = useRef(false);

    useEffect(() => {
        const checkAvailability = async () => {
            if (fetchingRef.current) return;
            // Chỉ kiểm tra các booking PENDING không có xe/tài xế được gán (nhân viên chọn "để sau")
            const bookingsToCheck = bookings.filter(
                b => b.status === BOOKING_STATUS.PENDING && !b.vehicleId && !b.driverId
            );
            if (bookingsToCheck.length === 0) return;

            fetchingRef.current = true;
            const newMap = {};

            await Promise.all(
                bookingsToCheck.map(async (booking) => {
                    try {
                        const busyData = await dispatchService.getAvailableResources(
                            booking.startTime,
                            booking.endTime,
                            booking.id
                        );

                        const freeVehicles = vehicles.filter(v =>
                            !busyData.busyVehicleIds.includes(v.id) &&
                            v.status !== 'MAINTENANCE' &&
                            v.status !== 'UNAVAILABLE' &&
                            v.seatCapacity >= (booking.passengerCount || 1)
                        );

                        const freeDrivers = drivers.filter(d =>
                            !busyData.busyDriverIds.includes(d.id) &&
                            d.status !== 'OFF_DUTY'
                        );

                        newMap[booking.id] = {
                            hasAvailableVehicle: freeVehicles.length > 0,
                            hasAvailableDriver: freeDrivers.length > 0
                        };
                    } catch {
                        // Nếu lỗi API, mặc định cho phép duyệt
                        newMap[booking.id] = { hasAvailableVehicle: true, hasAvailableDriver: true };
                    }
                })
            );

            setAvailabilityMap(prev => ({ ...prev, ...newMap }));
            fetchingRef.current = false;
        };

        checkAvailability();
    }, [bookings, vehicles, drivers]);

    const getFilteredBookings = () => {
        let filtered = bookings.filter(b =>
            b.status === BOOKING_STATUS.PENDING || b.status === BOOKING_STATUS.APPROVED
        );

        if (filter === 'approved') {
            filtered = filtered.filter(b => b.status === BOOKING_STATUS.APPROVED);
        } else if (filter === 'priority-urgent') {
            filtered = filtered.filter(b => b.priority === 'URGENT');
        } else if (filter === 'priority-high') {
            filtered = filtered.filter(b => b.priority === 'HIGH');
        } else if (filter === 'priority-normal') {
            filtered = filtered.filter(b => b.priority === 'NORMAL' || (!b.priority || (b.priority !== 'URGENT' && b.priority !== 'HIGH')));
        }

        const priorityOrder = { URGENT: 3, HIGH: 2, NORMAL: 1 };
        return filtered.sort((a, b) => {
            const timeDiff = new Date(a.startTime) - new Date(b.startTime);
            if (timeDiff !== 0) return timeDiff;
            return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
        });
    };

    const filteredBookings = getFilteredBookings();

    const handleApproveClick = (booking) => {
        setConfirmModal({
            isOpen: true,
            title: 'Xác nhận duyệt yêu cầu',
            message: `Bạn có chắc chắn muốn duyệt yêu cầu "${booking.title}" của ${booking.creator?.fullName || booking.leaderName || 'N/A'}?`,
            onConfirm: () => onApprove(booking.id),
            variant: 'success'
        });
    };

    const handleRejectClick = (booking) => {
        setConfirmModal({
            isOpen: true,
            title: 'Xác nhận từ chối',
            message: `Bạn có chắc chắn muốn từ chối yêu cầu "${booking.title}" của ${booking.creator?.fullName || booking.leaderName || 'N/A'}?`,
            onConfirm: () => onReject(booking.id),
            variant: 'danger'
        });
    };

    const handleAssignClick = (booking) => {
        setSelectedBooking(booking);
        setAssignModalOpen(true);
    };

    const handleAssignConfirm = async (vehicleId, driverId) => {
        await onAssign(selectedBooking.id, vehicleId, driverId);
        setAssignModalOpen(false);
        setSelectedBooking(null);
    };

    const getStatusInfo = (status) => {
        const statusMap = {
            [BOOKING_STATUS.PENDING]: { label: 'Chờ duyệt', icon: 'ri-time-line', class: 'status-pending' },
            [BOOKING_STATUS.APPROVED]: { label: 'Đã duyệt', icon: 'ri-checkbox-circle-line', class: 'status-approved' },
            [BOOKING_STATUS.ASSIGNED]: { label: 'Đã điều phối', icon: 'ri-car-line', class: 'status-dispatched' }
        };
        return statusMap[status] || statusMap[BOOKING_STATUS.PENDING];
    };

    const formatDateTime = (isoStr) => {
        if (!isoStr) return 'N/A';
        const d = new Date(isoStr);
        return d.toLocaleString('vi-VN', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="booking-request-list">
            <Row className="mb-4 align-items-center">
                <Col md={8}>
                    <h3 className="section-title mb-0">
                        Yêu cầu cần điều phối
                    </h3>
                </Col>
                <Col md={4}>
                    <Input
                        type="select"
                        value={filter}
                        onChange={(e) => { setFilter(e.target.value); setCurrentPage(1); }}
                        className="filter-select"
                    >
                        <option value="all">Tất cả</option>
                        <option value="approved">Đã duyệt</option>
                        <option value="priority-urgent">Ưu tiên khẩn cấp</option>
                        <option value="priority-high">Ưu tiên cao</option>
                        <option value="priority-normal">Ưu tiên bình thường</option>
                    </Input>
                </Col>
            </Row>

            {filteredBookings.length === 0 ? (
                <div className="empty-state">
                    <i className="ri-checkbox-circle-line empty-icon"></i>
                    <p className="empty-text">Không có yêu cầu chờ điều phối</p>
                </div>
            ) : (
                <>
                    <div className="booking-cards">
                        {filteredBookings
                            .slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
                            .map((booking) => {
                                const statusInfo = getStatusInfo(booking.status);
                                const priorityLevel = getPriorityLevel(booking.priority);

                                return (
                                    <div key={booking.id} className={`booking-card priority-${priorityLevel}`}>

                                        <div className="booking-card-header">
                                            <div className="booking-badges">
                                                <span className={`status-badge ${statusInfo.class}`}>
                                                    <i className={statusInfo.icon}></i>
                                                    {statusInfo.label}
                                                </span>
                                                <span className={`priority-badge priority-${priorityLevel}`}>
                                                    <i className="ri-flag-line"></i>
                                                    Ưu tiên: {getPriorityLabel(booking.priority)}
                                                </span>
                                            </div>
                                            <span className="booking-id">#{booking.code || booking.id}</span>
                                        </div>

                                        <div className="booking-card-content">
                                            <h4 className="booking-title">{booking.title}</h4>

                                            <Row className="booking-details">
                                                <Col md={4} className="detail-item">
                                                    <i className="ri-user-line detail-icon"></i>
                                                    <div>
                                                        <small className="detail-label">Người đặt</small>
                                                        <div className="detail-value">{booking.creator?.fullName || booking.leaderName || 'N/A'}</div>
                                                    </div>
                                                </Col>
                                                <Col md={4} className="detail-item">
                                                    <i className="ri-user-star-line detail-icon"></i>
                                                    <div>
                                                        <small className="detail-label">Trưởng đoàn</small>
                                                        <div className="detail-value">{booking.leaderName || 'N/A'}</div>
                                                    </div>
                                                </Col>
                                                <Col md={4} className="detail-item">
                                                    <i className="ri-group-line detail-icon"></i>
                                                    <div>
                                                        <small className="detail-label">Số người</small>
                                                        <div className="detail-value">{booking.passengerCount} người</div>
                                                    </div>
                                                </Col>
                                                <Col md={6} className="detail-item">
                                                    <i className="ri-calendar-line detail-icon"></i>
                                                    <div>
                                                        <small className="detail-label">Thời gian đi</small>
                                                        <div className="detail-value">{formatDateTime(booking.startTime)}</div>
                                                    </div>
                                                </Col>
                                                <Col md={6} className="detail-item">
                                                    <i className="ri-calendar-check-line detail-icon"></i>
                                                    <div>
                                                        <small className="detail-label">Thời gian về</small>
                                                        <div className="detail-value">{formatDateTime(booking.endTime)}</div>
                                                    </div>
                                                </Col>
                                                <Col xs={12} className="detail-item">
                                                    <i className="ri-map-pin-line detail-icon"></i>
                                                    <div className="flex-grow-1">
                                                        <small className="detail-label">Tuyến đường</small>
                                                        <div className="detail-value">
                                                            {booking.startLocation} <i className="ri-arrow-right-line mx-1"></i> {booking.endLocation}
                                                        </div>
                                                    </div>
                                                </Col>
                                                {booking.note && (
                                                    <Col xs={12} className="detail-item">
                                                        <i className="ri-message-3-line detail-icon"></i>
                                                        <div className="flex-grow-1">
                                                            <small className="detail-label">Ghi chú</small>
                                                            <div className="detail-value text-muted">{booking.note}</div>
                                                        </div>
                                                    </Col>
                                                )}
                                            </Row>
                                        </div>

                                        <div className="booking-card-actions">
                                            {booking.status === BOOKING_STATUS.PENDING && (() => {
                                                // Kiểm tra khi nhân viên chọn xe/tài xế "để sau"
                                                const needsCheck = !booking.vehicleId && !booking.driverId;
                                                const avail = availabilityMap[booking.id];
                                                // Disable nếu xe HOẶC tài xế không có sẵn
                                                const noneAvailable = needsCheck && avail &&
                                                    (!avail.hasAvailableVehicle || !avail.hasAvailableDriver);

                                                return (
                                                    <>
                                                        <Button
                                                            color={noneAvailable ? 'secondary' : 'success'}
                                                            size="sm"
                                                            onClick={noneAvailable ? undefined : () => handleApproveClick(booking)}
                                                            disabled={noneAvailable}
                                                            title={noneAvailable
                                                                ? (!avail.hasAvailableVehicle && !avail.hasAvailableDriver
                                                                    ? 'Không có xe và tài xế nào rảnh trong khung giờ này'
                                                                    : !avail.hasAvailableVehicle
                                                                        ? 'Không có xe nào phù hợp trong khung giờ này'
                                                                        : 'Không có tài xế nào rảnh trong khung giờ này')
                                                                : ''}
                                                            style={noneAvailable ? { cursor: 'not-allowed', opacity: 0.65 } : {}}
                                                        >
                                                            {noneAvailable ? (
                                                                <>
                                                                    <i className="ri-error-warning-line me-1"></i>
                                                                    Tất cả đều không sẵn sàng
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <i className="ri-checkbox-line me-1"></i>
                                                                    Duyệt
                                                                </>
                                                            )}
                                                        </Button>
                                                        <Button
                                                            color="danger"
                                                            size="sm"
                                                            onClick={() => handleRejectClick(booking)}
                                                        >
                                                            <i className="ri-close-line me-1"></i>
                                                            Từ chối
                                                        </Button>
                                                    </>
                                                );
                                            })()}
                                            {booking.status === BOOKING_STATUS.APPROVED && !booking.vehicleId && (
                                                <Button
                                                    color="primary"
                                                    size="sm"
                                                    onClick={() => handleAssignClick(booking)}
                                                >
                                                    <i className="ri-car-line me-1"></i>
                                                    Phân xe
                                                </Button>
                                            )}
                                            {booking.vehicleId && (
                                                <div className="assigned-info">
                                                    <i className="ri-check-double-line text-success me-1"></i>
                                                    <span className="text-success fw-bold">
                                                        Đã phân: {booking.vehicle?.plateNumber || booking.vehicleId}
                                                        {booking.driver?.user?.fullName && ` - ${booking.driver.user.fullName}`}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                    <Pagination
                        currentPage={currentPage}
                        totalItems={filteredBookings.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setCurrentPage}
                    />
                </>
            )}

            {selectedBooking && (
                <AssignmentModal
                    isOpen={assignModalOpen}
                    toggle={() => setAssignModalOpen(false)}
                    booking={selectedBooking}
                    vehicles={vehicles}
                    drivers={drivers}
                    onConfirm={handleAssignConfirm}
                />
            )}

            {confirmModal.isOpen && (
                <ConfirmModal
                    isOpen={confirmModal.isOpen}
                    toggle={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                    title={confirmModal.title}
                    message={confirmModal.message}
                    onConfirm={confirmModal.onConfirm || (() => { })}
                    variant={confirmModal.variant}
                />
            )}
        </div>
    );
};

BookingRequestList.propTypes = {
    bookings: PropTypes.array.isRequired,
    vehicles: PropTypes.array.isRequired,
    drivers: PropTypes.array.isRequired,
    onApprove: PropTypes.func.isRequired,
    onReject: PropTypes.func.isRequired,
    onAssign: PropTypes.func.isRequired,
    onUpdate: PropTypes.func
};

export default BookingRequestList;
