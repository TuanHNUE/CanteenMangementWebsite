// UsageFrequencyTable.jsx
// Shows booking counts per room per week. Responsive horizontal scroll.
import React from 'react';
import { Table } from 'reactstrap';
import PropTypes from 'prop-types';

const UsageFrequencyTable = ({ data = [], weekLabels = [] }) => {
    if (!data.length) {
        return (
            <div className="reports-empty-state">
                <i className="ri-bar-chart-line" />
                <p>Chưa có dữ liệu tần suất sử dụng</p>
            </div>
        );
    }

    const maxVal = Math.max(...data.flatMap((r) => weekLabels.map((w) => r.byCounts[w] || 0)), 1);

    return (
        <div className="table-responsive-wrapper">
            <Table className="reports-table" bordered hover size="sm">
                <thead>
                    <tr>
                        <th className="col-room-name">Phòng họp</th>
                        {weekLabels.map((w) => (
                            <th key={w} className="text-center">{w}</th>
                        ))}
                        <th className="text-center">Tổng</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((row) => (
                        <tr key={row.roomId}>
                            <td className="room-name-cell">{row.roomName}</td>
                            {weekLabels.map((w) => {
                                const val = row.byCounts[w] || 0;
                                const pct = Math.round((val / maxVal) * 100);
                                return (
                                    <td key={w} className="text-center freq-cell">
                                        {val > 0 ? (
                                            <>
                                                <span className="freq-number">{val}</span>
                                                <div
                                                    className="freq-bar"
                                                    style={{ width: `${pct}%` }}
                                                    title={`${val} lần`}
                                                />
                                            </>
                                        ) : (
                                            <span className="text-muted">—</span>
                                        )}
                                    </td>
                                );
                            })}
                            <td className="text-center fw-semibold">{row.total}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    );
};

UsageFrequencyTable.propTypes = {
    data: PropTypes.array,
    weekLabels: PropTypes.array,
};

export default UsageFrequencyTable;
