import React from 'react';
import PropTypes from 'prop-types';
import { FACILITIES, ROOM_STATUSES } from '../../services/mockRoomsService';
import './RoomTable.scss';

const RoomTable = ({ rooms, loading, onView, onEdit, onToggleActive, onToggleMaintenance, onBook }) => {
    const getStatusBadge = (room) => {
        if (!room.isActive) {
            return (
                <div className="room-card-status-circle room-card-status-circle--inactive">
                    <i className="ri-forbid-line" />
                    <span>Khóa</span>
                </div>
            );
        }
        const cfg = ROOM_STATUSES[room.status] || ROOM_STATUSES.AVAILABLE;
        return (
            <div className={`room-card-status-circle room-card-status-circle--${cfg.color}`}>
                <i className={cfg.icon} />
                <span>{cfg.label}</span>
            </div>
        );
    };

    const getFacilityChips = (facilityIds = []) =>
        facilityIds.map(id => {
            const f = FACILITIES.find(fac => fac.id === id);
            return f ? (
                <span key={id} className="room-card-facility-chip" title={f.name}>
                    <i className={f.icon} /> {f.name}
                </span>
            ) : null;
        });

    if (loading) {
        return (
            <div className="room-table-loading">
                <div className="room-table-loading__spinner" />
                <span>Đang tải dữ liệu...</span>
            </div>
        );
    }

    if (rooms.length === 0) {
        return (
            <div className="room-table-empty">
                <i className="ri-door-open-line" />
                <h4>Không tìm thấy phòng họp</h4>
                <p>Thử điều chỉnh bộ lọc hoặc thêm phòng mới</p>
            </div>
        );
    }

    return (
        <div className="room-card-grid">
            {rooms.map(room => (
                <div key={room.id} className={`room-card ${!room.isActive ? 'room-card--inactive' : ''}`}>
                    <div className="room-card__header">
                        <div className="room-card__title-box">
                            <h4 className="room-card__title" title={room.name}>{room.name}</h4>
                            <div className="room-card__location">
                                <i className="ri-map-pin-line" /> {room.location}
                            </div>
                        </div>
                        <div className="room-card__status-box">
                            {getStatusBadge(room)}
                        </div>
                    </div>

                    <div className="room-card__body">
                        <div className="room-card__capacity-box">
                            <i className="ri-group-line room-card__capacity-icon" />
                            <div>
                                <span className="room-card__capacity-label">Sức chứa</span>
                                <div className="room-card__capacity-value">{room.capacity} người</div>
                            </div>
                        </div>

                        <div className="room-card__features">
                            <span className="room-card__section-label">Tiện nghi:</span>
                            <div className="room-card__facilities-list">
                                {getFacilityChips(room.facilities)}
                            </div>
                        </div>

                        <div className="room-card__desc-box">
                            <span className="room-card__section-label">Mô tả:</span>
                            <div className="room-card__desc-text">
                                {room.description || 'Không có mô tả'}
                            </div>
                        </div>
                    </div>

                    <div className="room-card__footer">
                        <button className="room-card-btn room-card-btn--book" onClick={() => onBook && onBook(room)} disabled={!room.isActive || room.status !== 'AVAILABLE'}>
                            <i className="ri-calendar-event-line" /> Đặt phòng
                        </button>

                        <div className="room-card__actions-right">
                            <button
                                className="room-card-action-icon room-card-action-icon--view"
                                onClick={() => onView(room)}
                                title="Xem chi tiết"
                            >
                                <i className="ri-eye-line" />
                            </button>
                            <button
                                className="room-card-action-icon room-card-action-icon--edit"
                                onClick={() => onEdit(room)}
                                title="Chỉnh sửa"
                            >
                                <i className="ri-edit-line" />
                            </button>
                            <button
                                className={`room-card-action-icon ${room.status === 'MAINTENANCE'
                                    ? 'room-card-action-icon--maintenance-active'
                                    : 'room-card-action-icon--maintenance'
                                    }`}
                                onClick={() => onToggleMaintenance && onToggleMaintenance(room)}
                                title={room.status === 'MAINTENANCE' ? 'Kết thúc bảo trì' : 'Bảo trì'}
                                disabled={!room.isActive}
                            >
                                <i className="ri-tools-line" />
                            </button>
                            <button
                                className={`room-card-action-icon ${room.isActive ? 'room-card-action-icon--deactivate' : 'room-card-action-icon--activate'}`}
                                onClick={() => onToggleActive(room)}
                                title={room.isActive ? 'Ngưng hoạt động' : 'Kích hoạt'}
                            >
                                <i className={room.isActive ? 'ri-forbid-line' : 'ri-checkbox-circle-line'} />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

RoomTable.propTypes = {
    rooms: PropTypes.array.isRequired,
    loading: PropTypes.bool.isRequired,
    onView: PropTypes.func.isRequired,
    onEdit: PropTypes.func.isRequired,
    onToggleActive: PropTypes.func.isRequired,
    onToggleMaintenance: PropTypes.func,
    onBook: PropTypes.func
};

export default RoomTable;
