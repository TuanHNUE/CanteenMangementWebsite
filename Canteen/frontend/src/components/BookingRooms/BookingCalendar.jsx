import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardBody, Button } from 'reactstrap';
import classnames from 'classnames';
import mockRoomsService, { mockBookingsService } from '../../services/mockRoomsService';
import { useToast } from '../Common/ToastNotification';
import './BookingTabs.scss';

const BookingCalendar = ({ onBookRoom, onViewBooking, onUpdateStatus, onDeleteBooking, refreshTrigger }) => {
    const { toast } = useToast();
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDateStr, setSelectedDateStr] = useState(new Date().toISOString().split('T')[0]);
    const [bookings, setBookings] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, [refreshTrigger]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [bRes, rRes] = await Promise.all([
                mockBookingsService.getAll({}),
                mockRoomsService.getAll({ limit: 100 })
            ]);
            if (bRes.success) setBookings(bRes.allDataForCalendar || bRes.data);
            if (rRes.success) setRooms(rRes.data);
        } catch (error) {
            toast.error('Lỗi khi tải dữ liệu lịch');
        } finally {
            setLoading(false);
        }
    };

    const calendarDays = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const prevLastDay = new Date(year, month, 0);

        const firstDayOfWeek = firstDay.getDay(); // 0 is Sunday
        const lastDate = lastDay.getDate();
        const prevLastDate = prevLastDay.getDate();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const bookingDates = new Set(
            bookings.filter(b => b.status === 'APPROVED').map(b => new Date(b.date).toISOString().split('T')[0])
        );

        let days = [];

        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            const d = new Date(year, month - 1, prevLastDate - i);
            days.push({
                date: d,
                dateStr: d.toISOString().split('T')[0],
                isOtherMonth: true,
                isPast: d < today,
                isToday: false,
                hasBookings: false
            });
        }

        for (let i = 1; i <= lastDate; i++) {
            const d = new Date(year, month, i);
            d.setHours(0, 0, 0, 0);
            const dateStr = d.toISOString().split('T')[0];
            days.push({
                date: d,
                dateStr: dateStr,
                isOtherMonth: false,
                isPast: d < today,
                isToday: d.getTime() === today.getTime(),
                hasBookings: bookingDates.has(dateStr)
            });
        }

        const remainingCells = 42 - days.length;
        for (let i = 1; i <= remainingCells; i++) {
            const d = new Date(year, month + 1, i);
            days.push({
                date: d,
                dateStr: d.toISOString().split('T')[0],
                isOtherMonth: true,
                isPast: false,
                isToday: false,
                hasBookings: false
            });
        }

        return days;
    }, [currentMonth, bookings]);

    const prevMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    };

    const monthNames = [
        'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
    ];

    const dayBookings = useMemo(() => {
        return bookings
            .filter(b => {
                const bDateStr = new Date(b.date).toISOString().split('T')[0];
                return bDateStr === selectedDateStr;
            })
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
    }, [bookings, selectedDateStr]);

    const formatDate = (isoString) => {
        const date = new Date(isoString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const getDayOfWeek = (isoString) => {
        const date = new Date(isoString);
        const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
        return days[date.getDay()];
    };

    const getStatusConfig = (status) => {
        switch (status) {
            case 'APPROVED': return { class: 'status-approved', label: 'Đã duyệt', icon: 'ri-checkbox-circle-fill' };
            case 'REJECTED': return { class: 'status-rejected', label: 'Từ chối', icon: 'ri-close-circle-fill' };
            default: return { class: 'status-pending', label: 'Chờ duyệt', icon: 'ri-time-fill' };
        }
    };

    return (
        <div className="booking-calendar-wrapper">
            <div className="row g-4">
                <div className="col-lg-5">
                    <Card className="calendar-grid-card shadow-sm border-0 h-100">
                        <CardBody className="p-4">
                            <div className="d-flex align-items-center justify-content-between mb-4">
                                <Button color="light" className="btn-icon" onClick={prevMonth}>
                                    <i className="ri-arrow-left-s-line fs-5"></i>
                                </Button>
                                <h4 className="mb-0 fw-bold">{`${monthNames[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`}</h4>
                                <Button color="light" className="btn-icon" onClick={nextMonth}>
                                    <i className="ri-arrow-right-s-line fs-5"></i>
                                </Button>
                            </div>

                            <div className="calendar-weekdays mb-2">
                                <div className="calendar-weekday text-danger">CN</div>
                                <div className="calendar-weekday">T2</div>
                                <div className="calendar-weekday">T3</div>
                                <div className="calendar-weekday">T4</div>
                                <div className="calendar-weekday">T5</div>
                                <div className="calendar-weekday">T6</div>
                                <div className="calendar-weekday text-primary">T7</div>
                            </div>

                            <div className="calendar-days-grid">
                                {calendarDays.map((day, idx) => (
                                    <div
                                        key={idx}
                                        className={classnames('calendar-day-cell', {
                                            'other-month': day.isOtherMonth,
                                            'disabled': day.isPast,
                                            'today': day.isToday,
                                            'selected': selectedDateStr === day.dateStr,
                                            'has-bookings': day.hasBookings
                                        })}
                                        onClick={() => setSelectedDateStr(day.dateStr)}
                                    >
                                        {day.date.getDate()}
                                    </div>
                                ))}
                            </div>
                        </CardBody>
                    </Card>
                </div>

                <div className="col-lg-7">
                    <div className="selected-date-info mb-4 p-4 rounded-3 d-flex justify-content-between align-items-center">
                        <div>
                            <h3 className="fw-bold mb-1">{getDayOfWeek(selectedDateStr)}</h3>
                            <p className="text-muted mb-0 fs-5">{formatDate(selectedDateStr)}</p>
                        </div>
                        <div className="text-end">
                            <h2 className="text-primary fw-bold mb-0">{dayBookings.length}</h2>
                            <span className="text-muted small">lịch đặt</span>
                        </div>
                    </div>

                    <div className="day-bookings-list">
                        {loading && (
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary" role="status"></div>
                                <p className="mt-2 text-muted">Đang tải...</p>
                            </div>
                        )}

                        {!loading && dayBookings.length === 0 && (
                            <div className="text-center py-5 bg-white rounded-3 shadow-sm">
                                <i className="ri-calendar-close-line display-1 text-muted mb-3 opacity-50"></i>
                                <h5>Chưa có lịch đặt phòng</h5>
                                <p className="text-muted">Ngày này chưa có lượt đặt phòng nào.</p>
                                <Button
                                    color="primary"
                                    className="btn-rounded mt-2 bg-gradient"
                                    onClick={() => onBookRoom && onBookRoom(null, null)}
                                >
                                    <i className="ri-add-line me-1"></i> Đặt lịch ngay
                                </Button>
                            </div>
                        )}

                        {!loading && dayBookings.map(booking => {
                            const room = rooms.find(r => r.roomId === booking.roomId);
                            const roomName = room ? room.name : 'Không xác định';
                            const status = getStatusConfig(booking.status);

                            return (
                                <Card key={booking.id} className="booking-item-card border-0 mb-3 shadow-sm">
                                    <CardBody className="p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-3">
                                            <div>
                                                <h5 className="fw-bold mb-1">{booking.title}</h5>
                                                <div className="d-flex align-items-center text-primary mb-2">
                                                    <i className="ri-door-open-line me-1"></i>
                                                    <span className="fw-semibold">{roomName}</span>
                                                </div>
                                                <div className="d-flex align-items-center text-muted small">
                                                    <i className="ri-user-line me-1"></i> {booking.organizer}
                                                    <span className="mx-2">•</span>
                                                    <i className="ri-group-line me-1"></i> {booking.participants} người
                                                </div>
                                            </div>
                                            <span className={`booking-status-badge ${status.class}`}>
                                                <i className={`${status.icon} me-1`}></i> {status.label}
                                            </span>
                                        </div>

                                        <div className="booking-time-block d-flex align-items-center px-4 py-3 rounded-3 mb-3">
                                            <div className="d-flex align-items-center text-dark fw-bold">
                                                <i className="ri-time-line text-primary me-2"></i> {booking.startTime}
                                            </div>
                                            <i className="ri-arrow-right-line text-muted mx-3"></i>
                                            <div className="d-flex align-items-center text-dark fw-bold">
                                                <i className="ri-time-line text-primary me-2"></i> {booking.endTime}
                                            </div>
                                        </div>

                                        {booking.notes && (
                                            <div className="booking-notes p-3 rounded-2 bg-light mb-4 text-muted small">
                                                <span className="fw-bold d-block mb-1 text-uppercase" style={{ fontSize: '11px' }}>Ghi chú:</span>
                                                {booking.notes}
                                            </div>
                                        )}

                                        <div className="d-flex gap-2 border-top pt-3">
                                            {booking.status === 'PENDING' && (
                                                <>
                                                    <Button color="success" outline onClick={() => onUpdateStatus(booking, 'APPROVED')}>
                                                        <i className="ri-check-line me-1"></i> Duyệt
                                                    </Button>
                                                    <Button color="danger" outline onClick={() => onUpdateStatus(booking, 'REJECTED')}>
                                                        <i className="ri-close-line me-1"></i> Từ chối
                                                    </Button>
                                                </>
                                            )}
                                            <Button color="light" className="text-primary" onClick={() => onViewBooking(booking)}>
                                                <i className="ri-eye-line"></i>
                                            </Button>
                                            <Button color="light" className="text-danger" onClick={() => onDeleteBooking(booking)}>
                                                <i className="ri-delete-bin-line"></i>
                                            </Button>
                                        </div>
                                    </CardBody>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingCalendar;
