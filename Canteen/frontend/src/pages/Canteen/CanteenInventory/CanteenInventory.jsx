import React, { useState, useEffect, useCallback } from 'react';
import { Container, Button, Row, Col } from 'reactstrap';
import { useToast } from '../../../components/Common/ToastNotification';
import './CanteenInventory.scss';

import WarehouseService from '../../../services/WarehouseService';

import WarehouseStats from '../../../components/CanteenInventory/WarehouseStats';
import WarehouseFilter from '../../../components/CanteenInventory/WarehouseFilter';
import WarehouseTable from '../../../components/CanteenInventory/WarehouseTable';
import WarehouseModal from '../../../components/CanteenInventory/WarehouseModal';
import WarehouseStockModal from '../../../components/CanteenInventory/WarehouseStockModal';
import WarehouseStockView from '../../../components/CanteenInventory/WarehouseStockView';
import ConfirmModal from '../../../components/Common/ConfirmModal';
import Pagination from '../../../components/Common/Pagination';

const CanteenInventory = () => {
    const { toast } = useToast();
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(true);

    const [filter, setFilter] = useState({ search: '', status: '' });
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);

    // View mode state
    const [viewMode, setViewMode] = useState('WAREHOUSE_LIST'); // 'WAREHOUSE_LIST' | 'WAREHOUSE_STOCK'

    const [modalOpen, setModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [stockModalOpen, setStockModalOpen] = useState(false);
    const [selectedWarehouse, setSelectedWarehouse] = useState(null);

    const [stockItems, setStockItems] = useState([]);
    const [loadingStock, setLoadingStock] = useState(false);

    // Stock view pagination
    const [stockCurrentPage, setStockCurrentPage] = useState(1);
    const [stockPageSize] = useState(10);
    const [stockTotalItems, setStockTotalItems] = useState(0);

    const fetchWarehouses = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit: itemsPerPage,
                q: filter.search,
                status: filter.status
            };

            const res = await WarehouseService.getAll(params);
            if (res && res.success) {
                const mappedData = res.data.map(item => ({
                    ...item,
                    warehouse_name: item.name,
                    warehouse_code: item.code
                }));
                setWarehouses(mappedData);
                setTotalItems(res.meta?.total || 0);
            }
        } catch (error) {
            console.error("Lỗi tải kho:", error);
            toast.error("Không thể tải danh sách kho");
        } finally {
            setLoading(false);
        }
    }, [currentPage, itemsPerPage, filter, toast]);

    useEffect(() => {
        if (viewMode === 'WAREHOUSE_STOCK' && selectedWarehouse) {
            const whName = selectedWarehouse?.warehouse_name || selectedWarehouse?.name || '';
            document.title = whName ? `Xem tồn kho - ${whName}` : 'Xem tồn kho';
            return;
        }

        document.title = 'Quản lý kho';
        fetchWarehouses();
    }, [fetchWarehouses, viewMode, selectedWarehouse]);

    const handleSubmit = async (values) => {
        try {
            const payload = {
                code: values.warehouse_code,
                name: values.warehouse_name,
                managerName: values.manager,
                location: values.location,
                area: parseFloat(values.area),
                capacity: parseFloat(values.capacity),
                phone: values.phone,
                status: values.status,
                description: values.description,
                type: 'AMBIENT',
            };

            if (selectedWarehouse) {
                await WarehouseService.update(selectedWarehouse.id, payload);
                toast.success("Cập nhật kho thành công");
            } else {
                await WarehouseService.create(payload);
                toast.success("Thêm kho mới thành công");
            }

            fetchWarehouses();
            toggleModal();
        } catch (error) {
            console.error("Lỗi lưu kho:", error);
            const msg = error.response?.data?.message || "Có lỗi xảy ra";
            toast.error(msg);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!selectedWarehouse) return;
        try {
            await WarehouseService.delete(selectedWarehouse.id);
            toast.success("Xóa kho thành công");
            fetchWarehouses();
            toggleDeleteModal();
        } catch (error) {
            const msg = error.response?.data?.message || "Không thể xóa kho này";
            toast.error(msg);
        }
    };

    const handleFilterChange = (newFilter) => {
        setFilter(newFilter);
        setCurrentPage(1);
    };

    const handleResetFilter = () => {
        setFilter({ search: '', status: '' });
        setCurrentPage(1);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handleAdd = () => {
        setSelectedWarehouse(null);
        setModalOpen(true);
    };

    const handleEdit = (warehouse) => {
        setSelectedWarehouse(warehouse);
        setModalOpen(true);
    };

    const toggleModal = () => setModalOpen(!modalOpen);
    const toggleStockModal = () => setStockModalOpen(!stockModalOpen);
    const toggleDeleteModal = () => setDeleteModalOpen(!deleteModalOpen);
    const handleDeleteClick = (warehouse) => {
        setSelectedWarehouse(warehouse);
        setDeleteModalOpen(true);
    };

    const handleViewStock = async (warehouse) => {
        setSelectedWarehouse(warehouse);
        setViewMode('WAREHOUSE_STOCK');
        setModalOpen(false);
        setDeleteModalOpen(false);
        setStockModalOpen(false);
        setLoadingStock(true);
        setStockItems([]);
        setStockCurrentPage(1);

        try {
            const res = await WarehouseService.getStocks(warehouse.id);

            if (res && res.data) {
                // Map API data and add mock period data (opening, import, export, closing)
                const mappedItems = res.data.map((item, index) => {
                    const currentQty = item.quantity || 0;
                    const unit = item.unit ? item.unit.name : (item.unitName || '');

                    // Generate mock data for period columns
                    // In real implementation, this would come from API
                    const openingQty = Math.max(0, currentQty - Math.floor(Math.random() * 10));
                    const inQty = Math.floor(Math.random() * 15) + 5;
                    const outQty = Math.floor(Math.random() * 10) + 1;
                    const outPromoQty = Math.floor(Math.random() * 3);
                    const closingQty = currentQty;

                    // Mock price per unit (would come from API in real scenario)
                    const pricePerUnit = (Math.floor(Math.random() * 50) + 10) * 1000;

                    return {
                        id: item.ingredientId,
                        itemCode: `HH${String(index + 1).padStart(3, '0')}`,
                        itemName: item.ingredientName,
                        uom: unit,

                        // Tồn đầu kỳ
                        openingQty: openingQty,
                        openingValue: openingQty * pricePerUnit,

                        // Nhập trong kỳ
                        inQty: inQty,
                        inValue: inQty * pricePerUnit,
                        inImportValue: inQty * pricePerUnit * 1.05, // Mock import value slightly higher

                        // Xuất trong kỳ
                        outQty: outQty,
                        outPromoQty: outPromoQty,
                        outValue: outQty * pricePerUnit,
                        outSalesValue: outQty * pricePerUnit * 1.15, // Mock sales value slightly higher

                        // Tồn cuối kỳ
                        closingQty: closingQty,
                        closingValue: closingQty * pricePerUnit,

                        // Keep original fields for backward compatibility
                        quantity: item.quantity,
                        minStock: item.minStock
                    };
                });
                setStockItems(mappedItems);
                setStockTotalItems(mappedItems.length);
            }
        } catch (error) {
            console.error("Lỗi tải tồn kho:", error);
            toast.error("Không thể tải dữ liệu tồn kho");
        } finally {
            setLoadingStock(false);
        }
    };

    const handleBackToList = () => {
        setViewMode('WAREHOUSE_LIST');
        setSelectedWarehouse(null);
        setStockItems([]);
        setStockCurrentPage(1);
        setStockTotalItems(0);
    };

    const stats = {
        total: totalItems,
        active: warehouses.filter(w => w.status === 'active').length,
        maintenance: warehouses.filter(w => w.status === 'maintenance').length,
        totalArea: warehouses.reduce((sum, w) => sum + (Number(w.area) || 0), 0)
    };

    return (
        <React.Fragment>
            <div className="page-content canteen-inventory-page">
                <Container fluid>
                    <Row className="mb-4 align-items-center">
                        {viewMode === 'WAREHOUSE_LIST' ? (
                            <>
                                <Col>
                                    <h4 className="card-title text-uppercase font-size-18 text-primary mb-1"></h4>
                                    <p className="text-muted mb-0 font-size-13"></p>
                                </Col>
                                <Col xs="auto">
                                    <Button color="primary" className="rounded-pill shadow-sm px-4" onClick={handleAdd}>
                                        <i className="ri-add-line me-2"></i> Thêm kho mới
                                    </Button>
                                </Col>
                            </>
                        ) : (
                            <Col>
                                <h4 className="card-title text-uppercase font-size-18 text-primary mb-1">Xem tồn kho</h4>
                                <p className="text-muted mb-0 font-size-13">
                                    {selectedWarehouse
                                        ? `Kho: ${selectedWarehouse?.warehouse_name || selectedWarehouse?.name}`
                                        : 'Danh sách nguyên liệu tồn kho'}
                                </p>
                            </Col>
                        )}
                    </Row>

                    {viewMode === 'WAREHOUSE_LIST' ? (
                        <>
                            <WarehouseStats stats={stats} />
                            <WarehouseFilter filter={filter} setFilter={handleFilterChange} onReset={handleResetFilter} />

                            {loading ? (
                                <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                            ) : (
                                <>
                                    <WarehouseTable
                                        warehouses={warehouses}
                                        onEdit={handleEdit}
                                        onDelete={handleDeleteClick}
                                        onViewStock={handleViewStock}
                                    />
                                    <div className="mt-3">
                                        <Pagination
                                            currentPage={currentPage}
                                            totalItems={totalItems}
                                            pageSize={itemsPerPage}
                                            onPageChange={handlePageChange}
                                        />
                                    </div>
                                </>
                            )}
                        </>
                    ) : (
                        <WarehouseStockView
                            warehouse={selectedWarehouse}
                            stockItems={stockItems}
                            loading={loadingStock}
                            onBack={handleBackToList}
                            currentPage={stockCurrentPage}
                            totalItems={stockTotalItems}
                            pageSize={stockPageSize}
                            onPageChange={setStockCurrentPage}
                        />
                    )}

                    <WarehouseModal
                        isOpen={modalOpen}
                        toggle={toggleModal}
                        warehouse={selectedWarehouse}
                        onSubmit={handleSubmit}
                    />

                    <ConfirmModal
                        isOpen={deleteModalOpen}
                        toggle={toggleDeleteModal}
                        title="Xóa kho"
                        message={`Bạn có chắc muốn xóa kho "${selectedWarehouse?.name}"?`}
                        onConfirm={handleDeleteConfirm}
                        variant="danger"
                    />

                    <WarehouseStockModal
                        isOpen={stockModalOpen}
                        toggle={toggleStockModal}
                        warehouse={selectedWarehouse}
                        stockItems={stockItems}
                        loading={loadingStock}
                    />
                </Container>
            </div>
        </React.Fragment>
    );
};

export default CanteenInventory;