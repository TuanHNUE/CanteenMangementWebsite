import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Button, Modal, ModalHeader, ModalBody, ButtonGroup, Badge } from 'reactstrap';
import './CalendarView.scss';

const infoGridStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px 16px',
    fontSize: '0.875rem',
};
const infoItemStyle = { display: 'flex', flexDirection: 'column', gap: 2 };
const infoLabelStyle = { color: '#6c757d', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.03em' };
const infoValueStyle = { color: '#212529', fontWeight: 500 };
const fullRowStyle = { gridColumn: '1 / -1' };

const STATUS = {
    PENDING: 'PENDING',
    APPROVED: 'APPROVED',
    ASSIGNED: 'ASSIGNED',
    ON_TRIP: 'ON_TRIP',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
    REJECTED: 'REJECTED'
};

const CalendarView = ({ bookings = [] }) => {
    const [viewMode, setViewMode] = useState('month');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);
    const [dayDetailModal, setDayDetailModal] = useState(false);

    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const days = [];

        for (let i = 0; i < firstDay.getDay(); i++) days.push(null);
        for (let i = 1; i <= lastDay.getDate(); i++) days.push(new Date(year, month, i));

        return days;
    };

    const getDaysInWeek = (date) => {
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - date.getDay());
        const days = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            days.push(d);
        }
        return days;
    };

    const getBookingsForDate = (date) => {
        if (!date) return [];
        return bookings.filter(b => {
            if (!b.startTime) return false;
            const bDate = new Date(b.startTime);
            return bDate.getDate() === date.getDate() &&
                bDate.getMonth() === date.getMonth() &&
                bDate.getFullYear() === date.getFullYear();
        });
    };

    const getDateStatusClass = (date) => {
        if (!date) return '';
        const dateBookings = getBookingsForDate(date);
        if (dateBookings.length === 0) return '';

        if (dateBookings.some(b => b.status === STATUS.ON_TRIP || b.status === STATUS.ASSIGNED)) return 'has-in-progress';
        if (dateBookings.some(b => b.status === STATUS.PENDING)) return 'has-pending';
        if (dateBookings.some(b => b.status === STATUS.COMPLETED)) return 'has-completed';

        return 'has-bookings';
    };

    const handleNavigate = (direction) => {
        const newDate = new Date(currentDate);
        if (viewMode === 'month') {
            newDate.setMonth(currentDate.getMonth() + direction);
        } else {
            newDate.setDate(currentDate.getDate() + (direction * 7));
        }
        setCurrentDate(newDate);
    };

    const handleDayClick = (date) => {
        if (!date) return;
        setSelectedDate(date);
        setDayDetailModal(true);
    };

    const formatTime = (isoStr) => {
        if (!isoStr) return '';
        return new Date(isoStr).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    };

    const getStatusInfo = (status) => {
        const map = {
            [STATUS.PENDING]: { label: 'Chờ duyệt', color: 'warning' },
            [STATUS.APPROVED]: { label: 'Đã duyệt', color: 'info' },
            [STATUS.ASSIGNED]: { label: 'Đã điều xe', color: 'primary' },
            [STATUS.ON_TRIP]: { label: 'Đang thực hiện', color: 'primary' },
            [STATUS.COMPLETED]: { label: 'Hoàn thành', color: 'success' },
            [STATUS.CANCELLED]: { label: 'Đã hủy', color: 'danger' },
            [STATUS.REJECTED]: { label: 'Từ chối', color: 'danger' }
        };
        return map[status] || { label: status, color: 'secondary' };
    };

    const days = viewMode === 'month' ? getDaysInMonth(currentDate) : getDaysInWeek(currentDate);
    const selectedDateBookings = selectedDate ? getBookingsForDate(selectedDate) : [];

    return (
        <div className="calendar-view p-3 bg-white rounded shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="mb-0 text-primary fw-bold">
                        {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                    </h4>
                    {viewMode === 'week' && <small className="text-muted">Chế độ xem tuần</small>}
                </div>

                <div className="d-flex gap-2">
                    <ButtonGroup size="sm">
                        <Button color="outline-primary" active={viewMode === 'month'} onClick={() => setViewMode('month')}>Tháng</Button>
                        <Button color="outline-primary" active={viewMode === 'week'} onClick={() => setViewMode('week')}>Tuần</Button>
                    </ButtonGroup>

                    <ButtonGroup size="sm">
                        <Button color="light" onClick={() => handleNavigate(-1)}><i className="ri-arrow-left-s-line"></i></Button>
                        <Button color="light" onClick={() => setCurrentDate(new Date())}>Hôm nay</Button>
                        <Button color="light" onClick={() => handleNavigate(1)}><i className="ri-arrow-right-s-line"></i></Button>
                    </ButtonGroup>
                </div>
            </div>

            <div className="calendar-legend d-flex gap-4 mb-3 small fw-bold">
                <div className="d-flex align-items-center"><span className="dot bg-warning me-2"></span> Chờ duyệt</div>
                <div className="d-flex align-items-center"><span className="dot bg-primary me-2"></span> Đang thực hiện</div>
                <div className="d-flex align-items-center"><span className="dot bg-success me-2"></span> Hoàn thành</div>
                <div className="d-flex align-items-center"><span className="dot bg-danger me-2"></span> Từ chối</div>
            </div>

            <div className={`calendar-grid ${viewMode}`}>
                {dayNames.map(day => <div key={day} className="grid-header text-muted fw-bold">{day}</div>)}

                {days.map((date, index) => {
                    const isToday = date && date.toDateString() === new Date().toDateString();
                    const dateBookings = getBookingsForDate(date);

                    return (
                        <div
                            key={index}
                            className={`grid-cell ${!date ? 'empty' : ''} ${isToday ? 'today' : ''} ${getDateStatusClass(date)}`}
                            onClick={() => handleDayClick(date)}
                        >
                            {date && (
                                <>
                                    <div className="d-flex justify-content-between align-items-center w-100">
                                        <span className="day-num">{date.getDate()}</span>

                                        {dateBookings.length > 0 && <span className="badge bg-light text-dark border">{dateBookings.length}</span>}
                                    </div>

                                    <div className="booking-dots mt-1">
                                        {dateBookings.slice(0, 3).map((b, i) => (
                                            <div
                                                key={i}
                                                className={`mini-event bg-${getStatusInfo(b.status).color}`}
                                                title={b.title}
                                            ></div>
                                        ))}
                                        {dateBookings.length > 3 && <small className="text-muted" style={{ fontSize: '10px' }}>+{dateBookings.length - 3} chuyến</small>}
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>

            <Modal isOpen={dayDetailModal} toggle={() => setDayDetailModal(false)} centered size="lg">
                <ModalHeader toggle={() => setDayDetailModal(false)}>
                    <i className="ri-calendar-todo-line me-2 text-primary"></i>
                    Lịch trình ngày {selectedDate?.toLocaleDateString('vi-VN')}
                </ModalHeader>
                <ModalBody className="p-0">
                    {selectedDateBookings.length === 0 ? (
                        <div className="p-4 text-center text-muted">Không có chuyến đi nào trong ngày này.</div>
                    ) : (
                        <div className="list-group list-group-flush">
                            {selectedDateBookings
                                .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
                                .map((booking, idx) => {
                                    const statusInfo = getStatusInfo(booking.status);
                                    const startDt = booking.startTime ? new Date(booking.startTime) : null;
                                    const endDt = booking.endTime ? new Date(booking.endTime) : null;
                                    const fmtDateTime = (dt) => dt
                                        ? dt.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })
                                        : '—';
                                    return (
                                        <div key={booking.id} className="list-group-item p-3 border-bottom">

                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                                                    #{idx + 1} &nbsp;·&nbsp; <strong>{booking.code || booking.id}</strong>
                                                </span>
                                                <Badge color={statusInfo.color} className="px-2 py-1 rounded-pill">
                                                    {statusInfo.label}
                                                </Badge>
                                            </div>

                                            <div style={infoGridStyle}>

                                                <div style={{ ...infoItemStyle, ...fullRowStyle }}>
                                                    <span style={infoLabelStyle}><i className="ri-file-text-line me-1"></i>Mục đích</span>
                                                    <span style={{ ...infoValueStyle, fontWeight: 600, color: '#0d6efd' }}>{booking.title || '—'}</span>
                                                </div>

                                                <div style={infoItemStyle}>
                                                    <span style={infoLabelStyle}><i className="ri-user-line me-1"></i>Người đặt</span>
                                                    <span style={infoValueStyle}>{booking.creator?.fullName || '—'}</span>
                                                </div>

                                                <div style={infoItemStyle}>
                                                    <span style={infoLabelStyle}><i className="ri-shield-user-line me-1"></i>Trưởng đoàn</span>
                                                    <span style={infoValueStyle}>{booking.leaderName || '—'}</span>
                                                </div>

                                                <div style={infoItemStyle}>
                                                    <span style={infoLabelStyle}><i className="ri-group-line me-1"></i>Số người</span>
                                                    <span style={infoValueStyle}>{booking.passengerCount ?? '—'} người</span>
                                                </div>

                                                <div style={infoItemStyle}>
                                                    <span style={infoLabelStyle}><i className="ri-time-line me-1"></i>Thời gian đi</span>
                                                    <span style={infoValueStyle}>{fmtDateTime(startDt)}</span>
                                                </div>

                                                <div style={infoItemStyle}>
                                                    <span style={infoLabelStyle}><i className="ri-time-line me-1"></i>Thời gian về</span>
                                                    <span style={infoValueStyle}>{fmtDateTime(endDt)}</span>
                                                </div>

                                                <div style={{ ...infoItemStyle, ...fullRowStyle }}>
                                                    <span style={infoLabelStyle}><i className="ri-map-pin-line me-1"></i>Tuyến đường</span>
                                                    <span style={infoValueStyle}>
                                                        {booking.startLocation || '—'} &nbsp;→&nbsp; {booking.endLocation || '—'}
                                                    </span>
                                                </div>

                                                <div style={{ ...infoItemStyle, ...fullRowStyle }}>
                                                    <span style={infoLabelStyle}><i className="ri-sticky-note-line me-1"></i>Ghi chú</span>
                                                    <span style={{ ...infoValueStyle, fontStyle: booking.note ? 'normal' : 'italic', color: booking.note ? '#212529' : '#adb5bd' }}>
                                                        {booking.note || 'Không có ghi chú'}
                                                    </span>
                                                </div>

                                                {booking.vehicle && (
                                                    <div style={infoItemStyle}>
                                                        <span style={infoLabelStyle}><i className="ri-car-line me-1"></i>Xe</span>
                                                        <span style={infoValueStyle}>{booking.vehicle.plateNumber}</span>
                                                    </div>
                                                )}
                                                {booking.driver && (
                                                    <div style={infoItemStyle}>
                                                        <span style={infoLabelStyle}><i className="ri-steering-2-line me-1"></i>Tài xế</span>
                                                        <span style={infoValueStyle}>{booking.driver.user?.fullName || '—'}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    )}
                </ModalBody>
            </Modal>
        </div>
    );
};

CalendarView.propTypes = {
    bookings: PropTypes.array.isRequired
};

export default CalendarView;