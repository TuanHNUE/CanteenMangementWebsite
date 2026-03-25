// UtilizationTable.jsx
// Room efficiency table: booked hours vs available hours, utilization %, color-coded badges.
import React, { useState, useEffect } from 'react';
import { Table, Badge } from 'reactstrap';
import PropTypes from 'prop-types';
import { formatHours } from '../../services/reportService';
import Pagination from '../Common/Pagination';

const getUtilBadge = (pct) => {
    if (pct >= 75) return 'danger';
    if (pct >= 50) return 'warning';
    if (pct >= 25) return 'success';
    return 'secondary';
};

const getUtilLabel = (pct) => {
    if (pct >= 75) return 'Rất cao';
    if (pct >= 50) return 'Cao';
    if (pct >= 25) return 'Trung bình';
    return 'Thấp';
};

const UtilizationTable = ({ data = [] }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 10;

    useEffect(() => {
        setCurrentPage(1);
    }, [data]);
    if (!data.length) {
        return (
            <div className="reports-empty-state">
                <i className="ri-pie-chart-line" />
                <p>Chưa có dữ liệu hiệu suất khai thác</p>
            </div>
        );
    }

    const paged = data.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return (
        <div className="table-responsive-wrapper">
            <Table className="reports-table" hover size="sm">
                <thead>
                    <tr>
                        <th>Phòng họp</th>
                        <th>Vị trí</th>
                        <th className="text-center">Sức chứa</th>
                        <th className="text-center">Lượt đặt</th>
                        <th className="text-center">Giờ sử dụng</th>
                        <th className="text-center">Giờ khả dụng</th>
                        <th style={{ width: 140 }}>Hiệu suất</th>
                        <th className="text-center">Mức độ</th>
                    </tr>
                </thead>
                <tbody>
                    {paged.map((room) => {
                        const color = getUtilBadge(room.utilization);
                        return (
                            <tr key={room.roomId}>
                                <td>
                                    <span className="fw-semibold">{room.roomName}</span>
                                </td>
                                <td className="text-muted small">{room.location || '—'}</td>
                                <td className="text-center">{room.capacity} người</td>
                                <td className="text-center">
                                    <Badge color="primary" pill>{room.bookingCount}</Badge>
                                </td>
                                <td className="text-center text-muted small">
                                    {formatHours(room.bookedHours)}
                                </td>
                                <td className="text-center text-muted small">
                                    {formatHours(room.availableHours)}
                                </td>
                                <td>
                                    <div className="util-bar-wrapper">
                                        <div className="progress-bar-track">
                                            <div
                                                className={`progress-bar-fill progress-bar-${color}`}
                                                style={{ width: `${room.utilization}%` }}
                                            />
                                        </div>
                                        <span className="util-pct-label">{room.utilization}%</span>
                                    </div>
                                </td>
                                <td className="text-center">
                                    <Badge color={color}>{getUtilLabel(room.utilization)}</Badge>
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

UtilizationTable.propTypes = {
    data: PropTypes.array,
};

export default UtilizationTable;
