import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { getVehicleExpiryStatus, getExpiryBadgeProps } from '../../utils/documentExpiry';

// BE status values: AVAILABLE, ON_TRIP, MAINTENANCE, UNAVAILABLE
const STATUS_MAP = {
    AVAILABLE: { label: 'Sẵn sàng', class: 'vm-badge-success' },
    ON_TRIP: { label: 'Đang chạy', class: 'vm-badge-info' },
    MAINTENANCE: { label: 'Bảo dưỡng', class: 'vm-badge-warning' },
    UNAVAILABLE: { label: 'Ngưng hoạt động', class: 'vm-badge-secondary' },
};

const VehicleTable = ({
    vehicles,
    documentsMap = {},
    loading,
    onViewDetail,
    onEdit,
    onDelete,
    onToggleActive
}) => {
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const getStatusBadge = (vehicle) => {
        if (!vehicle.isActive) {
            return <span className="vm-badge vm-badge-secondary" title="Xe đã bị vô hiệu hóa">
                <i className="ri-forbid-line"></i> Vô hiệu hóa
            </span>;
        }

        if (vehicle.status !== 'ON_TRIP' && vehicle.isBooked) {
            return <span className="vm-badge vm-badge-info" title="Xe đã được đặt lịch">Đã được đặt</span>;
        }

        const badge = STATUS_MAP[vehicle.status] || { label: vehicle.status, class: 'vm-badge-secondary' };
        return <span className={`vm-badge ${badge.class}`}>{badge.label}</span>;
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        try { return new Date(dateStr).toLocaleDateString('vi-VN'); } catch { return dateStr; }
    };

    if (loading) {
        return (
            <div className="vm-content-card">
                <div className="vm-loading">
                    <i className="ri-loader-4-line ri-spin"></i>
                    <span>Đang tải dữ liệu...</span>
                </div>
            </div>
        );
    }

    if (vehicles.length === 0) {
        return (
            <div className="vm-content-card">
                <div className="vm-empty-state">
                    <i className="ri-car-line"></i>
                    <h3>Không tìm thấy xe</h3>
                    <p>Không có xe nào phù hợp với bộ lọc hiện tại</p>
                </div>
            </div>
        );
    }

    const ExpiryBadge = ({ vehicleId }) => {
        const docs = documentsMap[vehicleId] || [];
        const expiryStatus = getVehicleExpiryStatus(docs);
        const badgeProps = getExpiryBadgeProps(expiryStatus.level);
        const tooltipText = expiryStatus.details.length > 0
            ? expiryStatus.details.map(d => d.text).join('; ')
            : 'Tất cả giấy tờ hợp lệ';
        return (
            <span className={`vm-badge ${badgeProps.colorClass}`} title={tooltipText}>
                <i className={badgeProps.icon}></i>
                {badgeProps.text}
            </span>
        );
    };

    // Mobile: Card view
    if (isMobile) {
        return (
            <div className="vm-card-list">
                {vehicles.map(vehicle => (
                    <div key={vehicle.id} className="vm-vehicle-card">
                        <div className="vm-vehicle-card-header">
                            <div>
                                <h4 className="vm-vehicle-name">{vehicle.name}</h4>
                                <p className="vm-vehicle-plate">{vehicle.plateNumber}</p>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {getStatusBadge(vehicle)}
                                <ExpiryBadge vehicleId={vehicle.id} />
                            </div>
                        </div>

                        <div className="vm-vehicle-card-body">
                            <div className="vm-vehicle-info">
                                <span className="vm-info-label">Loại xe:</span>
                                <span>{vehicle.type}</span>
                            </div>
                            <div className="vm-vehicle-info">
                                <span className="vm-info-label">Số chỗ:</span>
                                <span>{vehicle.seatCapacity} chỗ</span>
                            </div>
                            {vehicle.nextMaintenanceDate && (
                                <div className="vm-vehicle-info">
                                    <span className="vm-info-label">Bảo dưỡng tiếp:</span>
                                    <span>{formatDate(vehicle.nextMaintenanceDate)}</span>
                                </div>
                            )}
                        </div>

                        <div className="vm-vehicle-card-actions">
                            <button className="vm-btn vm-btn-sm vm-btn-secondary" onClick={() => onViewDetail(vehicle)}>
                                <i className="ri-eye-line"></i> Xem
                            </button>
                            <button className="vm-btn vm-btn-sm vm-btn-secondary" onClick={() => onEdit(vehicle)}>
                                <i className="ri-edit-line"></i> Sửa
                            </button>
                            <button
                                className="vm-btn vm-btn-sm vm-btn-secondary"
                                onClick={() => onToggleActive(vehicle)}
                                disabled={vehicle.isBooked}
                                title={vehicle.isBooked ? 'Xe đang được điều phối/trong chuyến, không thể thay đổi trạng thái' : (vehicle.isActive ? 'Vô hiệu hóa' : 'Kích hoạt')}
                            >
                                <i className={vehicle.isActive ? 'ri-close-line' : 'ri-check-line'}></i>
                                {vehicle.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
                            </button>
                            <button
                                className="vm-btn vm-btn-sm vm-btn-danger"
                                onClick={() => onDelete(vehicle)}
                                disabled={vehicle.isBooked}
                                title={vehicle.isBooked ? 'Xe đang được điều phối/trong chuyến, không thể xóa' : 'Xóa xe'}
                            >
                                <i className="ri-delete-bin-line"></i> Xóa
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    // Desktop: Table view
    return (
        <div className="vm-content-card">
            <div className="vm-table-wrapper">
                <table className="vm-table">
                    <thead>
                        <tr>
                            <th>Mã xe</th>
                            <th>Tên xe</th>
                            <th>Biển số</th>
                            <th>Loại</th>
                            <th>Số chỗ</th>
                            <th>Trạng thái</th>
                            <th>Giấy tờ</th>
                            <th>Bảo dưỡng gần nhất</th>
                            <th>Bảo dưỡng tiếp theo</th>
                            <th className="vm-table-actions-header">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vehicles.map(vehicle => (
                            <tr key={vehicle.id}>
                                <td className="vm-td-id">{vehicle.code}</td>
                                <td className="vm-td-bold">{vehicle.name}</td>
                                <td className="vm-td-plate">{vehicle.plateNumber}</td>
                                <td>{vehicle.type}</td>
                                <td className="vm-td-center">{vehicle.seatCapacity}</td>
                                <td>{getStatusBadge(vehicle)}</td>
                                <td><ExpiryBadge vehicleId={vehicle.id} /></td>
                                <td>{formatDate(vehicle.lastMaintenanceDate)}</td>
                                <td>{formatDate(vehicle.nextMaintenanceDate)}</td>
                                <td className="vm-table-actions">
                                    <button className="action-btn action-btn--view" onClick={() => onViewDetail(vehicle)} title="Xem chi tiết">
                                        <i className="ri-eye-line"></i>
                                    </button>
                                    <button className="action-btn action-btn--edit" onClick={() => onEdit(vehicle)} title="Sửa">
                                        <i className="ri-edit-line"></i>
                                    </button>
                                    <button
                                        className="action-btn action-btn--toggle"
                                        onClick={() => onToggleActive(vehicle)}
                                        disabled={vehicle.isBooked}
                                        title={vehicle.isBooked ? 'Xe đang được điều phối/trong chuyến, không thể thay đổi trạng thái' : (vehicle.isActive ? 'Vô hiệu hóa' : 'Kích hoạt')}
                                    >
                                        <i className={vehicle.isActive ? 'ri-close-line' : 'ri-check-line'}></i>
                                    </button>
                                    <button
                                        className="action-btn action-btn--delete"
                                        onClick={() => onDelete(vehicle)}
                                        disabled={vehicle.isBooked}
                                        title={vehicle.isBooked ? 'Xe đang được điều phối/trong chuyến, không thể xóa' : 'Xóa'}
                                    >
                                        <i className="ri-delete-bin-line"></i>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

VehicleTable.propTypes = {
    vehicles: PropTypes.array.isRequired,
    documentsMap: PropTypes.object,
    loading: PropTypes.bool.isRequired,
    onViewDetail: PropTypes.func.isRequired,
    onEdit: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
    onToggleActive: PropTypes.func.isRequired,
};

export default VehicleTable;
