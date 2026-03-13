import React from 'react';
import PropTypes from 'prop-types';
import { BUILDINGS, FLOORS, ROOM_STATUSES } from '../../services/mockRoomsService';
import './RoomFilter.scss';

const CAPACITY_OPTIONS = [
    { value: '', label: 'Tất cả sức chứa' },
    { value: '5', label: '≤ 10 người' },
    { value: '10', label: '11 – 20 người' },
    { value: '20', label: '21 – 50 người' },
    { value: '50', label: '> 50 người' },
];

const RoomFilter = ({
    search,
    onSearch,
    building,
    onBuilding,
    floor,
    onFloor,
    capacity,
    onCapacity,
    status,
    onStatus,
    onReset,
    onAdd,
}) => {
    return (
        <div className="room-filter">
            <div className="room-filter__top">
                <div className="room-filter__search">
                    <i className="ri-search-line" />
                    <input
                        type="text"
                        placeholder="Tìm kiếm phòng họp..."
                        value={search}
                        onChange={e => onSearch(e.target.value)}
                    />
                </div>
                <div className="room-filter__actions">
                    <button className="room-filter__btn-reset" onClick={onReset} title="Làm mới bộ lọc">
                        <i className="ri-refresh-line" />
                        <span>Làm mới</span>
                    </button>
                </div>
            </div>

            <div className="room-filter__selects">
                <div className="room-filter__select-wrap">
                    <i className="ri-building-line" />
                    <select value={building} onChange={e => onBuilding(e.target.value)}>
                        <option value="">Tất cả tòa nhà</option>
                        {BUILDINGS.map(b => (
                            <option key={b} value={b}>{b}</option>
                        ))}
                    </select>
                </div>

                <div className="room-filter__select-wrap">
                    <i className="ri-hotel-line" />
                    <select value={floor} onChange={e => onFloor(e.target.value)}>
                        <option value="">Tất cả tầng</option>
                        {FLOORS.map(f => (
                            <option key={f} value={f}>{f}</option>
                        ))}
                    </select>
                </div>

                <div className="room-filter__select-wrap">
                    <i className="ri-group-line" />
                    <select value={capacity} onChange={e => onCapacity(e.target.value)}>
                        {CAPACITY_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>

                <div className="room-filter__select-wrap">
                    <i className="ri-checkbox-circle-line" />
                    <select value={status} onChange={e => onStatus(e.target.value)}>
                        <option value="">Tất cả trạng thái</option>
                        {Object.entries(ROOM_STATUSES).map(([key, val]) => (
                            <option key={key} value={key}>{val.label}</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );
};

RoomFilter.propTypes = {
    search: PropTypes.string.isRequired,
    onSearch: PropTypes.func.isRequired,
    building: PropTypes.string.isRequired,
    onBuilding: PropTypes.func.isRequired,
    floor: PropTypes.string.isRequired,
    onFloor: PropTypes.func.isRequired,
    capacity: PropTypes.string.isRequired,
    onCapacity: PropTypes.func.isRequired,
    status: PropTypes.string.isRequired,
    onStatus: PropTypes.func.isRequired,
    onReset: PropTypes.func.isRequired,
    onAdd: PropTypes.func.isRequired,
};

export default RoomFilter;
