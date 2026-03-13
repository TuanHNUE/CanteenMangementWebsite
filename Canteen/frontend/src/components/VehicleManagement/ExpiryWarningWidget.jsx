import React from 'react';
import PropTypes from 'prop-types';
import { getVehiclesByExpiryUrgency, getExpiryBadgeProps, formatDaysRemaining } from '../../utils/documentExpiry';

const ExpiryWarningWidget = ({ vehicles, documentsMap, onVehicleClick, onViewAllClick }) => {
    // Get top urgent vehicles
    const urgentVehicles = getVehiclesByExpiryUrgency(vehicles, documentsMap, 5);

    if (urgentVehicles.length === 0) {
        return null; // Don't show widget if no urgent vehicles
    }

    return (
        <div className="vm-expiry-widget">
            <div className="vm-expiry-widget-header">
                <div className="vm-expiry-widget-title">
                    <i className="ri-alarm-warning-line"></i>
                    <h3>Xe sắp hết hạn giấy tờ</h3>
                </div>
                <button
                    className="vm-btn vm-btn-secondary vm-btn-sm"
                    onClick={onViewAllClick}
                >
                    Xem tất cả
                    <i className="ri-arrow-right-line"></i>
                </button>
            </div>

            <div className="vm-expiry-widget-list">
                {urgentVehicles.map(vehicle => {
                    const { expiryStatus } = vehicle;
                    const badgeProps = getExpiryBadgeProps(expiryStatus.level);

                    return (
                        <div
                            key={vehicle.id}
                            className="vm-expiry-widget-item"
                            onClick={() => onVehicleClick(vehicle)}
                        >
                            <div className="vm-expiry-widget-item-info">
                                <div className="vm-expiry-widget-item-primary">
                                    <span className="vm-vehicle-name">{vehicle.name}</span>
                                    <span className="vm-vehicle-plate">{vehicle.plateNumber}</span>
                                </div>
                                <div className="vm-expiry-widget-item-details">
                                    {expiryStatus.details.slice(0, 2).map((detail, idx) => (
                                        <span key={idx} className="vm-expiry-detail">
                                            {detail.text}
                                        </span>
                                    ))}
                                    {expiryStatus.details.length > 2 && (
                                        <span className="vm-expiry-detail-more">
                                            +{expiryStatus.details.length - 2} khác
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="vm-expiry-widget-item-badge">
                                <span className={`vm-badge ${badgeProps.colorClass}`}>
                                    <i className={badgeProps.icon}></i>
                                    {badgeProps.text}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

ExpiryWarningWidget.propTypes = {
    vehicles: PropTypes.array.isRequired,
    documentsMap: PropTypes.object.isRequired,
    onVehicleClick: PropTypes.func.isRequired,
    onViewAllClick: PropTypes.func.isRequired
};

export default ExpiryWarningWidget;
