import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Button, Badge } from 'reactstrap';
import ConfirmModal from '../Common/ConfirmModal';
import dispatchService from '../../services/dispatchService';
import { useToast } from '../Common/ToastNotification';
import Pagination from '../Common/Pagination'; 
import './EmployeeBookingHistory.scss';

const STATUS = {
    PENDING: 'PENDING',
    APPROVED: 'APPROVED',
    ASSIGNED: 'ASSIGNED',
    ON_TRIP: 'ON_TRIP',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
    REJECTED: 'REJECTED'
};

const PAGE_SIZE = 10;

const EmployeeBookingHistory = ({ bookings = [], onEdit, onView, onCancel, onComplete }) => {
    const [filter, setFilter] = useState('all'); 
    const [currentPage, setCurrentPage] = useState(1);
    const [isExporting, setIsExporting] = useState(false);
    
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        bookingId: null
    });

    const [completeModal, setCompleteModal] = useState({
        isOpen: false,
        bookingId: null
    });

    const { toast } = useToast();

    const handleFilterChange = (newFilter) => {
        setFilter(newFilter);
        setCurrentPage(1); 
    };

    const getFilteredBookings = () => {
        let filtered = Array.isArray(bookings) ? bookings : [];

        if (filter === 'pending') {
            filtered = filtered.filter(b => b.status === STATUS.PENDING || b.status === STATUS.APPROVED);
        } else if (filter === 'active') {
            filtered = filtered.filter(b => b.status === STATUS.ASSIGNED || b.status === STATUS.ON_TRIP);
        } else if (filter === 'completed') {
            filtered = filtered.filter(b => b.status === STATUS.COMPLETED || b.status === STATUS.CANCELLED || b.status === STATUS.REJECTED);
        }

        return filtered.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
    };

    const handleCancelClick = (bookingId) => {
        setConfirmModal({ isOpen: true, bookingId });
    };

    const handleCancelConfirm = async () => {
        if (onCancel) {
            await onCancel(confirmModal.bookingId);
        }
        setConfirmModal({ isOpen: false, bookingId: null });
    };

    const handleCompleteClick = (booking) => {
        const now = new Date();
        const endTime = new Date(booking.endTime);

        if (now < endTime) {
            toast.warning('Chuyến đi chưa đến giờ kết thúc dự kiến, chưa thể hoàn thành!');
            return; 
        }

        setCompleteModal({ isOpen: true, bookingId: booking.id });
    };

    const handleCompleteConfirm = async () => {
        if (onComplete) {
            await onComplete(completeModal.bookingId);
        }
        setCompleteModal({ isOpen: false, bookingId: null });
    };

    const handleExport = async () => {
        try {
            setIsExporting(true);
            const fileBlob = await dispatchService.exportMyHistory();
            const url = window.URL.createObjectURL(fileBlob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `Lich_su_dat_xe_${new Date().toLocaleDateString('vi-VN').replace(/\//g, '-')}.csv`;
            
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            toast.success("Xuất dữ liệu thành công!");
        } catch (error) {
            console.error("Lỗi xuất file:", error);
            toast.error("Không thể xuất dữ liệu lúc này.");
        } finally {
            setIsExporting(false);
        }
    };

    const getStatusInfo = (status) => {
        const statusMap = {
            [STATUS.PENDING]: { label: 'Chờ duyệt', color: 'warning', icon: 'ri-time-line' },
            [STATUS.APPROVED]: { label: 'Đã duyệt', color: 'info', icon: 'ri-checkbox-circle-line' },
            [STATUS.ASSIGNED]: { label: 'Đã điều xe', color: 'primary', icon: 'ri-car-line' },
            [STATUS.ON_TRIP]: { label: 'Đang chạy', color: 'primary', icon: 'ri-road-map-line' },
            [STATUS.COMPLETED]: { label: 'Hoàn thành', color: 'success', icon: 'ri-check-double-line' },
            [STATUS.CANCELLED]: { label: 'Đã hủy', color: 'danger', icon: 'ri-close-circle-line' },
            [STATUS.REJECTED]: { label: 'Từ chối', color: 'danger', icon: 'ri-close-line' }
        };
        return statusMap[status] || { label: status, color: 'secondary', icon: 'ri-question-line' };
    };

    const getPriorityInfo = (priority) => {
        if (priority === 'URGENT') return { label: 'Khẩn cấp', color: 'danger' };
        if (priority === 'HIGH') return { label: 'Cao', color: 'warning' };
        return { label: 'Bình thường', color: 'secondary' };
    };

    const formatDate = (isoStr) => {
        if (!isoStr) return '';
        return new Date(isoStr).toLocaleDateString('vi-VN');
    };

    const formatTime = (isoStr) => {
        if (!isoStr) return '';
        return new Date(isoStr).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    };

    const filteredBookings = getFilteredBookings();
    const totalItems = filteredBookings.length;
    
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const paginatedBookings = filteredBookings.slice(startIndex, startIndex + PAGE_SIZE);

    return (
        <div className="employee-booking-history">
            <div className="history-header mb-3">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <div className="filter-buttons">
                        <Button color={filter === 'all' ? 'primary' : 'light'} size="sm" onClick={() => handleFilterChange('all')}>Tất cả</Button>
                        <Button color={filter === 'pending' ? 'primary' : 'light'} size="sm" onClick={() => handleFilterChange('pending')}>Chờ xử lý</Button>
                        <Button color={filter === 'active' ? 'primary' : 'light'} size="sm" onClick={() => handleFilterChange('active')}>Đang thực hiện</Button>
                        <Button color={filter === 'completed' ? 'primary' : 'light'} size="sm" onClick={() => handleFilterChange('completed')}>Đã xong</Button>
                    </div>
                    
                    <Button color="success" size="sm" onClick={handleExport} disabled={isExporting || bookings.length === 0}>
                        {isExporting ? <><i className="ri-loader-4-line ri-spin me-1"></i> Đang tải...</> : <><i className="ri-file-excel-2-line me-1"></i> Xuất Excel</>}
                    </Button>
                </div>
            </div>

            {totalItems === 0 ? (
                <div className="empty-state text-center p-5">
                    <i className="ri-inbox-line ri-3x text-muted"></i>
                    <p className="mt-2">Không tìm thấy yêu cầu nào</p>
                </div>
            ) : (
                <>
                    <div className="booking-list">
                        {paginatedBookings.map((booking) => {
                            const statusInfo = getStatusInfo(booking.status);
                            const priorityInfo = getPriorityInfo(booking.priority);

                            return (
                                <div key={booking.id} className="booking-card mb-3 p-3 border rounded shadow-sm">
                                    <div className="card-header d-flex justify-content-between align-items-start mb-3 border-0 bg-transparent p-0">
                                        <div className="header-info">
                                            <h5 className="mb-1 text-primary">
                                                {booking.title}
                                                {booking.priority && booking.priority !== 'NORMAL' && (
                                                    <Badge color={priorityInfo.color} pill className="ms-2 align-middle" style={{fontSize: '0.7rem'}}>
                                                        {priorityInfo.label}
                                                    </Badge>
                                                )}
                                            </h5>
                                            <small className="text-muted">Mã: {booking.code || `#${booking.id.substring(0,8)}`}</small>
                                        </div>
                                        <Badge color={statusInfo.color} className="p-2">
                                            <i className={`${statusInfo.icon} me-1`}></i>
                                            {statusInfo.label}
                                        </Badge>
                                    </div>

                                    <div className="card-body p-0">
                                        <div className="info-row mb-2">
                                            <i className="ri-calendar-line me-2 text-muted"></i>
                                            <span>
                                                {formatDate(booking.startTime)} {formatTime(booking.startTime)}
                                                {booking.endTime && ` → ${formatDate(booking.endTime)} ${formatTime(booking.endTime)}`}
                                            </span>
                                        </div>
                                        <div className="info-row mb-2">
                                            <i className="ri-map-pin-line me-2 text-muted"></i>
                                            <span>{booking.startLocation} → {booking.endLocation}</span>
                                        </div>

                                        {booking.stops && booking.stops.length > 0 && (
                                            <div className="info-row mb-2 ps-4">
                                                <div className="text-muted small mb-1">Điểm dừng trung gian:</div>
                                                {booking.stops.sort((a,b) => a.order - b.order).map((stop, idx) => (
                                                    <div key={idx} className="d-flex align-items-center mb-1">
                                                        <i className="ri-checkbox-blank-circle-fill me-2 text-info" style={{fontSize: '6px'}}></i>
                                                        <span className="small">{stop.address}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <div className="info-row mb-2">
                                            <i className="ri-group-line me-2 text-muted"></i>
                                            <span>{booking.passengerCount} người</span>
                                        </div>
                                        
                                        {booking.vehicle && (
                                            <div className="info-row mb-2">
                                                <i className="ri-car-line me-2 text-muted"></i>
                                                <span>{booking.vehicle.plateNumber} - {booking.vehicle.name}</span>
                                            </div>
                                        )}

                                        {booking.note && (
                                            <div className="info-row mt-2 p-2 bg-light rounded">
                                                <i className="ri-message-3-line me-2 text-muted"></i>
                                                <small className="text-muted fst-italic">{booking.note}</small>
                                            </div>
                                        )}
                                    </div>

                                    <div className="card-actions d-flex justify-content-end mt-3 gap-2">
                                        <Button color="outline-primary" size="sm" onClick={() => onView(booking)}>
                                            <i className="ri-eye-line me-1"></i> Chi tiết
                                        </Button>

                                        {booking.status === STATUS.PENDING && (
                                            <Button color="outline-info" size="sm" onClick={() => onEdit(booking)}>
                                                <i className="ri-pencil-line me-1"></i> Sửa
                                            </Button>
                                        )}

                                        {(booking.status === STATUS.ASSIGNED || booking.status === STATUS.ON_TRIP) && (
                                            <Button color="outline-success" size="sm" onClick={() => handleCompleteClick(booking)}>
                                                <i className="ri-check-double-line me-1"></i> Hoàn thành
                                            </Button>
                                        )}

                                        {(booking.status === STATUS.PENDING || booking.status === STATUS.APPROVED || booking.status === STATUS.ASSIGNED) && (
                                            <Button color="outline-danger" size="sm" onClick={() => handleCancelClick(booking.id)}>
                                                <i className="ri-close-line me-1"></i> Hủy
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-4">
                        <Pagination
                            currentPage={currentPage}
                            totalItems={totalItems}
                            pageSize={PAGE_SIZE}
                            onPageChange={(page) => setCurrentPage(page)}
                        />
                    </div>
                </>
            )}

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                toggle={() => setConfirmModal({ isOpen: false, bookingId: null })}
                title="Xác nhận hủy yêu cầu"
                message="Bạn có chắc chắn muốn hủy yêu cầu đặt xe này?"
                onConfirm={handleCancelConfirm}
                variant="danger"
                confirmText="Hủy yêu cầu"
            />

            <ConfirmModal
                isOpen={completeModal.isOpen}
                toggle={() => setCompleteModal({ isOpen: false, bookingId: null })}
                title="Xác nhận hoàn thành"
                message="Chuyến đi đã kết thúc tốt đẹp? Xác nhận hoàn thành đơn đặt xe này."
                onConfirm={handleCompleteConfirm}
                variant="success"
                confirmText="Đã hoàn thành"
            />
        </div>
    );
};

EmployeeBookingHistory.propTypes = {
    bookings: PropTypes.array,
    onEdit: PropTypes.func,
    onView: PropTypes.func,
    onCancel: PropTypes.func,
    onComplete: PropTypes.func
};

export default EmployeeBookingHistory;