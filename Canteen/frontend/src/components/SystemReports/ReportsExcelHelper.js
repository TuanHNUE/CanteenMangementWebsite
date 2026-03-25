// ReportsExcelHelper.js
// Pure helper (no React) for exporting xlsx workbooks.
// Relies on the `xlsx` package already installed in the project.
// Usage: import { exportReportExcel } from './ReportsExcelHelper';
//        exportReportExcel({ stats, bookings, incidents, filters });

import * as XLSX from 'xlsx';
import { formatHours } from '../../services/reportService';
import {
    INCIDENT_TYPES,
    INCIDENT_SEVERITIES,
    INCIDENT_STATUSES,
} from '../../services/mockIncidentService';

const typeLabel = (v) => INCIDENT_TYPES.find((t) => t.value === v)?.label || v;
const severityLabel = (v) => INCIDENT_SEVERITIES.find((s) => s.value === v)?.label || v;
const statusLabel = (v) => INCIDENT_STATUSES.find((s) => s.value === v)?.label || v;

/** Set column widths on a worksheet */
const setColWidths = (ws, widths) => {
    ws['!cols'] = widths.map((w) => ({ wch: w }));
};

/** Append a 2D array to a worksheet */
const makeSheet = (headers, rows) => {
    const data = [headers, ...rows];
    return XLSX.utils.aoa_to_sheet(data);
};

/** Sheet 1: Tổng quan (KPI) */
const buildOverviewSheet = (kpi = {}, incidentStats = {}, filters = {}) => {
    const rows = [
        ['Chỉ số', 'Giá trị'],
        ['Kỳ báo cáo từ', filters.dateFrom || '—'],
        ['Kỳ báo cáo đến', filters.dateTo || '—'],
        ['Tổng lượt đặt phòng', kpi.totalBookings ?? 0],
        ['Tổng giờ sử dụng', formatHours(kpi.totalHours ?? 0)],
        ['Tỷ lệ hủy (%)', kpi.cancellationRate ?? 0],
        ['Số phòng hoạt động', kpi.activeRooms ?? 0],
        ['Phòng sử dụng nhiều nhất', kpi.topRoomName || '—'],
        ['Tổng sự cố', incidentStats.total ?? 0],
        ['Sự cố đang mở', incidentStats.open ?? 0],
        ['Sự cố đang xử lý', incidentStats.investigating ?? 0],
        ['Sự cố đã xử lý', incidentStats.resolved ?? 0],
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    setColWidths(ws, [35, 25]);
    return ws;
};

/** Sheet 2: Tần suất sử dụng */
const buildFrequencySheet = (usageFrequency = [], weekLabels = []) => {
    const headers = ['Phòng họp', ...weekLabels, 'Tổng'];
    const rows = usageFrequency.map((room) => [
        room.roomName,
        ...weekLabels.map((w) => room.byCounts[w] || 0),
        room.total,
    ]);
    const ws = makeSheet(headers, rows);
    setColWidths(ws, [40, ...weekLabels.map(() => 10), 8]);
    return ws;
};

/** Sheet 3: Top phòng */
const buildTopRoomsSheet = (topRooms = []) => {
    const headers = ['Hạng', 'Mã phòng', 'Tên phòng', 'Vị trí', 'Sức chứa', 'Lượt đặt', 'Tổng giờ'];
    const rows = topRooms.map((r) => [
        r.rank,
        r.roomId,
        r.roomName,
        r.location || '',
        r.capacity,
        r.bookingCount,
        formatHours(r.totalHours),
    ]);
    const ws = makeSheet(headers, rows);
    setColWidths(ws, [6, 10, 40, 20, 12, 12, 12]);
    return ws;
};

/** Sheet 4: Top đơn vị */
const buildTopDepartmentsSheet = (topDepts = []) => {
    const headers = ['Hạng', 'Đơn vị', 'Lượt đặt', 'Tổng giờ', 'Tỷ lệ (%)'];
    const rows = topDepts.map((d) => [
        d.rank,
        d.department,
        d.bookingCount,
        formatHours(d.totalHours),
        d.share,
    ]);
    const ws = makeSheet(headers, rows);
    setColWidths(ws, [6, 35, 12, 12, 12]);
    return ws;
};

/** Sheet 5: Hiệu suất khai thác */
const buildUtilizationSheet = (utilization = []) => {
    const headers = [
        'Mã phòng', 'Tên phòng', 'Vị trí', 'Sức chứa',
        'Lượt đặt', 'Giờ sử dụng', 'Giờ khả dụng', 'Hiệu suất (%)',
    ];
    const rows = utilization.map((r) => [
        r.roomId,
        r.roomName,
        r.location || '',
        r.capacity,
        r.bookingCount,
        parseFloat(r.bookedHours.toFixed(2)),
        parseFloat(r.availableHours.toFixed(2)),
        r.utilization,
    ]);
    const ws = makeSheet(headers, rows);
    setColWidths(ws, [10, 40, 20, 12, 12, 16, 16, 14]);
    return ws;
};

/** Sheet 6: Sự cố */
const buildIncidentsSheet = (incidents = []) => {
    const headers = [
        'STT', 'Tiêu đề', 'Phòng', 'Ngày', 'Loại sự cố',
        'Mức độ', 'Trạng thái', 'Người báo cáo', 'Mô tả',
    ];
    const rows = incidents.map((inc, idx) => [
        idx + 1,
        inc.title,
        inc.roomName,
        inc.date,
        typeLabel(inc.type),
        severityLabel(inc.severity),
        statusLabel(inc.status),
        inc.reportedBy,
        inc.description,
    ]);
    const ws = makeSheet(headers, rows);
    setColWidths(ws, [5, 40, 30, 12, 20, 14, 14, 20, 60]);
    return ws;
};

/**
 * Primary export function.
 * @param {Object} options
 * @param {Object} options.stats  - computed stats from reportService.computeStats()
 * @param {Array}  options.incidents - incident list
 * @param {Object} options.filters - applied filters (for display in overview sheet)
 */
export const exportReportExcel = ({ stats = {}, incidents = [], filters = {} } = {}) => {
    const wb = XLSX.utils.book_new();

    const incidentStats = {
        total: incidents.length,
        open: incidents.filter((i) => i.status === 'OPEN').length,
        investigating: incidents.filter((i) => i.status === 'INVESTIGATING').length,
        resolved: incidents.filter((i) => i.status === 'RESOLVED').length,
    };

    XLSX.utils.book_append_sheet(wb, buildOverviewSheet(stats.kpi, incidentStats, filters), 'Tổng quan');
    XLSX.utils.book_append_sheet(wb, buildFrequencySheet(stats.usageFrequency, stats.weekLabels), 'Tần suất sử dụng');
    XLSX.utils.book_append_sheet(wb, buildTopRoomsSheet(stats.topRooms), 'Top phòng');
    XLSX.utils.book_append_sheet(wb, buildTopDepartmentsSheet(stats.topDepartments), 'Top đơn vị');
    XLSX.utils.book_append_sheet(wb, buildUtilizationSheet(stats.utilization), 'Hiệu suất khai thác');
    XLSX.utils.book_append_sheet(wb, buildIncidentsSheet(incidents), 'Sự cố');

    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    XLSX.writeFile(wb, `BaoCaoPhongHop_${dateStr}.xlsx`);
};

/** Export only the incidents list (called from IncidentsTable) */
export const exportIncidentsExcel = (incidents = []) => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, buildIncidentsSheet(incidents), 'Sự cố');
    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    XLSX.writeFile(wb, `SuCo_${dateStr}.xlsx`);
};
