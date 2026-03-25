// TopDepartmentsTable.jsx
// Top departments by booking count, with share % and progress bar.
import React from 'react';
import { Table, Badge } from 'reactstrap';
import PropTypes from 'prop-types';
import { formatHours } from '../../services/reportService';

const TopDepartmentsTable = ({ data = [] }) => {
    if (!data.length) {
        return (
            <div className="reports-empty-state">
                <i className="ri-building-line" />
                <p>Chưa có dữ liệu đơn vị đặt phòng</p>
            </div>
        );
    }

    const maxCount = data[0]?.bookingCount || 1;

    return (
        <div className="table-responsive-wrapper">
            <Table className="reports-table" hover size="sm">
                <thead>
                    <tr>
                        <th style={{ width: 40 }}>#</th>
                        <th>Đơn vị</th>
                        <th className="text-center">Lượt đặt</th>
                        <th className="text-center">Tổng giờ</th>
                        <th className="text-center">Tỷ lệ</th>
                        <th style={{ width: 140 }}>Mức sử dụng</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((dept) => {
                        const pct = Math.round((dept.bookingCount / maxCount) * 100);
                        return (
                            <tr key={dept.department}>
                                <td className="text-center text-muted small">{dept.rank}</td>
                                <td>
                                    <div className="d-flex align-items-center gap-2">
                                        <div className="dept-dot" />
                                        <span className="fw-semibold text-dark">
                                            {dept.department}
                                        </span>
                                    </div>
                                </td>
                                <td className="text-center">
                                    <Badge color="success" pill>{dept.bookingCount}</Badge>
                                </td>
                                <td className="text-center text-muted small">
                                    {formatHours(dept.totalHours)}
                                </td>
                                <td className="text-center">
                                    <span className="fw-semibold text-primary">{dept.share}%</span>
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
        </div>
    );
};

TopDepartmentsTable.propTypes = {
    data: PropTypes.array,
};

export default TopDepartmentsTable;
