import React from 'react';
import { Table, Badge } from 'reactstrap';
import './WarehouseTable.css';

const WarehouseTable = ({ warehouses, onEdit, onDelete, onViewStock }) => {
    const getStatusBadge = (status) => {
        switch (status) {
            case 'active':
                return <Badge color="success" className="px-3 py-2 rounded-pill">Đang hoạt động</Badge>;
            case 'inactive':
                return <Badge color="danger" className="px-3 py-2 rounded-pill">Ngừng hoạt động</Badge>;
            case 'maintenance':
                return <Badge color="warning" text="dark" className="px-3 py-2 rounded-pill">Đang bảo trì</Badge>;
            default:
                return <Badge color="secondary" className="px-3 py-2 rounded-pill">Không xác định</Badge>;
        }
    };

    if (!warehouses || warehouses.length === 0) {
        return (
            <div className="text-center py-5 bg-white rounded shadow-sm">
                <div className="avatar-lg mx-auto mb-4 bg-light rounded-circle d-flex align-items-center justify-content-center">
                    <i className="ri-building-line display-4 text-muted"></i>
                </div>
                <h4 className="text-muted">Chưa có kho nào</h4>
                <p className="text-muted mb-0">Bắt đầu bằng cách thêm kho mới vào hệ thống</p>
            </div>
        );
    }

    return (
        <div className="table-responsive bg-white rounded shadow-sm">
            <Table hover className="align-middle mb-0">
                <thead className="bg-light text-primary">
                    <tr>
                        <th className="ps-4">Mã kho</th>
                        <th>Tên kho</th>
                        <th>Địa điểm</th>
                        <th>Diện tích</th>
                        <th>Sức chứa</th>
                        <th>Quản lý</th>
                        <th>SĐT</th>
                        <th>Trạng thái</th>
                        <th className="text-center pe-4">Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {warehouses.map((warehouse) => (
                        <tr key={warehouse.id}>
                            <td className="ps-4 fw-bold text-primary" data-label="Mã kho">{warehouse.code}</td>
                            <td data-label="Tên kho">
                                <div className="fw-semibold">{warehouse.name}</div>
                                {warehouse.description && (
                                    <small className="text-muted d-block text-truncate" style={{ maxWidth: '200px' }}>
                                        {warehouse.description}
                                    </small>
                                )}
                            </td>
                            <td data-label="Địa điểm">
                                {warehouse.location}
                            </td>
                            <td data-label="Diện tích">
                                <span className="fw-semibold">{warehouse.area}</span> <small className="text-muted">m²</small>
                            </td>
                            <td data-label="Sức chứa">
                                <span className="fw-semibold">{warehouse.capacity}</span> <small className="text-muted">kg</small>
                            </td>
                            <td data-label="Quản lý">{warehouse.managerName}</td>
                            <td data-label="SĐT">
                                {warehouse.phone}
                            </td>
                            <td data-label="Trạng thái">{getStatusBadge(warehouse.status)}</td>
                            <td className="text-center pe-4" data-label="Thao tác">
                                <div className="d-flex gap-2 justify-content-center flex-wrap">
                                    <button
                                        className="action-btn action-btn--view"
                                        onClick={() => onViewStock(warehouse)}
                                        title="Xem tồn kho"
                                    >
                                        <i className="ri-eye-line"></i>
                                    </button>
                                    <button
                                        className="action-btn action-btn--edit"
                                        onClick={() => onEdit(warehouse)}
                                        title="Chỉnh sửa"
                                    >
                                        <i className="ri-edit-line"></i>
                                    </button>
                                    <button
                                        className="action-btn action-btn--delete"
                                        onClick={() => onDelete(warehouse)}
                                        title="Xóa"
                                    >
                                        <i className="ri-delete-bin-line"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    );
};

export default WarehouseTable;
