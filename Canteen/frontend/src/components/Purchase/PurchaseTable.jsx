
import React from 'react';
import { Table, Badge } from 'reactstrap';
import './PurchaseTable.css';

const PurchaseTable = ({ data, onView, onEdit, onDelete }) => {
    const getStatusBadge = (status) => {
        switch (status) {
            case 'done':
                return <Badge color="success" className="px-3 py-2 rounded-pill">Hoàn thành</Badge>;
            case 'pending':
                return <Badge color="warning" text="dark" className="px-3 py-2 rounded-pill">Chờ duyệt</Badge>;
            default:
                return <Badge color="secondary" className="px-3 py-2 rounded-pill">Không xác định</Badge>;
        }
    };

    if (!data || data.length === 0) {
        return (
            <div className="empty-state-wrapper bg-white rounded-4 shadow-sm py-5 text-center border border-dashed">
                <div className="empty-state-icon-container mb-4">
                    <div className="icon-circle bg-soft-primary mx-auto d-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px', borderRadius: '24px' }}>
                        <i className="ri-file-search-line text-primary" style={{ fontSize: '40px' }}></i>
                    </div>
                </div>
                <h5 className="fw-bold text-dark mb-2">Không tìm thấy dữ liệu</h5>
                <p className="text-muted mx-auto mb-0" style={{ maxWidth: '300px' }}>
                    Chúng tôi không tìm thấy phiếu mua hàng nào khớp với điều kiện tìm kiếm của bạn.
                </p>
            </div>
        );
    }

    return (
        <div className="table-responsive bg-white rounded shadow-sm">
            <Table hover className="align-middle mb-0">
                <thead className="bg-light text-primary">
                    <tr>
                        <th className="ps-4">Mã phiếu</th>
                        <th>Kho nhập</th>
                        <th>Nhà cung cấp</th>
                        <th>Ngày mua</th>
                        <th className="text-center">Số lượng mặt hàng</th>
                        <th>Tổng tiền</th>
                        <th>Trạng thái</th>
                        <th className="text-center pe-4">Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((row) => (
                        <tr key={row.id}>
                            <td className="ps-4 fw-bold text-primary" data-label="Mã phiếu">{row.code}</td>
                            <td data-label="Kho nhập">
                                <div className="fw-semibold">{row.warehouse}</div>
                            </td>
                            <td data-label="Nhà cung cấp">{row.supplier}</td>
                            <td data-label="Ngày mua">
                                {row.date}
                            </td>
                            <td data-label="Số lượng mặt hàng" className="text-center">
                                <span className="fw-bold text-dark">
                                    {row.items} mặt hàng
                                </span>
                            </td>
                            <td data-label="Tổng tiền">
                                <span className="fw-bold text-success">{row.total}</span> <small className="text-muted">đ</small>
                            </td>
                            <td data-label="Trạng thái">{getStatusBadge(row.status)}</td>
                            <td className="text-center pe-4" data-label="Thao tác">
                                <div className="d-flex gap-2 justify-content-center flex-wrap">
                                    <button
                                        className="action-btn action-btn--view"
                                        onClick={() => onView && onView(row)}
                                        title="Xem chi tiết"
                                    >
                                        <i className="ri-eye-line"></i>
                                    </button>
                                    <button
                                        className="action-btn action-btn--edit"
                                        onClick={() => onEdit && onEdit(row)}
                                        title="Chỉnh sửa"
                                    >
                                        <i className="ri-edit-line"></i>
                                    </button>
                                    <button
                                        className="action-btn action-btn--delete"
                                        onClick={() => onDelete && onDelete(row.id)}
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

export default PurchaseTable;
