import React from 'react';
import PropTypes from 'prop-types';
import './RoomStats.scss';

const STAT_ITEMS = [
    { key: 'total', label: 'Tổng phòng', icon: 'ri-door-open-line', gradient: 'gradient-blue' },
    { key: 'available', label: 'Phòng trống', icon: 'ri-checkbox-circle-line', gradient: 'gradient-green' },
    { key: 'occupied', label: 'Đang sử dụng', icon: 'ri-error-warning-line', gradient: 'gradient-orange' },
    { key: 'maintenance', label: 'Bảo trì', icon: 'ri-tools-line', gradient: 'gradient-yellow' },
    { key: 'inactive', label: 'Ngưng hoạt động', icon: 'ri-forbid-line', gradient: 'gradient-grey' },
];

const RoomStats = ({ stats }) => (
    <div className="room-stats">
        {STAT_ITEMS.map(item => (
            <div key={item.key} className={`room-stat-card ${item.gradient}`}>
                <div className="room-stat-card__content">
                    <div>
                        <p className="room-stat-card__label">{item.label}</p>
                        <p className="room-stat-card__value">{stats[item.key] ?? 0}</p>
                    </div>
                    <div className="room-stat-card__icon">
                        <i className={item.icon} />
                    </div>
                </div>
            </div>
        ))}
    </div>
);

RoomStats.propTypes = {
    stats: PropTypes.shape({
        total: PropTypes.number,
        available: PropTypes.number,
        occupied: PropTypes.number,
        maintenance: PropTypes.number,
        inactive: PropTypes.number,
    }).isRequired,
};

export default RoomStats;
