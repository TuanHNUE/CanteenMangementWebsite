import React, { useState, useEffect, useCallback } from 'react';
import { Modal, ModalBody, Button } from 'reactstrap';
import mockRoomsService, { mockBookingsService, FACILITIES } from '../../services/mockRoomsService';
import './BookingFormModal.scss';

const TIME_SLOTS = [];
for (let hour = 7; hour <= 20; hour++) {
    for (const minute of [0, 30]) {
        if (hour === 20 && minute === 30) break;
        TIME_SLOTS.push(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
    }
}

const BookingFormModal = ({ isOpen, toggle, room, onSave }) => {
    const [allRooms, setAllRooms] = useState([]);
    const [selectedRoomId, setSelectedRoomId] = useState('');
    const [selectedRoom, setSelectedRoom] = useState(null);

    // Form fields
    const [title, setTitle] = useState('');
    const [organizer, setOrganizer] = useState('');
    const [date, setDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [participants, setParticipants] = useState(5);
    const [notes, setNotes] = useState('');

    const [dateBookings, setDateBookings] = useState([]);
    const [endTimeOptions, setEndTimeOptions] = useState([]);
    const [timeConflict, setTimeConflict] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        mockRoomsService.getAll({ limit: 100 }).then(res => {
            if (res.success) {
                setAllRooms(res.data.filter(r => r.isActive && r.status !== 'MAINTENANCE'));
            }
        });
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const today = new Date().toISOString().split('T')[0];
        setTitle('');
        setOrganizer('');
        setDate(today);
        setStartTime('');
        setEndTime('');
        setParticipants(room?.capacity || 5);
        setNotes('');
        setDateBookings([]);
        setEndTimeOptions([]);
        setTimeConflict(null);

        if (room) {
            setSelectedRoomId(room.roomId);
            setSelectedRoom(room);
        } else {
            setSelectedRoomId('');
            setSelectedRoom(null);
        }
    }, [isOpen, room]);

    useEffect(() => {
        if (!selectedRoomId) { setSelectedRoom(null); return; }
        const r = allRooms.find(r => r.roomId === selectedRoomId);
        setSelectedRoom(r || null);
    }, [selectedRoomId, allRooms]);

    const fetchDateBookings = useCallback(async (roomId, dateStr) => {
        if (!roomId || !dateStr) { setDateBookings([]); return; }
        try {
            const res = await mockBookingsService.getAll({ roomId, date: dateStr });
            if (res.success) {
                const approved = res.allDataForCalendar.filter(
                    b => b.status === 'APPROVED' && b.roomId === roomId
                );
                setDateBookings(approved);
            }
        } catch {
            setDateBookings([]);
        }
    }, []);

    useEffect(() => {
        fetchDateBookings(selectedRoomId, date);
        setStartTime('');
        setEndTime('');
        setEndTimeOptions([]);
        setTimeConflict(null);
    }, [selectedRoomId, date, fetchDateBookings]);

    const isSlotBooked = useCallback((slotTime) => {
        return dateBookings.some(
            b => slotTime >= b.startTime && slotTime < b.endTime
        );
    }, [dateBookings]);

    const handleStartTimeChange = (val) => {
        setStartTime(val);
        setEndTime('');
        setTimeConflict(null);

        if (!val) { setEndTimeOptions([]); return; }

        const startIdx = TIME_SLOTS.indexOf(val);
        const options = [];
        let blocked = false;

        for (let i = startIdx + 1; i < TIME_SLOTS.length; i++) {
            const t = TIME_SLOTS[i];
            if (!blocked && isSlotBooked(TIME_SLOTS[i - 1])) {
                blocked = true;
            }
            options.push({ time: t, disabled: blocked });
        }
        setEndTimeOptions(options);
    };

    const handleEndTimeChange = (val) => {
        setEndTime(val);
        if (!startTime || !val) { setTimeConflict(null); return; }

        const conflicts = dateBookings.filter(b =>
            (startTime >= b.startTime && startTime < b.endTime) ||
            (val > b.startTime && val <= b.endTime) ||
            (startTime <= b.startTime && val >= b.endTime)
        );
        setTimeConflict(conflicts.length > 0 ? conflicts : null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title || !selectedRoomId || !date || !startTime || !endTime || !organizer) return;
        if (timeConflict) return;

        setSubmitting(true);
        const bookingData = {
            title,
            roomId: selectedRoomId,
            date: new Date(date + 'T00:00:00').toISOString(),
            startTime,
            endTime,
            organizer,
            participants: Number(participants) || 1,
            notes,
        };

        const success = await onSave(bookingData);
        setSubmitting(false);
        if (success) toggle();
    };

    const today = new Date().toISOString().split('T')[0];
    const selectedRoomObj = selectedRoom || allRooms.find(r => r.roomId === selectedRoomId);

    return (
        <Modal
            isOpen={isOpen}
            toggle={toggle}
            size="lg"
            className="booking-form-modal"
            backdrop="static"
            centered
        >
            <ModalBody className="p-0">
                <div className="bfm-header">
                    <div className="bfm-header__icon">
                        <i className="ri-calendar-event-fill" />
                    </div>
                    <div className="bfm-header__text">
                        <h4>Đặt phòng họp</h4>
                        <p>Điền thông tin để tạo lịch họp mới</p>
                    </div>
                    <button className="bfm-header__close" onClick={toggle} type="button">
                        <i className="ri-close-line" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="bfm-body">
                    {!room && (
                        <div className="bfm-field">
                            <label className="bfm-label">
                                <i className="ri-building-2-line" /> Phòng họp <span>*</span>
                            </label>
                            <select
                                className="bfm-select"
                                value={selectedRoomId}
                                onChange={e => setSelectedRoomId(e.target.value)}
                                required
                            >
                                <option value="">-- Chọn phòng họp --</option>
                                {allRooms.map(r => (
                                    <option key={r.id} value={r.roomId}>
                                        {r.name} · {r.capacity} người · {r.location}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {selectedRoomObj && (
                        <div className="bfm-room-card">
                            <div className="bfm-room-card__left">
                                <div className="bfm-room-card__icon">
                                    <i className="ri-building-2-line" />
                                </div>
                                <div>
                                    <div className="bfm-room-card__name">{selectedRoomObj.name}</div>
                                    <div className="bfm-room-card__meta">
                                        <span><i className="ri-map-pin-line" /> {selectedRoomObj.location}</span>
                                        <span><i className="ri-group-line" /> Sức chứa: {selectedRoomObj.capacity} người</span>
                                    </div>
                                    {selectedRoomObj.facilities?.length > 0 && (
                                        <div className="bfm-room-card__facilities">
                                            {selectedRoomObj.facilities.slice(0, 4).map(fId => {
                                                const f = FACILITIES.find(x => x.id === fId);
                                                return f ? (
                                                    <span key={fId} className="bfm-chip">
                                                        <i className={f.icon} /> {f.name}
                                                    </span>
                                                ) : null;
                                            })}
                                            {selectedRoomObj.facilities.length > 4 && (
                                                <span className="bfm-chip bfm-chip--more">
                                                    +{selectedRoomObj.facilities.length - 4}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bfm-field">
                        <label className="bfm-label">
                            <i className="ri-file-text-line" /> Tiêu đề cuộc họp <span>*</span>
                        </label>
                        <input
                            className="bfm-input"
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="VD: Họp ban giám đốc, Sprint Planning..."
                            required
                        />
                    </div>

                    <div className="bfm-field">
                        <label className="bfm-label">
                            <i className="ri-user-line" /> Người tổ chức <span>*</span>
                        </label>
                        <input
                            className="bfm-input"
                            type="text"
                            value={organizer}
                            onChange={e => setOrganizer(e.target.value)}
                            placeholder="Tên người đặt phòng..."
                            required
                        />
                    </div>

                    <div className="bfm-field">
                        <label className="bfm-label">
                            <i className="ri-calendar-line" /> Ngày họp <span>*</span>
                        </label>
                        <input
                            className="bfm-input"
                            type="date"
                            value={date}
                            min={today}
                            onChange={e => setDate(e.target.value)}
                            required
                        />
                    </div>

                    {date && (
                        <div className="bfm-time-section">
                            <label className="bfm-label">
                                <i className="ri-time-line" /> Chọn giờ họp <span>*</span>
                            </label>
                            <div className="bfm-time-row">
                                <div className="bfm-time-col">
                                    <label className="bfm-sub-label">Giờ bắt đầu</label>
                                    <select
                                        className="bfm-select"
                                        value={startTime}
                                        onChange={e => handleStartTimeChange(e.target.value)}
                                        required
                                    >
                                        <option value="">Chọn giờ</option>
                                        {TIME_SLOTS.map(t => {
                                            const booked = isSlotBooked(t);
                                            return (
                                                <option key={t} value={t} disabled={booked}>
                                                    {t}{booked ? ' (Đã đặt)' : ''}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>

                                <div className="bfm-time-arrow">
                                    <i className="ri-arrow-right-line" />
                                </div>

                                <div className="bfm-time-col">
                                    <label className="bfm-sub-label">Giờ kết thúc</label>
                                    <select
                                        className="bfm-select"
                                        value={endTime}
                                        onChange={e => handleEndTimeChange(e.target.value)}
                                        required
                                        disabled={!startTime}
                                    >
                                        <option value="">Chọn giờ</option>
                                        {endTimeOptions.map(({ time, disabled }) => (
                                            <option key={time} value={time} disabled={disabled}>
                                                {time}{disabled ? ' (Trùng lịch)' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {startTime && endTime && !timeConflict && (
                                <div className="bfm-duration">
                                    <i className="ri-timer-line" />
                                    Thời lượng: {(() => {
                                        const [sh, sm] = startTime.split(':').map(Number);
                                        const [eh, em] = endTime.split(':').map(Number);
                                        const mins = (eh * 60 + em) - (sh * 60 + sm);
                                        return mins >= 60
                                            ? `${Math.floor(mins / 60)}h${mins % 60 > 0 ? ` ${mins % 60}p` : ''}`
                                            : `${mins} phút`;
                                    })()}
                                </div>
                            )}

                            {timeConflict && (
                                <div className="bfm-conflict">
                                    <i className="ri-error-warning-line" />
                                    <div>
                                        <div className="bfm-conflict__title">Trùng lịch!</div>
                                        <div className="bfm-conflict__detail">
                                            Trùng với: {timeConflict.map(b =>
                                                `${b.title} (${b.startTime}–${b.endTime})`
                                            ).join(', ')}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {dateBookings.length > 0 && (
                                <div className="bfm-booked-legend">
                                    <i className="ri-information-line" />
                                    <span>Lịch đã đặt trong ngày:</span>
                                    {dateBookings.map(b => (
                                        <span key={b.id} className="bfm-booked-chip">
                                            {b.startTime}–{b.endTime}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <div className="bfm-field">
                        <label className="bfm-label">
                            <i className="ri-group-line" /> Số người tham gia <span>*</span>
                        </label>
                        <input
                            className="bfm-input"
                            type="number"
                            value={participants}
                            onChange={e => setParticipants(e.target.value)}
                            min={1}
                            max={selectedRoomObj?.capacity || 999}
                            required
                        />
                        {selectedRoomObj && (
                            <div className="bfm-hint">
                                Tối đa {selectedRoomObj.capacity} người
                            </div>
                        )}
                    </div>

                    <div className="bfm-field">
                        <label className="bfm-label">
                            <i className="ri-chat-1-line" /> Ghi chú
                        </label>
                        <textarea
                            className="bfm-input bfm-textarea"
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Yêu cầu chuẩn bị thiết bị, teabreak, sắp xếp phòng..."
                        />
                    </div>

                    <div className="bfm-footer">
                        <Button type="button" color="light" onClick={toggle} className="bfm-btn bfm-btn--cancel">
                            Hủy bỏ
                        </Button>
                        <button
                            type="submit"
                            className="bfm-btn bfm-btn--submit"
                            disabled={submitting || !!timeConflict}
                        >
                            {submitting
                                ? <><span className="bfm-spinner" /> Đang xử lý...</>
                                : <><i className="ri-calendar-check-line" /> Xác nhận đặt phòng</>
                            }
                        </button>
                    </div>
                </form>
            </ModalBody>
        </Modal>
    );
};

export default BookingFormModal;
