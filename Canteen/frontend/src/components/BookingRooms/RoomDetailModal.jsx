import React from 'react';
import PropTypes from 'prop-types';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap';
import { FACILITIES, ROOM_STATUSES } from '../../services/mockRoomsService';
import './RoomDetailModal.scss';

const RoomDetailModal = ({ isOpen, toggle, room, onEdit }) => {
    if (!room) return null;

    const statusCfg = !room.isActive
        ? { label: 'Ngưng hoạt động', color: 'secondary', icon: 'ri-forbid-line' }
        : (ROOM_STATUSES[room.status] || ROOM_STATUSES.AVAILABLE);

    const formatDate = (iso) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleDateString('vi-VN');
    };

    const getFacilityDetail = (id) => FACILITIES.find(f => f.id === id);

    return (
        <Modal isOpen={isOpen} toggle={toggle} centered size="lg" className="room-detail-modal">
            <ModalHeader toggle={toggle} className="room-detail-modal__header">
                <i className="ri-door-open-line me-2" />
                Chi tiết phòng họp
            </ModalHeader>

            <ModalBody className="room-detail-modal__body">
                <div className="room-detail-hero">
                    <div className="room-detail-hero__info">
                        <div className="room-detail-hero__id">{room.roomId}</div>
                        <h3 className="room-detail-hero__name">{room.name}</h3>
                        <div className="room-detail-hero__location">
                            <i className="ri-map-pin-line" />
                            <span>{room.location || `${room.floor}, ${room.building}`}</span>
                        </div>
                    </div>
                    <div className="room-detail-hero__status">
                        <span className={`room-detail-badge room-detail-badge--${statusCfg.color}`}>
                            <i className={statusCfg.icon} /> {statusCfg.label}
                        </span>
                    </div>
                </div>

                <div className="room-detail-stats">
                    <div className="room-detail-stat">
                        <i className="ri-building-line" />
                        <div>
                            <div className="room-detail-stat__label">Tòa nhà</div>
                            <div className="room-detail-stat__value">{room.building}</div>
                        </div>
                    </div>
                    <div className="room-detail-stat">
                        <i className="ri-hotel-line" />
                        <div>
                            <div className="room-detail-stat__label">Tầng</div>
                            <div className="room-detail-stat__value">{room.floor}</div>
                        </div>
                    </div>
                    <div className="room-detail-stat room-detail-stat--highlight">
                        <i className="ri-group-line" />
                        <div>
                            <div className="room-detail-stat__label">Sức chứa</div>
                            <div className="room-detail-stat__value">{room.capacity} người</div>
                        </div>
                    </div>
                    <div className="room-detail-stat">
                        <i className="ri-calendar-line" />
                        <div>
                            <div className="room-detail-stat__label">Ngày tạo</div>
                            <div className="room-detail-stat__value">{formatDate(room.createdAt)}</div>
                        </div>
                    </div>
                </div>

                {room.facilities && room.facilities.length > 0 && (
                    <div className="room-detail-section">
                        <div className="room-detail-section__title">
                            <i className="ri-settings-3-line" /> Tiện nghi trang bị
                        </div>
                        <div className="room-detail-facilities">
                            {room.facilities.map(id => {
                                const f = getFacilityDetail(id);
                                if (!f) return null;
                                return (
                                    <div key={id} className="room-detail-facility">
                                        <i className={f.icon} />
                                        <span>{f.name}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {room.description && (
                    <div className="room-detail-section">
                        <div className="room-detail-section__title">
                            <i className="ri-file-text-line" /> Mô tả
                        </div>
                        <p className="room-detail-desc">{room.description}</p>
                    </div>
                )}
            </ModalBody>

            <ModalFooter className="room-detail-modal__footer">
                <Button color="secondary" outline onClick={toggle}>
                    Đóng
                </Button>
                <Button className="room-detail-modal__btn-edit" onClick={() => { toggle(); onEdit(room); }}>
                    <i className="ri-edit-line me-2" /> Chỉnh sửa
                </Button>
            </ModalFooter>
        </Modal>
    );
};

RoomDetailModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    room: PropTypes.object,
    onEdit: PropTypes.func.isRequired,
};

export default RoomDetailModal;
