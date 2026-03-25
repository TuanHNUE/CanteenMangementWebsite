// TopRoomsTable.jsx
// Ranked table of rooms by booking count, with a CSS progress bar for visual impact.
import React from 'react';
import { Table, Badge } from 'reactstrap';
import PropTypes from 'prop-types';
import { formatHours } from '../../services/reportService';

const MEDAL_ICONS = ['🥇', '🥈', '🥉'];

const TopRoomsTable = ({ data = [] }) => {
    if (!data.length) {
        return (
            <div className="reports-empty-state">
                <i className="ri-trophy-line" />
                <p>Chưa có dữ liệu xếp hạng phòng</p>
            </div>
        );
    }

    const maxCount = data[0]?.bookingCount || 1;

    return (
        <div className="table-responsive-wrapper">
            <Table className="reports-table" hover size="sm">
                <thead>
                    <tr>
                        <th style={{ width: 50 }}>Hạng</th>
                        <th>Phòng họp</th>
                        <th>Vị trí</th>
                        <th className="text-center">Lượt đặt</th>
                        <th className="text-center">Tổng giờ</th>
                        <th style={{ width: 160 }}>Tần suất</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((room, idx) => {
                        const pct = Math.round((room.bookingCount / maxCount) * 100);
                        return (
                            <tr key={room.roomId}>
                                <td className="text-center rank-cell">
                                    {idx < 3 ? (
                                        <span className="medal">{MEDAL_ICONS[idx]}</span>
                                    ) : (
                                        <Badge color="light" className="text-muted rank-badge">
                                            {room.rank}
                                        </Badge>
                                    )}
                                </td>
                                <td>
                                    <div className="room-name-cell">
                                        <span className="fw-semibold">{room.roomName}</span>
                                        <small className="text-muted d-block">
                                            {room.roomId}
                                        </small>
                                    </div>
                                </td>
                                <td className="text-muted small">{room.location || '—'}</td>
                                <td className="text-center">
                                    <Badge color="primary" pill>{room.bookingCount}</Badge>
                                </td>
                                <td className="text-center text-muted small">
                                    {formatHours(room.totalHours)}
                                </td>
                                <td>
                                    <div className="progress-bar-track">
                                        <div
                                            className="progress-bar-fill progress-bar-primary"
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

TopRoomsTable.propTypes = {
    data: PropTypes.array,
};

export default TopRoomsTable;
