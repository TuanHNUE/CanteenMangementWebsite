import React, { useState, useEffect } from 'react';
import { Container, Button, Alert, UncontrolledTooltip } from 'reactstrap';
import { Link } from 'react-router-dom';
import ConfirmModal from '../../../components/Common/ConfirmModal';
import Pagination from '../../../components/Common/Pagination';
import { ToastProvider, useToast } from '../../../components/Common/ToastNotification';
import './CanteenRegistration.scss';

import RegistrationStats from '../../../components/CanteenRegistration/RegistrationStats';
import RegistrationFilter from '../../../components/CanteenRegistration/RegistrationFilter';
import RegistrationList from '../../../components/CanteenRegistration/RegistrationList';
import RegistrationModal from '../../../components/CanteenRegistration/RegistrationModal';
import RegistrationDetailModal from '../../../components/CanteenRegistration/RegistrationDetailModal';

// import { mockRegistrationService } from '../../../services/mockRegistrationService';
import { registrationService } from '../../../services/registrationService'; // THÊM
import paymentService from '../../../services/paymentService'; // Use default import

const CanteenRegistrationContent = () => {
    const { toast } = useToast();
    const [registrations, setRegistrations] = useState([]);
    const [filteredRegistrations, setFilteredRegistrations] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [paymentStatus, setPaymentStatus] = useState({
        balance: 0,
        debt: 0,
        isAllowedBooking: true,
        dueDate: null
    });
    const [modalOpen, setModalOpen] = useState(false);
    const [dishes, setDishes] = useState([]);

    const [filter, setFilter] = useState({ search: '', type: '' });
    const [editingRegistration, setEditingRegistration] = useState(null);

    const [detailModal, setDetailModal] = useState({ isOpen: false, data: null });

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        document.title = "Đăng ký suất ăn";
        loadData();
    }, []);

    useEffect(() => {
        // Lọc bỏ các booking đã hủy (CANCELLED)
        let result = registrations.filter(r => r.status !== 'CANCELLED');

        const userRole = JSON.parse(localStorage.getItem('authUser'))?.role;
        if (userRole === 'EMPLOYEE') {
            result = result.filter(r => !r.is_guest_booking);
        }

        if (filter.search) {
            const lowerSearch = filter.search.toLowerCase();
            result = result.filter(r => {
                const formattedDate = new Date(r.booking_date).toLocaleDateString('vi-VN', {
                    weekday: 'long',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                }).toLowerCase();

                return (
                    (r.guest_name && r.guest_name.toLowerCase().includes(lowerSearch)) ||
                    (r.booking_code && r.booking_code.toLowerCase().includes(lowerSearch)) ||
                    r.booking_date.includes(lowerSearch) ||
                    formattedDate.includes(lowerSearch)
                );
            });
        }

        if (filter.type) {
            if (filter.type === 'guest') {
                result = result.filter(r => r.is_guest_booking);
            } else if (filter.type === 'regular') {
                result = result.filter(r => !r.is_guest_booking);
            }
        }

        result.sort((a, b) => {
            if (a.booking_date !== b.booking_date) {
                return a.booking_date.localeCompare(b.booking_date);
            }
            return (a.is_guest_booking === b.is_guest_booking) ? 0 : (a.is_guest_booking ? 1 : -1);
        });

        setFilteredRegistrations(result);
        setCurrentPage(1);
    }, [registrations, filter]);

    const loadData = async () => {
        setLoading(true);
        try {
            console.log('Loading registration data...');

            let regData = [], statsData = null, dishData = [], paymentData = null;

            try {
                regData = await registrationService.getAll();
                console.log('Loaded registrations:', regData?.length);
            } catch (e) {
                console.error('Failed to load registrations:', e);
                toast.error(`Lỗi tải danh sách: ${e.message}`);
            }

            try {
                statsData = await registrationService.getStats();
                console.log('Loaded stats:', statsData);
            } catch (e) {
                console.error('Failed to load stats:', e);
            }

            try {
                dishData = await registrationService.getDishes();
                console.log('Loaded dishes:', dishData?.length);
            } catch (e) {
                console.error('Failed to load dishes:', e);
                toast.error(`Lỗi tải món ăn: ${e.message}`);
            }

            try {
                // Use real payment service instead of mock
                const walletResponse = await paymentService.getWallet();
                const walletInfo = walletResponse.data;
                console.log('Loaded wallet info:', walletInfo);

                // Adapt wallet info to payment status format
                paymentData = {
                    balance: walletInfo.balance || 0,
                    debt: walletInfo.debtAmount || 0,
                    isAllowedBooking: !walletInfo.isLocked, // Wallet not locked = can book
                    dueDate: walletInfo.isLocked ? new Date().toISOString().split('T')[0] : null,
                    maxDebtLimit: walletInfo.maxDebtLimit || 0
                };
            } catch (e) {
                console.error('Failed to load payment:', e);
                // Default to allowing booking if API fails
                paymentData = { balance: 0, isAllowedBooking: true, debt: 0 };
            }

            setRegistrations(regData || []);
            setStats(statsData || { total: 0, today: 0, upcoming: 0, totalQuantity: 0 });
            setDishes(dishData || []);
            setPaymentStatus(paymentData);

        } catch (error) {
            console.error("General load error", error);
            toast.error("Có lỗi xảy ra khi tải dữ liệu");
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (data) => {
        try {
            if (editingRegistration) {
                await registrationService.update(editingRegistration.id, data);
                toast.success("Cập nhật đăng ký thành công!");
            } else {
                await registrationService.create(data);
                toast.success("Đăng ký thành công!");
            }
            setModalOpen(false);
            setEditingRegistration(null);
            loadData();
        } catch (error) {
            toast.error("Thao tác thất bại: " + error.message);
        }
    };

    const handleView = (reg) => {
        setDetailModal({ isOpen: true, data: reg });
    };

    const handleEdit = (reg) => {
        setEditingRegistration(reg);
        setModalOpen(true);
    };

    const handleCreateNew = () => {
        setEditingRegistration(null);
        setModalOpen(true);
    };

    const handleCancel = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Xác nhận hủy',
            message: 'Bạn có chắc chắn muốn hủy đăng ký này không?',
            onConfirm: async () => {
                try {
                    await registrationService.cancel(id);
                    toast.success("Hủy đăng ký thành công");
                    loadData();
                } catch (error) {
                    toast.error(error.message);
                }
            }
        });
    };

    const toggleConfirmModal = () => {
        setConfirmModal(prev => ({ ...prev, isOpen: !prev.isOpen }));
    };

    const handleFilterChange = (key, value) => {
        setFilter(prev => ({ ...prev, [key]: value }));
    };

    const handleResetFilter = () => {
        setFilter({ search: '', type: '' });
    };

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentRegistrations = filteredRegistrations.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    return (
        <div className="page-content">
            <Container fluid>
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
                    <h4 className="font-size-18 text-uppercase font-weight-bold color-primary mb-0 text-primary">
                        <i className="me-2"></i>
                    </h4>
                    <div>
                        <Button
                            color="primary"
                            className="btn-rounded shadow-sm btn-add-new"
                            id="btnCreateNewRegistration"
                            disabled={!paymentStatus.isAllowedBooking}
                            onClick={handleCreateNew}
                        >
                            <i className="ri-add-line me-1"></i> Tạo đăng ký mới
                        </Button>
                        {!paymentStatus.isAllowedBooking && (
                            <UncontrolledTooltip placement="left" target="btnCreateNewRegistration">
                                Tài khoản bị khóa do công nợ. Vui lòng thanh toán để mở khóa.
                            </UncontrolledTooltip>
                        )}
                    </div>
                </div>

                {/* Payment Lock Alert */}
                {!paymentStatus.isAllowedBooking && (
                    <Alert color="danger" className="mb-4 d-flex align-items-start">
                        <i className="ri-lock-line me-2 mt-1" style={{ fontSize: '1.25rem' }}></i>
                        <div className="flex-grow-1">
                            <strong>Tài khoản bị khóa!</strong> Bạn có công nợ {(paymentStatus.debt || 0).toLocaleString('vi-VN')} ₫.
                            {paymentStatus.dueDate && (
                                <span> Vui lòng thanh toán trước <strong>{paymentStatus.dueDate}</strong></span>
                            )} để mở khóa chức năng đăng ký suất ăn.
                            <Link to="/canteen/payment" className="alert-link ms-2">
                                Đi tới trang thanh toán <i className="ri-arrow-right-line"></i>
                            </Link>
                        </div>
                    </Alert>
                )}

                <RegistrationStats stats={stats} />

                <RegistrationFilter
                    filter={filter}
                    onFilterChange={handleFilterChange}
                    onReset={handleResetFilter}
                />

                <RegistrationList
                    registrations={currentRegistrations}
                    loading={loading}
                    onCancel={handleCancel}
                    onEdit={handleEdit}
                    onView={handleView}
                    startIndex={indexOfFirstItem}
                />

                <div className="mt-3">
                    <Pagination
                        currentPage={currentPage}
                        totalItems={filteredRegistrations.length}
                        pageSize={itemsPerPage}
                        onPageChange={handlePageChange}
                    />
                </div>

                <RegistrationModal
                    isOpen={modalOpen}
                    toggle={() => setModalOpen(!modalOpen)}
                    onSubmit={handleCreate}
                    dishes={dishes}
                    editData={editingRegistration}
                    userRole={JSON.parse(localStorage.getItem('authUser'))?.role}
                    existingRegistrations={registrations}
                />

                <RegistrationDetailModal
                    isOpen={detailModal.isOpen}
                    toggle={() => setDetailModal({ ...detailModal, isOpen: !detailModal.isOpen })}
                    data={detailModal.data}
                    dishes={dishes}
                />

                <ConfirmModal
                    isOpen={confirmModal.isOpen}
                    toggle={toggleConfirmModal}
                    title={confirmModal.title}
                    message={confirmModal.message}
                    onConfirm={confirmModal.onConfirm}
                />
            </Container>
        </div>
    );
};

const CanteenRegistration = () => {
    return (
        <ToastProvider>
            <CanteenRegistrationContent />
        </ToastProvider>
    );
};

export default CanteenRegistration;
