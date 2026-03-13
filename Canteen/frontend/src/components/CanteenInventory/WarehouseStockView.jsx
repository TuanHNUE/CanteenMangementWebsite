import React from 'react';
import { Button, Table, Spinner } from 'reactstrap';
import * as XLSX from 'xlsx';
import Pagination from '../Common/Pagination';
import { useToast } from '../Common/ToastNotification';
import './WarehouseStockView.css';

const WarehouseStockView = ({
    warehouse,
    stockItems,
    loading,
    onBack,
    currentPage,
    totalItems,
    pageSize,
    onPageChange
}) => {
    const { toast } = useToast();

    // Format currency to VND
    const formatCurrency = (value) => {
        if (!value && value !== 0) return '-';
        return value.toLocaleString('vi-VN');
    };

    // Format quantity with 2 decimal places
    const formatQuantity = (value) => {
        if (!value && value !== 0) return '-';
        return Number(value).toFixed(2);
    };

    // Handle Excel export
    const handleExportExcel = () => {
        try {
            if (!stockItems || stockItems.length === 0) {
                toast.error('Không có dữ liệu để xuất');
                return;
            }

            // Prepare data for export
            const exportData = stockItems.map((item, index) => ({
                'STT': index + 1,
                'Mã hàng': item.itemCode || '-',
                'Tên hàng': item.itemName || '-',
                'ĐVT': item.uom || '-',
                'Tồn đầu kỳ - Số lượng': formatQuantity(item.openingQty),
                'Tồn đầu kỳ - Giá trị': formatCurrency(item.openingValue),
                'Nhập trong kỳ - Số lượng': formatQuantity(item.inQty),
                'Nhập trong kỳ - Giá trị': formatCurrency(item.inValue),
                'Nhập trong kỳ - Giá trị nhập': formatCurrency(item.inImportValue),
                'Xuất trong kỳ - Số lượng': formatQuantity(item.outQty),
                'Xuất trong kỳ - SL khuyến mãi': formatQuantity(item.outPromoQty),
                'Xuất trong kỳ - Giá trị': formatCurrency(item.outValue),
                'Xuất trong kỳ - Giá trị bán': formatCurrency(item.outSalesValue),
                'Tồn cuối kỳ - Số lượng': formatQuantity(item.closingQty),
                'Tồn cuối kỳ - Giá trị': formatCurrency(item.closingValue),
            }));

            // Create workbook and worksheet
            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.json_to_sheet(exportData);

            // Set column widths for better readability
            ws['!cols'] = [
                { wch: 5 },  // STT
                { wch: 12 }, // Mã hàng
                { wch: 25 }, // Tên hàng
                { wch: 8 },  // ĐVT
                { wch: 12 }, // Tồn đầu - SL
                { wch: 15 }, // Tồn đầu - GT
                { wch: 12 }, // Nhập - SL
                { wch: 15 }, // Nhập - GT
                { wch: 15 }, // Nhập - GT nhập
                { wch: 12 }, // Xuất - SL
                { wch: 12 }, // Xuất - SL KM
                { wch: 15 }, // Xuất - GT
                { wch: 15 }, // Xuất - GT bán
                { wch: 12 }, // Tồn cuối - SL
                { wch: 15 }, // Tồn cuối - GT
            ];

            XLSX.utils.book_append_sheet(wb, ws, "Tồn kho");

            // Generate filename with current date
            const today = new Date();
            const dateStr = today.getFullYear() +
                String(today.getMonth() + 1).padStart(2, '0') +
                String(today.getDate()).padStart(2, '0');
            const warehouseName = warehouse?.warehouse_name || warehouse?.name || 'kho';
            const fileName = `ton-kho_${warehouseName}_${dateStr}.xlsx`;

            // Write file
            XLSX.writeFile(wb, fileName);

            toast.success(`Xuất file Excel thành công: ${fileName}`);
        } catch (error) {
            console.error('Lỗi xuất Excel:', error);
            toast.error('Không thể xuất file Excel');
        }
    };

    // Paginate stock items
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedItems = stockItems.slice(startIndex, endIndex);

    return (
        <div className="warehouse-stock-view">
            {/* Header with Back button, title and Export button */}
            <div className="stock-header d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-2 mb-4 bg-white p-3 rounded shadow-sm">
                <div className="d-flex align-items-center gap-3 w-100 w-sm-auto">
                    <Button
                        color="secondary"
                        outline
                        className="w-100 w-sm-auto rounded-pill px-4"
                        onClick={onBack}
                    >
                        <i className="ri-arrow-left-line me-2"></i>
                        Quay lại
                    </Button>
                    <div>
                        <h5 className="mb-0 text-primary">
                            Tồn kho - {warehouse?.warehouse_name || warehouse?.name}
                        </h5>
                        {warehouse?.warehouse_code && (
                            <small className="text-muted">Mã kho: {warehouse.warehouse_code}</small>
                        )}
                    </div>
                </div>
                <Button
                    color="success"
                    className="w-100 w-sm-auto rounded-pill px-4"
                    onClick={handleExportExcel}
                    disabled={loading || !stockItems || stockItems.length === 0}
                >
                    <i className="ri-file-excel-2-line me-2"></i>
                    Xuất Excel
                </Button>
            </div>

            {/* Stock items table */}
            {loading ? (
                <div className="text-center py-5 bg-white rounded shadow-sm">
                    <Spinner color="primary" />
                    <p className="mt-3 text-muted">Đang tải dữ liệu tồn kho...</p>
                </div>
            ) : stockItems && stockItems.length > 0 ? (
                <>
                    <div className="table-responsive bg-white rounded shadow-sm">
                        <Table hover bordered className="align-middle mb-0 stock-table">
                            <thead className="bg-light text-primary">
                                {/* First header row - Group headers */}
                                <tr>
                                    <th rowSpan={2} className="text-center align-middle ps-3 w-sm-auto" style={{ minWidth: '60px' }}>STT</th>
                                    <th rowSpan={2} className="text-center align-middle text-nowrap w-sm-auto" style={{ minWidth: '100px' }}>Mã hàng</th>
                                    <th rowSpan={2} className="text-center align-middle w-sm-auto" style={{ minWidth: '200px', maxWidth: '300px' }}>Tên hàng</th>
                                    <th rowSpan={2} className="text-center align-middle text-nowrap w-sm-auto" style={{ minWidth: '70px' }}>ĐVT</th>
                                    <th colSpan={2} className="text-center bg-info bg-opacity-10 w-sm-auto">Tồn đầu kỳ</th>
                                    <th colSpan={3} className="text-center bg-success bg-opacity-10 w-sm-auto">Nhập trong kỳ</th>
                                    <th colSpan={4} className="text-center bg-warning bg-opacity-10 w-sm-auto">Xuất trong kỳ</th>
                                    <th colSpan={2} className="text-center bg-primary bg-opacity-10 w-sm-auto">Tồn cuối kỳ</th>
                                </tr>
                                {/* Second header row - Sub-column headers */}
                                <tr>
                                    {/* Tồn đầu kỳ */}
                                    <th className="text-center bg-info bg-opacity-10 text-nowrap" style={{ minWidth: '100px' }}>Số lượng</th>
                                    <th className="text-center bg-info bg-opacity-10 text-nowrap" style={{ minWidth: '120px' }}>Giá trị</th>
                                    {/* Nhập trong kỳ */}
                                    <th className="text-center bg-success bg-opacity-10 text-nowrap" style={{ minWidth: '100px' }}>Số lượng</th>
                                    <th className="text-center bg-success bg-opacity-10 text-nowrap" style={{ minWidth: '120px' }}>Giá trị</th>
                                    <th className="text-center bg-success bg-opacity-10 text-nowrap" style={{ minWidth: '120px' }}>Giá trị nhập</th>
                                    {/* Xuất trong kỳ */}
                                    <th className="text-center bg-warning bg-opacity-10 text-nowrap" style={{ minWidth: '100px' }}>Số lượng</th>
                                    <th className="text-center bg-warning bg-opacity-10 text-nowrap" style={{ minWidth: '100px' }}>SL KM</th>
                                    <th className="text-center bg-warning bg-opacity-10 text-nowrap" style={{ minWidth: '120px' }}>Giá trị</th>
                                    <th className="text-center bg-warning bg-opacity-10 text-nowrap" style={{ minWidth: '120px' }}>Giá trị bán</th>
                                    {/* Tồn cuối kỳ */}
                                    <th className="text-center bg-primary bg-opacity-10 text-nowrap" style={{ minWidth: '100px' }}>Số lượng</th>
                                    <th className="text-center bg-primary bg-opacity-10 text-nowrap pe-3" style={{ minWidth: '120px' }}>Giá trị</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedItems.map((item, index) => {
                                    const stt = (currentPage - 1) * pageSize + index + 1;
                                    return (
                                        <tr key={item.id || index}>
                                            <td className="text-center ps-3">{stt}</td>
                                            <td className="text-nowrap">{item.itemCode || '-'}</td>
                                            <td className="text-break" style={{ maxWidth: '300px' }}>{item.itemName || '-'}</td>
                                            <td className="text-center text-nowrap">{item.uom || '-'}</td>
                                            {/* Tồn đầu kỳ */}
                                            <td className="text-end">{formatQuantity(item.openingQty)}</td>
                                            <td className="text-end">{formatCurrency(item.openingValue)}</td>
                                            {/* Nhập trong kỳ */}
                                            <td className="text-end">{formatQuantity(item.inQty)}</td>
                                            <td className="text-end">{formatCurrency(item.inValue)}</td>
                                            <td className="text-end">{formatCurrency(item.inImportValue)}</td>
                                            {/* Xuất trong kỳ */}
                                            <td className="text-end">{formatQuantity(item.outQty)}</td>
                                            <td className="text-end">{formatQuantity(item.outPromoQty)}</td>
                                            <td className="text-end">{formatCurrency(item.outValue)}</td>
                                            <td className="text-end">{formatCurrency(item.outSalesValue)}</td>
                                            {/* Tồn cuối kỳ */}
                                            <td className="text-end">{formatQuantity(item.closingQty)}</td>
                                            <td className="text-end pe-3">{formatCurrency(item.closingValue)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    <div className="mt-3">
                        <Pagination
                            currentPage={currentPage}
                            totalItems={totalItems}
                            pageSize={pageSize}
                            onPageChange={onPageChange}
                        />
                    </div>
                </>
            ) : (
                <div className="text-center py-5 bg-white rounded shadow-sm">
                    <div className="avatar-lg mx-auto mb-4 bg-light rounded-circle d-flex align-items-center justify-content-center">
                        <i className="ri-inbox-2-line display-4 text-muted"></i>
                    </div>
                    <h4 className="text-muted">Kho này chưa có nguyên liệu nào</h4>
                    <p className="text-muted mb-0">Chưa có dữ liệu tồn kho để hiển thị</p>
                </div>
            )}
        </div>
    );
};

export default WarehouseStockView;
