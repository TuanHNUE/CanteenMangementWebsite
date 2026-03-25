// ReportsFilters.jsx
// Filter panel for reports page: date range, room, department, organizer, meeting type.
// Responsive - filters wrap on smaller viewports.
import React from 'react';
import {
    Row, Col, FormGroup, Label, Input, Button,
} from 'reactstrap';
import PropTypes from 'prop-types';

const ReportsFilters = ({
    filters,
    onChange,
    onApply,
    onReset,
    roomOptions = [],
    departmentOptions = [],
    meetingTypeOptions = [],
}) => {
    const handle = (field) => (e) => onChange({ ...filters, [field]: e.target.value });

    return (
        <div className="reports-filters">
            <Row className="g-2 align-items-end">
                <Col xs={12} sm={6} md={4} lg={2}>
                    <FormGroup className="mb-0">
                        <Label className="filter-label">Từ ngày</Label>
                        <Input
                            type="date"
                            bsSize="sm"
                            value={filters.dateFrom}
                            onChange={handle('dateFrom')}
                        />
                    </FormGroup>
                </Col>

                <Col xs={12} sm={6} md={4} lg={2}>
                    <FormGroup className="mb-0">
                        <Label className="filter-label">Đến ngày</Label>
                        <Input
                            type="date"
                            bsSize="sm"
                            value={filters.dateTo}
                            onChange={handle('dateTo')}
                        />
                    </FormGroup>
                </Col>

                <Col xs={12} sm={6} md={4} lg={2}>
                    <FormGroup className="mb-0">
                        <Label className="filter-label">Phòng họp</Label>
                        <Input
                            type="select"
                            bsSize="sm"
                            value={filters.roomId}
                            onChange={handle('roomId')}
                        >
                            <option value="">-- Tất cả phòng --</option>
                            {roomOptions.map((r) => (
                                <option key={r.value} value={r.value}>{r.label}</option>
                            ))}
                        </Input>
                    </FormGroup>
                </Col>

                <Col xs={12} sm={6} md={4} lg={2}>
                    <FormGroup className="mb-0">
                        <Label className="filter-label">Đơn vị</Label>
                        <Input
                            type="select"
                            bsSize="sm"
                            value={filters.departmentId}
                            onChange={handle('departmentId')}
                        >
                            <option value="">-- Tất cả đơn vị --</option>
                            {departmentOptions.map((d) => (
                                <option key={d.value} value={d.value}>{d.label}</option>
                            ))}
                        </Input>
                    </FormGroup>
                </Col>

                <Col xs={12} sm={6} md={4} lg={2}>
                    <FormGroup className="mb-0">
                        <Label className="filter-label">Loại cuộc họp</Label>
                        <Input
                            type="select"
                            bsSize="sm"
                            value={filters.meetingType}
                            onChange={handle('meetingType')}
                        >
                            <option value="">-- Tất cả loại --</option>
                            {meetingTypeOptions.map((t) => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </Input>
                    </FormGroup>
                </Col>

                <Col xs={12} sm={6} md={4} lg={2}>
                    <FormGroup className="mb-0">
                        <Label className="filter-label">Người đặt</Label>
                        <Input
                            type="text"
                            bsSize="sm"
                            placeholder="Tên người đặt..."
                            value={filters.organizerId}
                            onChange={handle('organizerId')}
                        />
                    </FormGroup>
                </Col>

                <Col xs={12} className="d-flex gap-2 flex-wrap mt-1">
                    <Button color="primary" size="sm" onClick={onApply}>
                        <i className="ri-search-line me-1" />
                        Áp dụng
                    </Button>
                    <Button color="secondary" size="sm" outline onClick={onReset}>
                        <i className="ri-refresh-line me-1" />
                        Đặt lại
                    </Button>
                </Col>
            </Row>
        </div>
    );
};

ReportsFilters.propTypes = {
    filters: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
    onApply: PropTypes.func.isRequired,
    onReset: PropTypes.func.isRequired,
    roomOptions: PropTypes.array,
    departmentOptions: PropTypes.array,
    meetingTypeOptions: PropTypes.array,
};

export default ReportsFilters;
