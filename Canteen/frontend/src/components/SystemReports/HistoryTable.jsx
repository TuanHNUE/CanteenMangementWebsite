// HistoryTable.jsx
// Shows booking history (audit logs) returned by /history endpoint with pagination.
import React from 'react';
import { Table, Badge } from 'reactstrap';
import PropTypes from 'prop-types';
import Pagination from '../Common/Pagination';

const getActionBadge = (action) => {
    switch (action) {
        case 'CREATE':
        case 'CREATED':
            return { color: 'success', label: 'Tạo mới' };
        case 'UPDATE':
        case 'UPDATED':
            return { color: 'warning', label: 'Cập nhật' };
        case 'CANCEL':
        case 'CANCELLED':
            return { color: 'danger', label: 'Hủy' };
        case 'APPROVE':
        case 'APPROVED':
            return { color: 'primary', label: 'Phê duyệt' };
        case 'REJECT':
        case 'REJECTED':
            return { color: 'danger', label: 'Từ chối' };
        default:
            return { color: 'secondary', label: action || 'Khác' };
    }
};

const HistoryTable = ({
    data = [],
    loading = false,
    pagination = { page: 1, pageSize: 20, total: 0 },
    onPageChange
}) => {
    if (loading) {
        return (
            <div className="reports-loading">
                <div className="spinner-border spinner-border-sm text-primary" role="status" />
                <span className="ms-2">Đang tải lịch sử...</span>
            </div>
        );
    }

    if (!data.length) {
        return (
            <div className="reports-empty-state">
                <i className="ri-history-line" />
                <p>Không có lịch sử đặt phòng nào</p>
            </div>
        );
    }

    return (
        <div>
            <div className="table-responsive-wrapper">
                <Table className="reports-table" hover size="sm">
                    <thead>
                        <tr>
                            <th>Thời gian</th>
                            <th>Hành động</th>
                            <th>Tiêu đề họp</th>
                            <th>Người thực hiện</th>
                            <th>Phòng</th>
                            <th>Người đặt</th>
                            <th>Đơn vị</th>
                            <th>Ghi chú</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row) => {
                            const badge = getActionBadge(row.action);
                            return (
                                <tr key={row.id}>
                                    <td className="small text-muted text-nowrap">
                                        {new Date(row.actionTime).toLocaleString('vi-VN')}
                                    </td>
                                    <td>
                                        <Badge color={badge.color}>{badge.label}</Badge>
                                    </td>
                                    <td>
                                        <span className="fw-semibold">{row.meetingTitle || '—'}</span>
                                    </td>
                                    <td className="small">{row.actorName || '—'}</td>
                                    <td className="small text-muted">
                                        {row.rooms && row.rooms.length > 0 ? row.rooms.join(', ') : '—'}
                                    </td>
                                    <td className="small">{row.organizerName || '—'}</td>
                                    <td className="small">{row.departmentName || '—'}</td>
                                    <td className="small text-muted">
                                        {row.note || '—'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </Table>
            </div>
            {pagination.total > 0 && (
                <Pagination
                    currentPage={pagination.page}
                    totalItems={pagination.total}
                    pageSize={pagination.pageSize}
                    onPageChange={onPageChange}
                />
            )}
        </div>
    );
};

HistoryTable.propTypes = {
    data: PropTypes.array,
    loading: PropTypes.bool,
    pagination: PropTypes.shape({
        page: PropTypes.number,
        pageSize: PropTypes.number,
        total: PropTypes.number
    }),
    onPageChange: PropTypes.func
};

export default HistoryTable;
