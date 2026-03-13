import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Input, Badge, Row, Col } from 'reactstrap';
import Pagination from '../Common/Pagination';
import './FleetView.scss';

const PAGE_SIZE = 10;

const STATUS_CONFIG = {
    AVAILABLE: { label: 'Sẵn sàng', color: 'success', icon: 'ri-checkbox-circle-line' },
    ON_TRIP: { label: 'Đang chạy', color: 'primary', icon: 'ri-route-line' },
    MAINTENANCE: { label: 'Bảo dưỡng', color: 'warning', icon: 'ri-tools-line' },
    UNAVAILABLE: { label: 'Không hoạt động', color: 'secondary', icon: 'ri-close-circle-line' },
};

const getStatusInfo = (status) =>
    STATUS_CONFIG[status] || { label: status || 'N/A', color: 'light', icon: 'ri-question-line' };

const FleetView = ({ vehicles }) => {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatus] = useState('all');
    const [typeFilter, setType] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    const vehicleTypes = [...new Set(vehicles.map(v => v.type).filter(Boolean))];

    const filtered = vehicles.filter(v => {
        if (statusFilter !== 'all' && v.status !== statusFilter) return false;
        if (typeFilter !== 'all' && v.type !== typeFilter) return false;
        if (search) {
            const q = search.toLowerCase();
            return (
                (v.name || '').toLowerCase().includes(q) ||
                (v.plateNumber || '').toLowerCase().includes(q) ||
                (v.code || '').toLowerCase().includes(q) ||
                (v.type || '').toLowerCase().includes(q)
            );
        }
        return true;
    });

    const handleFilterChange = (setter) => (val) => {
        setter(val);
        setCurrentPage(1);
    };

    const handleSearch = (e) => {
        setSearch(e.target.value);
        setCurrentPage(1);
    };

    const startIdx = (currentPage - 1) * PAGE_SIZE;
    const paginatedItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    const stats = {
        total: vehicles.length,
        available: vehicles.filter(v => v.status === 'AVAILABLE').length,
        onTrip: vehicles.filter(v => v.status === 'ON_TRIP').length,
        maintenance: vehicles.filter(v => v.status === 'MAINTENANCE').length,
        unavailable: vehicles.filter(v => v.status === 'UNAVAILABLE').length,
    };

    return (
        <div className="fleet-view">
            <Row className="fleet-stats mb-4 g-3">
                <Col xs={6} md={3}>
                    <div className="fleet-stat-card stat-total" onClick={() => handleFilterChange(setStatus)('all')}>
                        <i className="ri-car-line stat-icon"></i>
                        <div className="stat-body">
                            <div className="stat-value">{stats.total}</div>
                            <div className="stat-label">Tổng xe</div>
                        </div>
                    </div>
                </Col>
                <Col xs={6} md={3}>
                    <div className="fleet-stat-card stat-available" onClick={() => handleFilterChange(setStatus)('AVAILABLE')}>
                        <i className="ri-checkbox-circle-line stat-icon"></i>
                        <div className="stat-body">
                            <div className="stat-value">{stats.available}</div>
                            <div className="stat-label">Sẵn sàng</div>
                        </div>
                    </div>
                </Col>
                <Col xs={6} md={3}>
                    <div className="fleet-stat-card stat-on-trip" onClick={() => handleFilterChange(setStatus)('ON_TRIP')}>
                        <i className="ri-route-line stat-icon"></i>
                        <div className="stat-body">
                            <div className="stat-value">{stats.onTrip}</div>
                            <div className="stat-label">Đang chạy</div>
                        </div>
                    </div>
                </Col>
                <Col xs={6} md={3}>
                    <div className="fleet-stat-card stat-maintenance" onClick={() => handleFilterChange(setStatus)('MAINTENANCE')}>
                        <i className="ri-tools-line stat-icon"></i>
                        <div className="stat-body">
                            <div className="stat-value">{stats.maintenance}</div>
                            <div className="stat-label">Bảo dưỡng</div>
                        </div>
                    </div>
                </Col>
            </Row>

            <div className="fleet-toolbar mb-3">
                <div className="toolbar-search">
                    <i className="ri-search-line search-icon"></i>
                    <Input
                        type="text"
                        placeholder="Tìm theo tên xe, biển số, mã xe..."
                        value={search}
                        onChange={handleSearch}
                        className="search-input"
                    />
                </div>
                <div className="toolbar-filters">
                    <select
                        className="form-select form-select-sm"
                        value={statusFilter}
                        onChange={e => handleFilterChange(setStatus)(e.target.value)}
                    >
                        <option value="all">Tất cả trạng thái</option>
                        <option value="AVAILABLE">Sẵn sàng</option>
                        <option value="ON_TRIP">Đang chạy</option>
                        <option value="MAINTENANCE">Bảo dưỡng</option>
                        <option value="UNAVAILABLE">Không hoạt động</option>
                    </select>

                    {vehicleTypes.length > 0 && (
                        <select
                            className="form-select form-select-sm"
                            value={typeFilter}
                            onChange={e => handleFilterChange(setType)(e.target.value)}
                        >
                            <option value="all">Tất cả loại xe</option>
                            {vehicleTypes.map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    )}

                    <span className="result-count">
                        {filtered.length}/{vehicles.length} xe
                    </span>
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="fleet-empty">
                    <i className="ri-car-line"></i>
                    <p>{vehicles.length === 0 ? 'Chưa có dữ liệu xe' : 'Không tìm thấy xe phù hợp'}</p>
                </div>
            ) : (
                <>
                    <div className="fleet-table-wrapper">
                        <table className="fleet-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Mã xe</th>
                                    <th>Tên xe</th>
                                    <th>Biển số</th>
                                    <th>Loại xe</th>
                                    <th>Số chỗ</th>
                                    <th>Nhiên liệu</th>
                                    <th>Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedItems.map((v, idx) => {
                                    const si = getStatusInfo(v.status);
                                    const globalIdx = startIdx + idx + 1;
                                    return (
                                        <tr key={v.id} className={`vehicle-row status-${(v.status || '').toLowerCase()}`}>
                                            <td className="col-idx text-muted">{globalIdx}</td>
                                            <td className="col-code">
                                                <span className="vehicle-code">{v.code || '—'}</span>
                                            </td>
                                            <td className="col-name">
                                                <div className="vehicle-name">{v.name || '—'}</div>
                                                {v.yearOfManufacture && (
                                                    <small className="text-muted">Năm: {v.yearOfManufacture}</small>
                                                )}
                                            </td>
                                            <td className="col-plate">
                                                <span className="plate-badge">{v.plateNumber || '—'}</span>
                                            </td>
                                            <td className="col-type">{v.type || '—'}</td>
                                            <td className="col-seats text-center">
                                                <Badge color="info">
                                                    <i className="ri-group-line me-1"></i>
                                                    {v.seatCapacity || '—'}
                                                </Badge>
                                            </td>
                                            <td className="col-fuel">{v.fuelType || '—'}</td>
                                            <td className="col-status">
                                                <Badge color={si.color} className="status-badge">
                                                    <i className={`${si.icon} me-1`}></i>
                                                    {si.label}
                                                </Badge>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        currentPage={currentPage}
                        totalItems={filtered.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setCurrentPage}
                    />
                </>
            )}
        </div>
    );
};

FleetView.propTypes = {
    vehicles: PropTypes.array.isRequired,
    bookings: PropTypes.array,
};

FleetView.defaultProps = {
    vehicles: [],
    bookings: [],
};

export default FleetView;
