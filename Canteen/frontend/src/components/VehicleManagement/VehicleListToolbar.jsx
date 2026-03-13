import React from 'react';
import PropTypes from 'prop-types';

const VehicleListToolbar = ({
    searchTerm,
    onSearchChange,
    statusFilter,
    onStatusChange,
    typeFilter,
    onTypeChange,
    docExpiryFilter,
    onDocExpiryChange,
    vehicleTypes,
    onAddClick
}) => {
    const statusOptions = [
        { value: '', label: 'Tất cả trạng thái' },
        { value: 'available', label: 'Sẵn sàng' },
        { value: 'busy', label: 'Đang bận' },
        { value: 'maintenance', label: 'Bảo dưỡng' },
        { value: 'inactive', label: 'Ngưng hoạt động' }
    ];

    return (
        <div className="vm-toolbar">
            <div className="vm-toolbar-search">
                <div className="vm-search-box">
                    <i className="ri-search-line"></i>
                    <input
                        type="text"
                        placeholder="Tìm theo biển số hoặc tên xe..."
                        value={searchTerm}
                        onChange={(e) => onSearchChange(e.target.value)}
                    />
                </div>
            </div>

            <div className="vm-toolbar-filters">
                <select
                    className="vm-filter-select"
                    value={statusFilter}
                    onChange={(e) => onStatusChange(e.target.value)}
                >
                    {statusOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>

                <select
                    className="vm-filter-select"
                    value={typeFilter}
                    onChange={(e) => onTypeChange(e.target.value)}
                >
                    <option value="">Tất cả loại xe</option>
                    {vehicleTypes.map(type => (
                        <option key={type} value={type}>
                            {type}
                        </option>
                    ))}
                </select>

                <select
                    className="vm-filter-select"
                    value={docExpiryFilter || ''}
                    onChange={(e) => onDocExpiryChange(e.target.value)}
                >
                    <option value="">Tất cả giấy tờ</option>
                    <option value="expired">Hết hạn</option>
                    <option value="warning">Sắp hết hạn</option>
                    <option value="ok">OK</option>
                </select>

                <button className="vm-btn vm-btn-primary" onClick={onAddClick}>
                    <i className="ri-add-line"></i>
                    Thêm xe
                </button>
            </div>
        </div>
    );
};

VehicleListToolbar.propTypes = {
    searchTerm: PropTypes.string.isRequired,
    onSearchChange: PropTypes.func.isRequired,
    statusFilter: PropTypes.string.isRequired,
    onStatusChange: PropTypes.func.isRequired,
    typeFilter: PropTypes.string.isRequired,
    onTypeChange: PropTypes.func.isRequired,
    docExpiryFilter: PropTypes.string,
    onDocExpiryChange: PropTypes.func.isRequired,
    vehicleTypes: PropTypes.array.isRequired,
    onAddClick: PropTypes.func.isRequired
};

export default VehicleListToolbar;
