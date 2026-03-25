// IncidentsTable.jsx
// Paginated incidents table with built-in filter bar.
// Reuses Common/Pagination and Common/SearchBar.
import React, { useState, useEffect } from 'react';
import { Row, Col, Button, FormGroup, Label, Input, Badge, Table } from 'reactstrap';
import PropTypes from 'prop-types';
import Pagination from '../Common/Pagination';
import SearchBar from '../Common/SearchBar';
import {
    INCIDENT_TYPES,
    INCIDENT_SEVERITIES,
    INCIDENT_STATUSES,
} from '../../services/mockIncidentService';

const PAGE_SIZE = 8;

const typeLabel = (v) => INCIDENT_TYPES.find((t) => t.value === v)?.label || v;
const severityInfo = (v) => INCIDENT_SEVERITIES.find((s) => s.value === v) || { label: v, color: 'secondary' };
const statusInfo = (v) => INCIDENT_STATUSES.find((s) => s.value === v) || { label: v, color: 'secondary' };

const IncidentsTable = ({
    incidents = [],
    loading = false,
    roomOptions = [],
    onExport,
}) => {
    const [search, setSearch] = useState('');
    const [filterRoom, setFilterRoom] = useState('');
    const [filterSeverity, setFilterSeverity] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    // Client-side filter (incidents prop is already fetched with date range from parent)
    const filtered = incidents.filter((inc) => {
        const matchSearch =
            !search ||
            inc.title.toLowerCase().includes(search.toLowerCase()) ||
            inc.reportedBy?.toLowerCase().includes(search.toLowerCase()) ||
            inc.roomName?.toLowerCase().includes(search.toLowerCase());
        const matchRoom = !filterRoom || inc.roomId === filterRoom;
        const matchSev = !filterSeverity || inc.severity === filterSeverity;
        const matchStat = !filterStatus || inc.status === filterStatus;
        return matchSearch && matchRoom && matchSev && matchStat;
    });

    // Reset page when filters change
    useEffect(() => { setCurrentPage(1); }, [search, filterRoom, filterSeverity, filterStatus]);

    const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const handleReset = () => {
        setSearch('');
        setFilterRoom('');
        setFilterSeverity('');
        setFilterStatus('');
    };

    return (
        <div>
            {/* Incident filter bar */}
            <div className="incidents-filter-bar mb-3">
                <Row className="g-2 align-items-end">
                    <Col xs={12} sm={6} md={4} lg={3}>
                        <SearchBar
                            value={search}
                            onChange={setSearch}
                            placeholder="Tìm theo tiêu đề, phòng, người báo cáo..."
                        />
                    </Col>
                    <Col xs={6} sm={3} md={2}>
                        <FormGroup className="mb-0">
                            <Label className="filter-label">Phòng</Label>
                            <Input
                                type="select"
                                bsSize="sm"
                                value={filterRoom}
                                onChange={(e) => setFilterRoom(e.target.value)}
                            >
                                <option value="">Tất cả</option>
                                {roomOptions.map((r) => (
                                    <option key={r.value} value={r.value}>{r.label}</option>
                                ))}
                            </Input>
                        </FormGroup>
                    </Col>
                    <Col xs={6} sm={3} md={2}>
                        <FormGroup className="mb-0">
                            <Label className="filter-label">Mức độ</Label>
                            <Input
                                type="select"
                                bsSize="sm"
                                value={filterSeverity}
                                onChange={(e) => setFilterSeverity(e.target.value)}
                            >
                                <option value="">Tất cả</option>
                                {INCIDENT_SEVERITIES.map((s) => (
                                    <option key={s.value} value={s.value}>{s.label}</option>
                                ))}
                            </Input>
                        </FormGroup>
                    </Col>
                    <Col xs={6} sm={3} md={2}>
                        <FormGroup className="mb-0">
                            <Label className="filter-label">Trạng thái</Label>
                            <Input
                                type="select"
                                bsSize="sm"
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                            >
                                <option value="">Tất cả</option>
                                {INCIDENT_STATUSES.map((s) => (
                                    <option key={s.value} value={s.value}>{s.label}</option>
                                ))}
                            </Input>
                        </FormGroup>
                    </Col>
                    <Col xs={6} sm={3} md="auto" className="d-flex gap-2">
                        <Button color="secondary" size="sm" outline onClick={handleReset}>
                            <i className="ri-refresh-line" />
                        </Button>
                        {onExport && (
                            <Button color="success" size="sm" onClick={() => onExport(filtered)}>
                                <i className="ri-file-excel-line me-1" />
                                Export
                            </Button>
                        )}
                    </Col>
                </Row>
            </div>

            {/* Table */}
            {loading ? (
                <div className="reports-loading">
                    <div className="spinner-border spinner-border-sm text-primary" role="status" />
                    <span className="ms-2">Đang tải dữ liệu...</span>
                </div>
            ) : paged.length === 0 ? (
                <div className="reports-empty-state">
                    <i className="ri-alert-line" />
                    <p>Không có sự cố phù hợp với bộ lọc</p>
                </div>
            ) : (
                <>
                    <div className="table-responsive-wrapper">
                        <Table className="reports-table" hover size="sm">
                            <thead>
                                <tr>
                                    <th style={{ width: 40 }}>STT</th>
                                    <th>Tiêu đề</th>
                                    <th>Phòng</th>
                                    <th>Ngày</th>
                                    <th>Loại</th>
                                    <th className="text-center">Mức độ</th>
                                    <th className="text-center">Trạng thái</th>
                                    <th>Người báo cáo</th>
                                    <th>Mô tả</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paged.map((inc, idx) => {
                                    const sev = severityInfo(inc.severity);
                                    const stat = statusInfo(inc.status);
                                    return (
                                        <tr key={inc.id}>
                                            <td className="text-center text-muted small">
                                                {(currentPage - 1) * PAGE_SIZE + idx + 1}
                                            </td>
                                            <td>
                                                <span className="fw-semibold">{inc.title}</span>
                                            </td>
                                            <td className="small text-muted">{inc.roomName}</td>
                                            <td className="small text-muted text-nowrap">{inc.date}</td>
                                            <td className="small">{typeLabel(inc.type)}</td>
                                            <td className="text-center">
                                                <Badge color={sev.color}>{sev.label}</Badge>
                                            </td>
                                            <td className="text-center">
                                                <Badge color={stat.color}>{stat.label}</Badge>
                                            </td>
                                            <td className="small">{inc.reportedBy}</td>
                                            <td className="small text-muted incident-desc">
                                                {inc.description}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>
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

IncidentsTable.propTypes = {
    incidents: PropTypes.array,
    loading: PropTypes.bool,
    roomOptions: PropTypes.array,
    onExport: PropTypes.func,
};

export default IncidentsTable;
