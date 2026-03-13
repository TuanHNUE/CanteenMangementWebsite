import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Row, Col, Button, Input, Table, Badge } from 'reactstrap';
import Pagination from '../Common/Pagination';
import './ReportsPage.scss';

const PAGE_SIZE = 10;

const parseDate = (isoStr) => {
    if (!isoStr) return { date: '', time: '' };
    const d = new Date(isoStr);
    const date = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const time = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    return { date, time };
};

const STATUS_MAP = {
    PENDING: { label: 'Chờ duyệt', color: 'warning' },
    APPROVED: { label: 'Đã duyệt', color: 'info' },
    ASSIGNED: { label: 'Đã điều xe', color: 'primary' },
    ON_TRIP: { label: 'Đang thực hiện', color: 'primary' },
    COMPLETED: { label: 'Hoàn thành', color: 'success' },
    CANCELLED: { label: 'Đã hủy', color: 'danger' },
    REJECTED: { label: 'Từ chối', color: 'danger' }
};

const ReportsPage = ({ bookings, vehicles, drivers }) => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedVehicle, setSelectedVehicle] = useState('all');
    const [selectedDriver, setSelectedDriver] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    const getFilteredBookings = () => {
        let filtered = [...bookings];

        if (startDate) {
            filtered = filtered.filter(b => b.startTime && new Date(b.startTime) >= new Date(startDate));
        }
        if (endDate) {
            // Bao gồm toàn bộ ngày kết thúc
            const endOf = new Date(endDate);
            endOf.setHours(23, 59, 59, 999);
            filtered = filtered.filter(b => b.startTime && new Date(b.startTime) <= endOf);
        }
        if (selectedVehicle !== 'all') {
            filtered = filtered.filter(b => String(b.vehicleId) === String(selectedVehicle));
        }
        if (selectedDriver !== 'all') {
            filtered = filtered.filter(b => String(b.driverId) === String(selectedDriver));
        }
        if (selectedStatus !== 'all') {
            filtered = filtered.filter(b => b.status === selectedStatus);
        }

        return filtered;
    };

    const handleFilterChange = (setter) => (value) => {
        setter(value);
        setCurrentPage(1);
    };

    const handleExportCSV = () => {
        const filtered = getFilteredBookings();
        const headers = ['Mã đơn', 'Ngày đi', 'Giờ đi', 'Người đặt', 'Trưởng đoàn', 'Tiêu đề', 'Điểm đi', 'Điểm đến', 'Số người', 'Xe', 'Tài xế', 'Trạng thái'];

        const csvContent = [
            headers.join(','),
            ...filtered.map(b => {
                const { date, time } = parseDate(b.startTime);
                return [
                    b.code || b.id,
                    date,
                    time,
                    b.creator?.fullName || 'N/A',
                    b.leaderName || 'N/A',
                    `"${b.title || ''}"`,
                    `"${b.startLocation || ''}"`,
                    `"${b.endLocation || ''}"`,
                    b.passengerCount || 0,
                    b.vehicle?.plateNumber || 'Chưa phân',
                    b.driver?.user?.fullName || 'Chưa phân',
                    b.status
                ].join(',');
            })
        ].join('\n');

        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `bao-cao-dieu-xe-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    const filteredBookings = getFilteredBookings();

    const completedCount = filteredBookings.filter(b => b.status === 'COMPLETED').length;
    const totalPassengers = filteredBookings.reduce((sum, b) => sum + (b.passengerCount || 0), 0);

    const startIdx = (currentPage - 1) * PAGE_SIZE;
    const paginatedBookings = filteredBookings.slice(startIdx, startIdx + PAGE_SIZE);

    return (
        <div className="reports-page">
            <h3 className="section-title mb-4">
                Báo cáo và Thống kê
            </h3>

            <div className="filters-card mb-4">
                <Row>
                    <Col md={6} lg={3} className="mb-3">
                        <label className="filter-label">Từ ngày</label>
                        <Input
                            type="date"
                            value={startDate}
                            onChange={(e) => handleFilterChange(setStartDate)(e.target.value)}
                            className="filter-input"
                        />
                    </Col>
                    <Col md={6} lg={3} className="mb-3">
                        <label className="filter-label">Đến ngày</label>
                        <Input
                            type="date"
                            value={endDate}
                            onChange={(e) => handleFilterChange(setEndDate)(e.target.value)}
                            className="filter-input"
                        />
                    </Col>
                    <Col md={6} lg={2} className="mb-3">
                        <label className="filter-label">Xe</label>
                        <Input
                            type="select"
                            value={selectedVehicle}
                            onChange={(e) => handleFilterChange(setSelectedVehicle)(e.target.value)}
                            className="filter-input"
                        >
                            <option value="all">Tất cả</option>
                            {vehicles.map(v => (
                                <option key={v.id} value={v.id}>{v.plateNumber || v.name}</option>
                            ))}
                        </Input>
                    </Col>
                    <Col md={6} lg={2} className="mb-3">
                        <label className="filter-label">Tài xế</label>
                        <Input
                            type="select"
                            value={selectedDriver}
                            onChange={(e) => handleFilterChange(setSelectedDriver)(e.target.value)}
                            className="filter-input"
                        >
                            <option value="all">Tất cả</option>
                            {drivers.map(d => (
                                <option key={d.id} value={d.id}>{d.user?.fullName || d.name || `Tài xế #${d.id}`}</option>
                            ))}
                        </Input>
                    </Col>
                    <Col md={6} lg={2} className="mb-3">
                        <label className="filter-label">Trạng thái</label>
                        <Input
                            type="select"
                            value={selectedStatus}
                            onChange={(e) => handleFilterChange(setSelectedStatus)(e.target.value)}
                            className="filter-input"
                        >
                            <option value="all">Tất cả</option>
                            {Object.entries(STATUS_MAP).map(([key, val]) => (
                                <option key={key} value={key}>{val.label}</option>
                            ))}
                        </Input>
                    </Col>
                </Row>

                <div className="filter-actions">
                    <Button className="btn-export-csv" onClick={handleExportCSV}>
                        <i className="ri-file-excel-line me-2"></i>
                        Export CSV
                    </Button>
                </div>
            </div>

            <Row className="mb-4">
                <Col md={4} className="mb-3">
                    <div className="summary-card">
                        <div className="summary-icon">
                            <i className="ri-file-list-line"></i>
                        </div>
                        <div className="summary-content">
                            <h4>{filteredBookings.length}</h4>
                            <p>Tổng số chuyến</p>
                        </div>
                    </div>
                </Col>
                <Col md={4} className="mb-3">
                    <div className="summary-card">
                        <div className="summary-icon">
                            <i className="ri-group-line"></i>
                        </div>
                        <div className="summary-content">
                            <h4>{totalPassengers}</h4>
                            <p>Tổng số người</p>
                        </div>
                    </div>
                </Col>
                <Col md={4} className="mb-3">
                    <div className="summary-card">
                        <div className="summary-icon">
                            <i className="ri-checkbox-circle-line"></i>
                        </div>
                        <div className="summary-content">
                            <h4>{completedCount}</h4>
                            <p>Hoàn thành</p>
                        </div>
                    </div>
                </Col>
            </Row>

            <div className="data-table-card">
                <h5 className="table-title mb-3">
                    Chi tiết chuyến đi ({filteredBookings.length} kết quả)
                </h5>

                <div className="table-responsive">
                    <Table striped hover className="booking-table">
                        <thead>
                            <tr>
                                <th>Mã đơn</th>
                                <th>Ngày &amp; Giờ đi</th>
                                <th>Người đặt</th>
                                <th>Tiêu đề</th>
                                <th>Tuyến đường</th>
                                <th>Số người</th>
                                <th>Xe</th>
                                <th>Tài xế</th>
                                <th>Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBookings.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="text-center text-muted py-4">
                                        <i className="ri-inbox-line" style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}></i>
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            ) : (
                                paginatedBookings.map(booking => {
                                    const { date, time } = parseDate(booking.startTime);
                                    const statusInfo = STATUS_MAP[booking.status] || { label: booking.status, color: 'secondary' };
                                    return (
                                        <tr key={booking.id}>
                                            <td><strong>#{booking.code || booking.id}</strong></td>
                                            <td>
                                                {date}<br />
                                                <small className="text-muted">{time}</small>
                                            </td>
                                            <td>{booking.creator?.fullName || booking.leaderName || 'N/A'}</td>
                                            <td>{booking.title}</td>
                                            <td>
                                                <small>{booking.startLocation} → {booking.endLocation}</small>
                                            </td>
                                            <td>{booking.passengerCount}</td>
                                            <td>{booking.vehicle?.plateNumber || <span className="text-muted">—</span>}</td>
                                            <td>{booking.driver?.user?.fullName || <span className="text-muted">—</span>}</td>
                                            <td>
                                                <Badge color={statusInfo.color} className="rounded-pill px-2">
                                                    {statusInfo.label}
                                                </Badge>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </Table>
                </div>

                <Pagination
                    currentPage={currentPage}
                    totalItems={filteredBookings.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setCurrentPage}
                />
            </div>
        </div>
    );
};

ReportsPage.propTypes = {
    bookings: PropTypes.array.isRequired,
    vehicles: PropTypes.array.isRequired,
    drivers: PropTypes.array.isRequired
};

export default ReportsPage;
