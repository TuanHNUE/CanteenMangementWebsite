import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Pagination from '../../../components/Common/Pagination';
import { vehicleService, vehicleDocumentService } from '../../../services/vehicleService';
import { getVehicleExpiryStatus } from '../../../utils/documentExpiry';
import ExpiryWarningWidget from '../../../components/VehicleManagement/ExpiryWarningWidget';
import VehicleListToolbar from '../../../components/VehicleManagement/VehicleListToolbar';
import VehicleTable from '../../../components/VehicleManagement/VehicleTable';
import VehicleFormModal from '../../../components/VehicleManagement/VehicleFormModal';
import VehicleDetailDrawer from '../../../components/VehicleManagement/VehicleDetailDrawer';
import ConfirmModal from '../../../components/Common/ConfirmModal';
import { useToast } from '../../../components/Common/ToastNotification';
import './VehicleManagement.css';

const PAGE_SIZE = 10;

const VehicleManagement = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [vehicles, setVehicles] = useState([]);
    const [documents, setDocuments] = useState({}); // Map: vehicleId -> documents array
    const [loading, setLoading] = useState(true);
    const [vehicleTypes, setVehicleTypes] = useState([]);

    // Filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [docExpiryFilter, setDocExpiryFilter] = useState('');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);

    // Modal/Drawer states
    const [showFormModal, setShowFormModal] = useState(false);
    const [showDetailDrawer, setShowDetailDrawer] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [editMode, setEditMode] = useState(false);

    // Confirm modal states
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
        variant: 'danger'
    });

    // Toast hook
    const { toast } = useToast();

    // Read URL query params on mount
    useEffect(() => {
        const docExpiry = searchParams.get('docExpiry');
        if (docExpiry) {
            setDocExpiryFilter(docExpiry);
        }
    }, []);

    // Update URL when docExpiryFilter changes
    useEffect(() => {
        if (docExpiryFilter) {
            setSearchParams({ docExpiry: docExpiryFilter });
        } else {
            setSearchParams({});
        }
    }, [docExpiryFilter]);

    // Load vehicles, types, and docs on mount
    useEffect(() => {
        loadVehicles();
        loadVehicleTypes();
    }, []);

    const loadVehicles = async () => {
        setLoading(true);
        try {
            const result = await vehicleService.getVehicles({
                q: searchTerm,
                status: statusFilter,
                type: typeFilter,
            });
            if (result.success) {
                const vehicleList = result.data || [];
                setVehicles(vehicleList);
                // load docs for each vehicle
                loadAllDocuments(vehicleList);
            } else {
                addToast(result.error || 'Không thể tải danh sách xe', 'error');
            }
        } catch (error) {
            addToast('Lỗi tải dữ liệu', 'error');
        } finally {
            setLoading(false);
        }
    };

    const loadVehicleTypes = async () => {
        try {
            const result = await vehicleService.getVehicleTypes();
            if (result.success) {
                setVehicleTypes(result.data);
            }
        } catch (error) {
            console.error('Error loading vehicle types:', error);
        }
    };

    const loadAllDocuments = async (vehicleList) => {
        try {
            const docsMap = {};
            await Promise.all(
                vehicleList.map(async (vehicle) => {
                    const result = await vehicleDocumentService.getVehicleDocuments(vehicle.id);
                    if (result.success) {
                        docsMap[vehicle.id] = result.data;
                    }
                })
            );
            setDocuments(docsMap);
        } catch (error) {
            console.error('Error loading documents:', error);
        }
    };

    // Reload when filters change and reset to first page
    useEffect(() => {
        setCurrentPage(1);
        loadVehicles();
    }, [searchTerm, statusFilter, typeFilter]);

    const addToast = (message, type = 'success') => {
        if (toast[type]) {
            toast[type](message);
        } else {
            toast.info(message);
        }
    };

    // ========== HANDLERS ==========

    const handleAddClick = () => {
        setSelectedVehicle(null);
        setEditMode(false);
        setShowFormModal(true);
    };

    const handleEditClick = (vehicle) => {
        setSelectedVehicle(vehicle);
        setEditMode(true);
        setShowFormModal(true);
    };

    const handleViewDetail = (vehicle) => {
        setSelectedVehicle(vehicle);
        setShowDetailDrawer(true);
    };

    const handleFormSubmit = async (formData) => {
        try {
            let result;
            if (editMode && selectedVehicle) {
                result = await vehicleService.updateVehicle(selectedVehicle.id, formData);
            } else {
                result = await vehicleService.createVehicle(formData);
            }

            if (result.success) {
                addToast(editMode ? 'Cập nhật xe thành công' : 'Thêm xe thành công', 'success');
                setShowFormModal(false);
                loadVehicles();
                loadVehicleTypes();
            } else {
                addToast(result.error || 'Có lỗi xảy ra', 'error');
            }
        } catch (error) {
            addToast('Lỗi khi lưu dữ liệu', 'error');
        }
    };

    const handleDeleteClick = (vehicle) => {
        if (vehicle.isBooked) {
            addToast('Không thể xóa xe đang được điều phối hoặc đang chạy.', 'error');
            return;
        }

        setConfirmModal({
            isOpen: true,
            title: 'Xác nhận xóa xe',
            message: `Bạn có chắc chắn muốn xóa xe "${vehicle.name}" (${vehicle.plateNumber})? Thao tác này không thể hoàn tác.`,
            variant: 'danger',
            onConfirm: async () => {
                try {
                    const result = await vehicleService.deleteVehicle(vehicle.id);
                    if (result.success) {
                        addToast('Xóa xe thành công', 'success');
                        loadVehicles();
                    } else {
                        addToast(result.error || 'Không thể xóa xe', 'error');
                    }
                } catch (error) {
                    addToast('Lỗi khi xóa xe', 'error');
                }
            }
        });
    };

    const handleToggleActive = (vehicle) => {
        if (vehicle.isBooked) {
            addToast('Không thể vô hiệu hóa xe đang được điều phối hoặc đang chạy.', 'error');
            return;
        }

        const isCurrentlyActive = vehicle.isActive;
        const actionText = isCurrentlyActive ? 'vô hiệu hóa' : 'kích hoạt';

        setConfirmModal({
            isOpen: true,
            title: `Xác nhận ${actionText} xe`,
            message: `Bạn có chắc chắn muốn ${actionText} xe "${vehicle.name}" (${vehicle.plateNumber})?`,
            variant: isCurrentlyActive ? 'warning' : 'success',
            onConfirm: async () => {
                try {
                    const result = await vehicleService.toggleVehicleActive(vehicle.id);
                    if (result.success) {
                        addToast(`${isCurrentlyActive ? 'Vô hiệu hóa' : 'Kích hoạt'} xe thành công`, 'success');
                        loadVehicles();
                    } else {
                        addToast(result.error || 'Không thể thay đổi trạng thái xe', 'error');
                    }
                } catch (error) {
                    addToast('Lỗi khi thay đổi trạng thái xe', 'error');
                }
            }
        });
    };

    const closeConfirmModal = () => {
        setConfirmModal({ ...confirmModal, isOpen: false });
    };

    // Apply document expiry filter
    const filteredVehicles = useMemo(() => {
        if (!docExpiryFilter || docExpiryFilter === 'all') {
            return vehicles;
        }

        return vehicles.filter(vehicle => {
            const docs = documents[vehicle.id] || [];
            const expiryStatus = getVehicleExpiryStatus(docs);

            if (docExpiryFilter === 'expired') {
                return expiryStatus.level === 'expired';
            }
            if (docExpiryFilter === 'warning') {
                return expiryStatus.level === 'warning' || expiryStatus.level === 'expired';
            }
            if (docExpiryFilter === 'ok') {
                return expiryStatus.level === 'ok';
            }
            return true;
        });
    }, [vehicles, documents, docExpiryFilter]);

    // Reset page when docExpiryFilter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [docExpiryFilter]);

    // Paginated slice
    const paginatedVehicles = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return filteredVehicles.slice(start, start + PAGE_SIZE);
    }, [filteredVehicles, currentPage]);

    const handleWidgetVehicleClick = (vehicle) => {
        handleViewDetail(vehicle);
    };

    const handleWidgetViewAllClick = () => {
        setDocExpiryFilter('warning');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="vehicle-management">
            <div className="vm-header">
                <h1 className="vm-title">Quản lý xe</h1>
            </div>

            {/* Expiry Warning Widget */}
            <ExpiryWarningWidget
                vehicles={vehicles}
                documentsMap={documents}
                onVehicleClick={handleWidgetVehicleClick}
                onViewAllClick={handleWidgetViewAllClick}
            />

            <VehicleListToolbar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                typeFilter={typeFilter}
                onTypeChange={setTypeFilter}
                docExpiryFilter={docExpiryFilter}
                onDocExpiryChange={setDocExpiryFilter}
                vehicleTypes={vehicleTypes}
                onAddClick={handleAddClick}
            />

            <VehicleTable
                vehicles={paginatedVehicles}
                documentsMap={documents}
                loading={loading}
                onViewDetail={handleViewDetail}
                onEdit={handleEditClick}
                onDelete={handleDeleteClick}
                onToggleActive={handleToggleActive}
            />

            <Pagination
                currentPage={currentPage}
                totalItems={filteredVehicles.length}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
            />

            {/* Form Modal */}
            {showFormModal && (
                <VehicleFormModal
                    isOpen={showFormModal}
                    toggle={() => setShowFormModal(false)}
                    vehicle={selectedVehicle}
                    editMode={editMode}
                    onSubmit={handleFormSubmit}
                    vehicleTypes={vehicleTypes}
                />
            )}

            {/* Detail Drawer */}
            {showDetailDrawer && selectedVehicle && (
                <VehicleDetailDrawer
                    isOpen={showDetailDrawer}
                    onClose={() => setShowDetailDrawer(false)}
                    vehicle={selectedVehicle}
                    onEdit={() => {
                        setShowDetailDrawer(false);
                        handleEditClick(selectedVehicle);
                    }}
                    onReload={loadVehicles}
                />
            )}

            {/* Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                toggle={closeConfirmModal}
                title={confirmModal.title}
                message={confirmModal.message}
                onConfirm={confirmModal.onConfirm}
                variant={confirmModal.variant}
            />


        </div>
    );
};

export default VehicleManagement;
