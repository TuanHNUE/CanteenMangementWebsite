import React, { useState } from 'react';
import Drawer from '../Common/Drawer';
import PropTypes from 'prop-types';
import DocumentsTab from './DocumentsTab';

const STATUS_LABEL = {
    AVAILABLE: 'Sẵn sàng',
    ON_TRIP: 'Đang chạy',
    MAINTENANCE: 'Bảo dưỡng',
    UNAVAILABLE: 'Ngưng hoạt động',
};

const VehicleDetailDrawer = ({ isOpen, onClose, vehicle, onEdit, onReload }) => {
    const [activeTab, setActiveTab] = useState('info');

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        try { return new Date(dateStr).toLocaleDateString('vi-VN'); } catch { return dateStr; }
    };

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title={`Chi tiết xe: ${vehicle.name}`}
            width="600px"
        >
            <div className="vm-detail-tabs">
                <button
                    className={`vm-detail-tab ${activeTab === 'info' ? 'active' : ''}`}
                    onClick={() => setActiveTab('info')}
                >
                    <i className="ri-information-line"></i>
                    Thông tin xe
                </button>
                <button
                    className={`vm-detail-tab ${activeTab === 'documents' ? 'active' : ''}`}
                    onClick={() => setActiveTab('documents')}
                >
                    <i className="ri-file-list-3-line"></i>
                    Giấy tờ
                </button>
            </div>

            <div className="vm-detail-content">
                {activeTab === 'info' && (
                    <div className="vm-info-section">
                        <div className="vm-info-actions">
                            <button className="vm-btn vm-btn-primary vm-btn-sm" onClick={onEdit}>
                                <i className="ri-edit-line"></i>
                                Chỉnh sửa
                            </button>
                        </div>

                        <div className="vm-info-group">
                            <h3>Thông tin cơ bản</h3>
                            <div className="vm-info-grid">
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Mã xe</span>
                                    <span className="vm-info-value">{vehicle.code}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Tên xe</span>
                                    <span className="vm-info-value">{vehicle.name}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Biển số</span>
                                    <span className="vm-info-value vm-plate">{vehicle.plateNumber}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Loại xe</span>
                                    <span className="vm-info-value">{vehicle.type}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Số chỗ ngồi</span>
                                    <span className="vm-info-value">{vehicle.seatCapacity} chỗ</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Trạng thái</span>
                                    <span className="vm-info-value">
                                        {!vehicle.isActive ? 'Vô hiệu hóa' : (vehicle.status !== 'ON_TRIP' && vehicle.isBooked) ? 'Đã được đặt' : (STATUS_LABEL[vehicle.status] || vehicle.status)}
                                    </span>
                                </div>
                                {vehicle.currentLocation && (
                                    <div className="vm-info-item">
                                        <span className="vm-info-label">Vị trí hiện tại</span>
                                        <span className="vm-info-value">{vehicle.currentLocation}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="vm-info-group">
                            <h3>Thông tin chi tiết</h3>
                            <div className="vm-info-grid">
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Năm sản xuất</span>
                                    <span className="vm-info-value">{vehicle.yearOfManufacture || '-'}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Màu sắc</span>
                                    <span className="vm-info-value">{vehicle.color || '-'}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Loại nhiên liệu</span>
                                    <span className="vm-info-value">{vehicle.fuelType || '-'}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Hạn bảo hiểm</span>
                                    <span className="vm-info-value">{formatDate(vehicle.insuranceExpiry)}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Hạn đăng kiểm</span>
                                    <span className="vm-info-value">{formatDate(vehicle.registrationExpiry)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="vm-info-group">
                            <h3>Bảo dưỡng</h3>
                            <div className="vm-info-grid">
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Bảo dưỡng gần nhất</span>
                                    <span className="vm-info-value">{formatDate(vehicle.lastMaintenanceDate)}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Bảo dưỡng tiếp theo</span>
                                    <span className="vm-info-value">{formatDate(vehicle.nextMaintenanceDate)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="vm-info-group">
                            <h3>Thông tin hệ thống</h3>
                            <div className="vm-info-grid">
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Ngày tạo</span>
                                    <span className="vm-info-value">{formatDate(vehicle.createdAt)}</span>
                                </div>
                                <div className="vm-info-item">
                                    <span className="vm-info-label">Cập nhật cuối</span>
                                    <span className="vm-info-value">{formatDate(vehicle.updatedAt)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'documents' && (
                    <DocumentsTab
                        vehicleId={vehicle.id}
                        vehicleName={vehicle.name}
                    />
                )}
            </div>
        </Drawer>
    );
};

VehicleDetailDrawer.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    vehicle: PropTypes.object.isRequired,
    onEdit: PropTypes.func.isRequired,
    onReload: PropTypes.func.isRequired,
};

export default VehicleDetailDrawer;
