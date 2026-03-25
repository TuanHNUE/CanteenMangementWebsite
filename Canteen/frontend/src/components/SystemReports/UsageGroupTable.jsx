// UsageGroupTable.jsx
// Generic table for displaying usage data grouped by department, organizer, meeting type, or time bucket.
import React, { useState, useEffect } from 'react';
import { Table, Badge } from 'reactstrap';
import PropTypes from 'prop-types';
import Pagination from '../Common/Pagination';

const formatHours = (h) => {
    const hours = Math.floor(h);
    const mins = Math.round((h - hours) * 60);
    if (mins === 0) return `${hours}g`;
    return `${hours}g ${mins}m`;
};

const UsageGroupTable = ({ data = [], loading = false }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 10;

    // Reset pagination when data changes
    useEffect(() => {
        setCurrentPage(1);
    }, [data]);
    if (loading) {
        return (
            <div className="reports-loading">
                <div className="spinner-border spinner-border-sm text-primary" role="status" />
                <span className="ms-2">Đang tải dữ liệu...</span>
            </div>
        );
    }

    if (!data.length) {
        return (
            <div className="reports-empty-state">
                <i className="ri-pie-chart-line" />
                <p>Không có dữ liệu sử dụng</p>
            </div>
        );
    }

    const maxCount = Math.max(...data.map(d => d.bookingCount), 1);
    const totalBookings = data.reduce((sum, d) => sum + d.bookingCount, 0);

    const paged = data.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return (
        <div className="table-responsive-wrapper">
            <Table className="reports-table" hover size="sm">
                <thead>
                    <tr>
                        <th style={{ width: 40 }}>#</th>
                        <th>Phân loại</th>
                        <th className="text-center">Số lượt đặt</th>
                        <th className="text-center">Tổng giờ</th>
                        <th className="text-center">Tỷ lệ lượt đặt</th>
                        <th style={{ width: 140 }}>Thị phần</th>
                    </tr>
                </thead>
                <tbody>
                    {paged.map((item, idx) => {
                        const share = totalBookings > 0 ? Math.round((item.bookingCount / totalBookings) * 100) : 0;
                        const pct = Math.round((item.bookingCount / maxCount) * 100);
                        return (
                            <tr key={item.key}>
                                <td className="text-center text-muted small">{(currentPage - 1) * PAGE_SIZE + idx + 1}</td>
                                <td>
                                    <div className="d-flex align-items-center gap-2">
                                        <div className="dept-dot" />
                                        <span className="fw-semibold text-dark">
                                            {item.label}
                                        </span>
                                    </div>
                                </td>
                                <td className="text-center">
                                    <Badge color="success" pill>{item.bookingCount}</Badge>
                                </td>
                                <td className="text-center text-muted small">
                                    {formatHours(item.usedHours)}
                                </td>
                                <td className="text-center">
                                    <span className="fw-semibold text-primary">{share}%</span>
                                </td>
                                <td>
                                    <div className="progress-bar-track">
                                        <div
                                            className="progress-bar-fill progress-bar-success"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </Table>
            {data.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalItems={data.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setCurrentPage}
                />
            )}
        </div>
    );
};

UsageGroupTable.propTypes = {
    data: PropTypes.array,
    loading: PropTypes.bool
};

export default UsageGroupTable;
