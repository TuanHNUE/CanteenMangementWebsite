// Reports.jsx
// Trang Báo Cáo & Thống Kê — Meeting Room Reports Dashboard
import React, { useState, useEffect, useCallback } from 'react';
import { Container, Card, CardBody, Button, Row, Col, FormGroup, Label, Input } from 'reactstrap';
import './ReportsAndStatistics.scss';

// Components
import ReportsTabs from '../../../components/SystemReports/ReportsTabs';
import ReportsFilters from '../../../components/SystemReports/ReportsFilters';
import SectionCard from '../../../components/SystemReports/SectionCard';
import UtilizationTable from '../../../components/SystemReports/UtilizationTable';
import IncidentsTable from '../../../components/SystemReports/IncidentsTable';
import HistoryTable from '../../../components/SystemReports/HistoryTable';
import UsageGroupTable from '../../../components/SystemReports/UsageGroupTable';

// Services
import meetingReportApiService from '../../../services/meetingReportApiService';
import reportService from '../../../services/reportService'; // Just for dropdown options if any, or we fetch rooms

// Default filters: beginning of current month to end of current month
const getDefaultFilters = () => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return {
        dateFrom: firstDay.toISOString().split('T')[0],
        dateTo: lastDay.toISOString().split('T')[0],
        roomId: '',
        departmentId: '',
        organizerId: '',
        meetingType: '',
    };
};

const Reports = () => {
    const [activeTab, setActiveTab] = useState('history');

    // Filters
    const [pendingFilters, setPendingFilters] = useState(getDefaultFilters);
    const [appliedFilters, setAppliedFilters] = useState(getDefaultFilters);

    // Options
    const [roomOptions, setRoomOptions] = useState([]);
    const departmentOptions = reportService.getDepartmentOptions();
    const meetingTypeOptions = reportService.getMeetingTypeOptions();

    // Data States
    // 1. History
    const [historyData, setHistoryData] = useState([]);
    const [historyPagination, setHistoryPagination] = useState({ page: 1, pageSize: 10, total: 0 });
    const [historyLoading, setHistoryLoading] = useState(false);

    // 2. Usage
    const [usageData, setUsageData] = useState([]);
    const [usageGroupBy, setUsageGroupBy] = useState('department');
    const [usageTimeBucket, setUsageTimeBucket] = useState('month');
    const [usageLoading, setUsageLoading] = useState(false);

    // 3. Utilization
    const [utilizationData, setUtilizationData] = useState([]);
    const [utilizationSummary, setUtilizationSummary] = useState(null);
    const [utilizationLoading, setUtilizationLoading] = useState(false);

    // 4. Incidents
    const [incidentsData, setIncidentsData] = useState([]);
    const [incidentsLoading, setIncidentsLoading] = useState(false);

    const [error, setError] = useState(null);

    // Init: Load options
    useEffect(() => {
        reportService.getRoomOptions().then(setRoomOptions);
    }, []);

    // Load Data Functions
    const loadHistory = useCallback(async (filters, page = 1) => {
        setHistoryLoading(true);
        try {
            const res = await meetingReportApiService.getHistory({ ...filters, page, pageSize: 10 });
            if (res.success) {
                setHistoryData(res.data);
                setHistoryPagination(res.pagination);
            }
        } catch (err) {
            console.error(err);
            setError('Lỗi khi tải lịch sử.');
        } finally {
            setHistoryLoading(false);
        }
    }, []);

    const loadUsage = useCallback(async (filters, groupBy, timeBucket) => {
        setUsageLoading(true);
        try {
            const payload = { ...filters, groupBy };
            if (groupBy === 'time') payload.timeBucket = timeBucket;
            const res = await meetingReportApiService.getUsage(payload);
            if (res.success) {
                setUsageData(res.data);
            }
        } catch (err) {
            console.error(err);
            setError('Lỗi khi tải tần suất.');
        } finally {
            setUsageLoading(false);
        }
    }, []);

    const loadUtilization = useCallback(async (filters) => {
        setUtilizationLoading(true);
        try {
            const res = await meetingReportApiService.getUtilization(filters);
            if (res.success) {
                setUtilizationData(res.data);
                setUtilizationSummary(res.summary);
            }
        } catch (err) {
            console.error(err);
            setError('Lỗi khi tải hiệu suất.');
        } finally {
            setUtilizationLoading(false);
        }
    }, []);

    const loadIncidents = useCallback(async (filters) => {
        setIncidentsLoading(true);
        try {
            const res = await meetingReportApiService.getIncidents(filters);
            if (res.success) {
                setIncidentsData(res.data);
            }
        } catch (err) {
            console.error(err);
            setError('Lỗi khi tải sự cố.');
        } finally {
            setIncidentsLoading(false);
        }
    }, []);

    // Map frontend specific date properties to backend expected properties
    const mapFiltersToApiParams = (filters) => {
        return {
            ...filters,
            fromDate: filters.dateFrom,
            toDate: filters.dateTo,
        };
    };

    // Initial load / Apply Filters
    const loadAll = useCallback((filters) => {
        setError(null);
        const apiParams = mapFiltersToApiParams(filters);
        loadHistory(apiParams, 1);
        loadUsage(apiParams, usageGroupBy, usageTimeBucket);
        loadUtilization(apiParams);
        loadIncidents(apiParams);
    }, [loadHistory, loadUsage, loadUtilization, loadIncidents, usageGroupBy, usageTimeBucket]);

    useEffect(() => {
        loadAll(appliedFilters);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); 

    const handleApply = () => {
        setAppliedFilters(pendingFilters);
        loadAll(pendingFilters);
    };

    const handleReset = () => {
        const def = getDefaultFilters();
        setPendingFilters(def);
        setAppliedFilters(def);
        loadAll(def);
    };

    // Export Handlers
    const handleExport = async () => {
        let endpoint = '';
        let filename = '';
        switch (activeTab) {
            case 'history': endpoint = '/meeting-reports/history'; filename = 'Lich_su_dat_phong.xlsx'; break;
            case 'usage': endpoint = '/meeting-reports/usage'; filename = 'Tan_suat_su_dung.xlsx'; break;
            case 'utilization': endpoint = '/meeting-reports/utilization'; filename = 'Hieu_suat_phong.xlsx'; break;
            case 'incidents': endpoint = '/meeting-reports/incidents'; filename = 'Thong_ke_su_co.xlsx'; break;
            default: return;
        }

        try {
            const payload = mapFiltersToApiParams(appliedFilters);
            if (activeTab === 'usage') {
                payload.groupBy = usageGroupBy;
                if (usageGroupBy === 'time') payload.timeBucket = usageTimeBucket;
            }
            await meetingReportApiService.exportExcel(endpoint, payload, filename);
        } catch (err) {
            alert('Có lỗi khi xuất Excel. Kiểm tra lại kết nối!');
        }
    };

    return (
        <div className="reports-page">
            <Container fluid className="p-3 p-md-4">
                {/* ── Page header ─────────────────────────────────────────── */}
                <div className="reports-page__header">
                    <div>
                        <h4 className="reports-page__title">
                            <i className="ri-bar-chart-2-line me-2 text-primary" />
                            Báo cáo &amp; Thống kê
                        </h4>
                        <p className="reports-page__subtitle">
                            Phân tích hiệu suất sử dụng phòng họp từ backend API
                        </p>
                    </div>
                    <Button
                        color="success"
                        size="sm"
                        onClick={handleExport}
                        className="reports-export-btn"
                        disabled={usageLoading || historyLoading || utilizationLoading || incidentsLoading}
                    >
                        <i className="ri-file-excel-line me-1" />
                        Xuất Excel Tab Hiện Tại
                    </Button>
                </div>

                {/* ── Tabs ────────────────────────────────────────────────── */}
                <ReportsTabs activeTab={activeTab} onTabChange={setActiveTab} />

                {/* ── Filter panel ────────────────────────────────────────── */}
                <Card className="filter-card mb-4 mt-3">
                    <CardBody className="py-3">
                        <div className="filter-card__label mb-2">
                            <i className="ri-filter-3-line me-1 text-muted" />
                            <span className="text-muted small fw-semibold">Bộ lọc báo cáo toàn cục</span>
                        </div>
                        <ReportsFilters
                            filters={pendingFilters}
                            onChange={setPendingFilters}
                            onApply={handleApply}
                            onReset={handleReset}
                            roomOptions={roomOptions}
                            departmentOptions={departmentOptions}
                            meetingTypeOptions={meetingTypeOptions}
                        />
                    </CardBody>
                </Card>

                {/* ── Error state ──────────────────────────────────────────── */}
                {error && (
                    <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
                        <i className="ri-error-warning-line" />
                        {error}
                    </div>
                )}

                {/* ── TAB: Lịch sử đặt phòng (History) ────────────────────── */}
                {activeTab === 'history' && (
                    <div className="reports-tab-content">
                        <SectionCard title="Lịch sử Book phòng / Audit Logs">
                            <HistoryTable
                                data={historyData}
                                loading={historyLoading}
                                pagination={historyPagination}
                                onPageChange={(page) => loadHistory(mapFiltersToApiParams(appliedFilters), page)}
                            />
                        </SectionCard>
                    </div>
                )}

                {/* ── TAB: Mục đích & Tần suất (Usage) ────────────────────── */}
                {activeTab === 'usage' && (
                    <div className="reports-tab-content">
                        <SectionCard title="Tần suất sử dụng phòng họp">
                            <div className="mb-3 d-flex flex-wrap gap-3 p-3 bg-light rounded border">
                                <FormGroup className="mb-0">
                                    <Label className="filter-label">Nhóm theo</Label>
                                    <Input
                                        type="select"
                                        bsSize="sm"
                                        value={usageGroupBy}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setUsageGroupBy(val);
                                            loadUsage(mapFiltersToApiParams(appliedFilters), val, usageTimeBucket);
                                        }}
                                        style={{ minWidth: 200 }}
                                    >
                                        <option value="department">Đơn vị / Phòng ban</option>
                                        <option value="organizer">Người đặt</option>
                                        <option value="meetingType">Loại cuộc họp</option>
                                        <option value="time">Thời gian</option>
                                    </Input>
                                </FormGroup>

                                {usageGroupBy === 'time' && (
                                    <FormGroup className="mb-0">
                                        <Label className="filter-label">Đơn vị thời gian</Label>
                                        <Input
                                            type="select"
                                            bsSize="sm"
                                            value={usageTimeBucket}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setUsageTimeBucket(val);
                                                loadUsage(mapFiltersToApiParams(appliedFilters), usageGroupBy, val);
                                            }}
                                            style={{ minWidth: 150 }}
                                        >
                                            <option value="day">Ngày</option>
                                            <option value="week">Tuần</option>
                                            <option value="month">Tháng</option>
                                        </Input>
                                    </FormGroup>
                                )}
                            </div>

                            <UsageGroupTable
                                data={usageData}
                                loading={usageLoading}
                            />
                        </SectionCard>
                    </div>
                )}

                {/* ── TAB: Hiệu suất khai thác (Utilization) ──────────────── */}
                {activeTab === 'utilization' && (
                    <div className="reports-tab-content">
                        {/* KPI Summary (Optional logic mapping to what you need) */}
                        {!utilizationLoading && utilizationSummary && (
                            <Row className="mb-3 g-2">
                                <Col md={3}>
                                    <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                                        <CardBody className="d-flex justify-content-between align-items-center p-2">
                                            <div>
                                                <p className="mb-0 opacity-75 fw-medium font-size-12">Tổng số phòng</p>
                                                <h5 className="mb-0 fw-bold">{utilizationData ? utilizationData.length : 0}</h5>
                                            </div>
                                        </CardBody>
                                    </Card>
                                </Col>
                                <Col md={3}>
                                    <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                                        <CardBody className="d-flex justify-content-between align-items-center p-2">
                                            <div>
                                                <p className="mb-0 opacity-75 fw-medium font-size-12">Đang hoạt động</p>
                                                <h5 className="mb-0 fw-bold">{utilizationData ? utilizationData.filter(r => r.status === 'AVAILABLE' || r.status === 'active').length : 0}</h5>
                                            </div>
                                        </CardBody>
                                    </Card>
                                </Col>
                                <Col md={3}>
                                    <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                                        <CardBody className="d-flex justify-content-between align-items-center p-2">
                                            <div>
                                                <p className="mb-0 opacity-75 fw-medium font-size-12">Bảo trì</p>
                                                <h5 className="mb-0 fw-bold">{utilizationData ? utilizationData.filter(r => r.status === 'MAINTENANCE').length : 0}</h5>
                                            </div>
                                        </CardBody>
                                    </Card>
                                </Col>
                                <Col md={3}>
                                    <Card className="text-white border-0" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
                                        <CardBody className="d-flex justify-content-between align-items-center p-2">
                                            <div>
                                                <p className="mb-0 opacity-75 fw-medium font-size-12">Tổng sức chứa</p>
                                                <h5 className="mb-0 fw-bold">{utilizationData ? utilizationData.reduce((sum, r) => sum + (r.capacity || 0), 0) : 0}</h5>
                                            </div>
                                        </CardBody>
                                    </Card>
                                </Col>
                            </Row>
                        )}

                        <SectionCard
                            title="Bảng chi tiết hiệu suất phòng họp"
                            subtitle="Tính toán dựa trên ngày làm việc trong khung thời gian lọc"
                        >
                            {utilizationLoading ? (
                                <div className="reports-loading">
                                    <div className="spinner-border text-primary" role="status" />
                                </div>
                            ) : (
                                <UtilizationTable data={utilizationData} />
                            )}
                        </SectionCard>
                    </div>
                )}

                {/* ── TAB: Thống kê sự cố (Incidents) ─────────────────────── */}
                {activeTab === 'incidents' && (
                    <div className="reports-tab-content">
                        <SectionCard title="Danh sách và nhật ký sự cố">
                            <IncidentsTable
                                incidents={incidentsData}
                                loading={incidentsLoading}
                                roomOptions={roomOptions}
                            />
                        </SectionCard>
                    </div>
                )}
            </Container>
        </div>
    );
};

export default Reports;
