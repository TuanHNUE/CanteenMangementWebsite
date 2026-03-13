import React, { useState, useEffect, useMemo } from 'react';
import { Container, Row, Col, Button } from 'reactstrap';
import PurchaseSummary from "../../../components/Purchase/PurchaseSummary";
import PurchaseSearch from "../../../components/Purchase/PurchaseSearch";
import PurchaseTable from "../../../components/Purchase/PurchaseTable";
import PurchaseDetailModal from "../../../components/Purchase/PurchaseDetailModal";
import PurchaseModal from "../../../components/Purchase/PurchaseModal";
import ConfirmModal from "../../../components/Common/ConfirmModal";
import Pagination from "../../../components/Common/Pagination";
import { useToast } from '../../../components/Common/ToastNotification';
import "./CanteenPurchasing.scss";
import purchaseService from "../../../services/purchaseService";

export default function CanteenPurchasing() {
    const { toast } = useToast();
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [itemsPerPage] = useState(10);

    const [selectedPurchase, setSelectedPurchase] = useState(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const fetchPurchases = async () => {
        try {
            setLoading(true);
            const statusMap = {
                'pending': 'PENDING',
                'done': 'COMPLETED',
                'all': ''
            };

            const response = await purchaseService.getAll({
                page: currentPage,
                limit: itemsPerPage,
                search: searchTerm,
                status: statusMap[statusFilter]
            });


            const mappedData = response.data.map(item => ({
                id: item.id,
                code: item.code,
                warehouse: item.warehouse?.warehouse_name || "N/A",
                warehouseId: item.warehouseId,
                supplier: item.supplierName || "N/A",
                date: item.transactionDate ? new Date(item.transactionDate).toLocaleDateString('vi-VN') : "N/A",
                items: item.details?.length || 0,
                total: (item.totalAmount || 0).toLocaleString('vi-VN'),
                status: item.status === 'COMPLETED' ? 'done' : 'pending',
                phone: item.supplierPhone || "",
                note: item.description || "",
                itemsList: (item.details || []).map(d => ({
                    id: d.id,
                    name: d.ingredient?.name || "N/A",
                    code: d.ingredient?.code || `ING${d.ingredientId}`,
                    quantity: d.quantity,
                    unit: "kg",
                    price: d.price.toLocaleString('vi-VN'),
                    total: (d.quantity * d.price).toLocaleString('vi-VN'),
                    ingredientId: d.ingredientId
                }))
            }));

            setPurchases(mappedData);
            setTotalItems(response.pagination.total);
        } catch (error) {
            toast.error("Không thể tải danh sách phiếu mua hàng");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        document.title = 'Quản lý mua hàng';
        fetchPurchases();
    }, [currentPage, searchTerm, statusFilter, refreshTrigger]);


    const toggleDetailModal = () => setIsDetailModalOpen(!isDetailModalOpen);
    const handleViewDetail = (item) => {
        setSelectedPurchase(item);
        setIsDetailModalOpen(true);
    };


    const toggleEditModal = () => {
        setIsEditModalOpen(!isEditModalOpen);
        if (isEditModalOpen) setSelectedPurchase(null);
    };

    const handleCreate = () => {
        setSelectedPurchase(null);
        setIsEditModalOpen(true);
    };

    const handleEdit = (item) => {
        setSelectedPurchase(item);
        setIsEditModalOpen(true);
    };

    const handleFormSubmit = async (values) => {
        try {
            const apiData = {
                code: values.code,
                warehouseId: values.warehouseId || 1,
                supplierName: values.supplier,
                supplierPhone: values.phone,
                description: values.note,
                status: values.status === 'done' ? 'COMPLETED' : 'PENDING',
                transactionDate: values.date ? new Date(values.date.split('/').reverse().join('-')) : new Date(),
                totalAmount: parseFloat(values.total.replace(/\./g, '')),
                items: (values.itemsList || []).map(item => ({
                    ingredientId: item.ingredientId,
                    quantity: parseFloat(item.quantity),
                    price: typeof item.price === 'string' ? parseFloat(item.price.replace(/\./g, '')) : item.price
                }))
            };

            if (selectedPurchase) {
                await purchaseService.update(selectedPurchase.id, apiData);
                toast.success("Cập nhật phiếu mua hàng thành công");
            } else {
                await purchaseService.create(apiData);
                toast.success("Tạo phiếu mua hàng mới thành công");
            }
            fetchPurchases();
            toggleEditModal();
        } catch (error) {
            toast.error(error.response?.data?.message || "Thao tác thất bại");
        }
    };


    const toggleDeleteModal = () => setIsDeleteModalOpen(!isDeleteModalOpen);
    const handleDeleteClick = (id) => {
        const item = purchases.find(p => p.id === id);
        setSelectedPurchase(item);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            await purchaseService.delete(selectedPurchase.id);
            toast.success("Xóa phiếu mua hàng thành công");
            fetchPurchases();
        } catch (error) {
            toast.error("Xóa thất bại");
        }
        toggleDeleteModal();
    };


    const stats = useMemo(() => {
        return {
            total: totalItems,
            pending: purchases.filter(i => i.status === 'pending').length,
            done: purchases.filter(i => i.status === 'done').length,
            amount: purchases.reduce((acc, curr) => acc + parseFloat((curr.total || "0").replace(/\./g, '')), 0).toLocaleString('vi-VN')
        };
    }, [purchases, totalItems]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    return (
        <React.Fragment>
            <div className="page-content purchasing-page">
                <Container fluid>
                    <Row className="mb-4 align-items-center">
                        <Col>
                            <h4 className="card-title text-uppercase font-size-18 text-primary mb-1">Quản Lý Mua Hàng</h4>
                            <p className="text-muted mb-0 font-size-13">Kiến tạo quy trình nhập hàng chuyên nghiệp và minh bạch</p>
                        </Col>
                        <Col xs="auto">
                            <Button color="primary" className="rounded-pill shadow-sm px-4" onClick={handleCreate}>
                                <i className="ri-add-line me-2"></i> Thêm phiếu nhập mới
                            </Button>
                        </Col>
                    </Row>

                    <PurchaseSummary stats={stats} />

                    <PurchaseSearch
                        searchTerm={searchTerm}
                        onSearch={(val) => { setSearchTerm(val); setCurrentPage(1); }}
                        statusFilter={statusFilter}
                        onStatusChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}
                        onReload={() => {
                            setRefreshTrigger(prev => prev + 1);
                            toast.success("Đang làm mới dữ liệu...");
                        }}
                    />

                    <PurchaseTable
                        data={purchases}
                        onView={handleViewDetail}
                        onEdit={handleEdit}
                        onDelete={handleDeleteClick}
                    />

                    <div className="mt-3">
                        <Pagination
                            currentPage={currentPage}
                            totalItems={totalItems}
                            pageSize={itemsPerPage}
                            onPageChange={handlePageChange}
                        />
                    </div>
                </Container>
            </div>

            <PurchaseDetailModal
                isOpen={isDetailModalOpen}
                toggle={toggleDetailModal}
                purchase={selectedPurchase}
            />

            <PurchaseModal
                isOpen={isEditModalOpen}
                toggle={toggleEditModal}
                purchase={selectedPurchase}
                onSubmit={handleFormSubmit}
            />

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                toggle={toggleDeleteModal}
                title="Xác nhận xóa phiếu"
                message={`Bạn có chắc chắn muốn xóa phiếu mua hàng "${selectedPurchase?.code}" không? Hành động này không thể hoàn tác.`}
                onConfirm={handleDeleteConfirm}
                variant="danger"
                confirmText="Xóa phiếu"
            />
        </React.Fragment>
    );
}
