import React, { useState, useEffect, useMemo } from 'react';
import { Container, Row, Col, Card, CardBody, Button, Input, Badge, Dropdown, DropdownToggle, DropdownMenu, DropdownItem } from 'reactstrap';
import Pagination from '../../../components/Common/Pagination';
import ApproveRejectModal from './ApproveRejectModal';
import { useToast } from '../../../components/Common/ToastNotification';
import paymentAdminService from '../../../services/paymentAdminService';
import { formatCurrency, formatTransactionStatus } from '../../../utils/format';
import { exportTransactionsToExcel } from '../../../components/SystemAdmin/Excel/ExcelHelper';
import './PaymentManagement.scss';

const PaymentManagement = () => {
    const { toast } = useToast();

    // State management
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });

    // Filter state
    const [statusFilter, setStatusFilter] = useState('PENDING'); // Default to PENDING
    const [searchTerm, setSearchTerm] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);

    // Modal state
    const [modalState, setModalState] = useState({
        isOpen: false,
        transaction: null,
        actionType: null,
        isLoading: false,
    });

    // Fetch transactions from API
    const fetchTransactions = async (page = 1, status = statusFilter) => {
        setIsLoading(true);
        try {
            const response = await paymentAdminService.getTransactions({
                status: status,
                page: page,
                limit: pagination.limit,
            });

            if (response.success) {
                setTransactions(response.data || []);
                setPagination(response.pagination);
            } else {
                toast.error('Không thể tải danh sách giao dịch');
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
            toast.error('Lỗi khi tải danh sách giao dịch');
        } finally {
            setIsLoading(false);
        }
    };

    // Initial load
    useEffect(() => {
        fetchTransactions(1, statusFilter);
    }, []);

    // Handle status filter change
    const handleStatusFilterChange = (status) => {
        setStatusFilter(status);
        setDropdownOpen(false);
        fetchTransactions(1, status);
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        fetchTransactions(newPage, statusFilter);
    };

    // Filter transactions by search term (client-side)
    const filteredTransactions = useMemo(() => {
        if (!searchTerm) return transactions;

        const term = searchTerm.toLowerCase();
        return transactions.filter(txn => {
            return (
                (txn.email && txn.email.toLowerCase().includes(term)) ||
                (txn.fullName && txn.fullName.toLowerCase().includes(term)) ||
                (txn.employeeCode && txn.employeeCode.toLowerCase().includes(term))
            );
        });
    }, [transactions, searchTerm]);

    // Open approve/reject modal
    const handleOpenModal = (transaction, actionType) => {
        setModalState({
            isOpen: true,
            transaction: transaction,
            actionType: actionType,
            isLoading: false,
        });
    };

    // Close modal
    const handleCloseModal = () => {
        setModalState({
            isOpen: false,
            transaction: null,
            actionType: null,
            isLoading: false,
        });
    };

    // Confirm approve/reject
    const handleConfirmAction = async (adminNote) => {
        setModalState(prev => ({ ...prev, isLoading: true }));

        try {
            const response = await paymentAdminService.approveTransaction({
                transactionId: modalState.transaction.id,
                status: modalState.actionType,
                adminNote: adminNote,
            });

            if (response.success) {
                toast.success(response.message);
                handleCloseModal();
                // Refresh list while maintaining current filter and page
                fetchTransactions(pagination.page, statusFilter);
            } else {
                toast.error(response.message || 'Không thể xử lý giao dịch');
                setModalState(prev => ({ ...prev, isLoading: false }));
            }
        } catch (error) {
            console.error('Error approving transaction:', error);
            toast.error(error.message || 'Lỗi khi xử lý giao dịch');
            setModalState(prev => ({ ...prev, isLoading: false }));
        }
    };

    // Export to Excel
    const handleExportExcel = () => {
        const dataToExport = searchTerm ? filteredTransactions : transactions;

        if (dataToExport.length === 0) {
            toast.warning('Không có dữ liệu để xuất');
            return;
        }

        const result = exportTransactionsToExcel(dataToExport);
        if (result.success) {
            toast.success(result.message);
        } else {
            toast.error(result.message);
        }
    };

    // Get status badge
    const getStatusBadge = (status) => {
        const { variant, label } = formatTransactionStatus(status);
        return <Badge color={variant}>{label}</Badge>;
    };

    // Status filter options
    const statusOptions = [
        { value: '', label: 'Tất cả' },
        { value: 'PENDING', label: 'Chờ duyệt' },
        { value: 'SUCCESS', label: 'Thành công' },
        { value: 'FAILED', label: 'Từ chối' },
    ];

    return (
        <div className="page-content">
            <Container fluid>
                {/* Page Header */}
                <Row className="mb-4 align-items-center">
                    <Col>
                        <h4 className="card-title text-uppercase font-size-18 text-primary mb-1">
                            Quản lý thanh toán
                        </h4>
                        <p className="text-muted mb-0 font-size-13">
                            Quản lý tất cả giao dịch thanh toán trong hệ thống
                        </p>
                    </Col>
                </Row>

                {/* Main content card */}
                <Row>
                    <Col xs="12">
                        <Card>
                            <CardBody>
                                {/* Filter and Actions Bar */}
                                <div className="payment-filter-bar mb-3">
                                    <div className="filter-left">
                                        {/* Status Filter */}
                                        <Dropdown
                                            isOpen={dropdownOpen}
                                            toggle={() => setDropdownOpen(!dropdownOpen)}
                                        >
                                            <DropdownToggle caret color={statusFilter ? 'primary' : 'light'} size="sm">
                                                <i className="ri-filter-line me-1"></i>
                                                Trạng thái: {statusOptions.find(opt => opt.value === statusFilter)?.label || 'Tất cả'}
                                            </DropdownToggle>
                                            <DropdownMenu>
                                                {statusOptions.map(option => (
                                                    <DropdownItem
                                                        key={option.value}
                                                        active={statusFilter === option.value}
                                                        onClick={() => handleStatusFilterChange(option.value)}
                                                    >
                                                        {option.label}
                                                    </DropdownItem>
                                                ))}
                                            </DropdownMenu>
                                        </Dropdown>

                                        {/* Search Input */}
                                        <Input
                                            type="text"
                                            placeholder="Tìm theo email, tên, mã nhân viên..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="payment-search"
                                        />
                                    </div>

                                    <div className="filter-right">
                                        {/* Export Excel Button */}
                                        <Button
                                            color="success"
                                            size="sm"
                                            onClick={handleExportExcel}
                                            disabled={isLoading || transactions.length === 0}
                                        >
                                            <i className="ri-file-excel-2-line me-1"></i>
                                            Xuất Excel
                                        </Button>
                                    </div>
                                </div>

                                {/* Transaction Table */}
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle payment-table">
                                        <thead className="table-light">
                                            <tr>
                                                <th style={{ width: '50px' }}>STT</th>
                                                <th>Email</th>
                                                <th>Tên nhân viên</th>
                                                <th>Tổng tiền</th>
                                                <th>Trạng thái</th>
                                                <th style={{ width: '180px' }}>Thao tác</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {isLoading ? (
                                                <tr>
                                                    <td colSpan="8" className="text-center py-5">
                                                        <div className="spinner-border text-primary" role="status">
                                                            <span className="visually-hidden">Loading...</span>
                                                        </div>
                                                        <p className="text-muted mt-2">Đang tải dữ liệu...</p>
                                                    </td>
                                                </tr>
                                            ) : filteredTransactions.length === 0 ? (
                                                <tr>
                                                    <td colSpan="8" className="text-center py-5">
                                                        <i className="ri-inbox-line" style={{ fontSize: '3rem', color: '#ccc' }}></i>
                                                        <p className="text-muted mt-2">Không có giao dịch phù hợp</p>
                                                    </td>
                                                </tr>
                                            ) : (
                                                filteredTransactions.map((txn, index) => {
                                                    const globalIndex = (pagination.page - 1) * pagination.limit + index + 1;
                                                    return (
                                                        <tr key={txn.id}>
                                                            <td>{globalIndex}</td>
                                                            <td className="text-break">{txn.email || '--'}</td>
                                                            <td className="text-break">
                                                                <div className="fw-semibold">{txn.fullName || '--'}</div>
                                                                <small className="text-muted">{txn.employeeCode || '--'}</small>
                                                            </td>

                                                            <td className="fw-bold text-primary">
                                                                {formatCurrency(txn.amount)}
                                                            </td>
                                                            <td>{getStatusBadge(txn.status)}</td>
                                                            <td>
                                                                {txn.status === 'PENDING' ? (
                                                                    <div className="btn-group" role="group">
                                                                        <Button
                                                                            color="success"
                                                                            size="sm"
                                                                            onClick={() => handleOpenModal(txn, 'SUCCESS')}
                                                                            title="Duyệt giao dịch"
                                                                        >
                                                                            <i className="ri-checkbox-circle-line me-1"></i>
                                                                            Duyệt
                                                                        </Button>
                                                                        <Button
                                                                            color="danger"
                                                                            size="sm"
                                                                            onClick={() => handleOpenModal(txn, 'FAILED')}
                                                                            title="Từ chối giao dịch"
                                                                        >
                                                                            <i className="ri-close-circle-line me-1"></i>
                                                                            Từ chối
                                                                        </Button>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted small">Đã xử lý</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                {!isLoading && filteredTransactions.length > 0 && (
                                    <Pagination
                                        currentPage={pagination.page}
                                        totalItems={pagination.total}
                                        pageSize={pagination.limit}
                                        onPageChange={handlePageChange}
                                    />
                                )}
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>

            {/* Approve/Reject Modal */}
            <ApproveRejectModal
                isOpen={modalState.isOpen}
                transaction={modalState.transaction}
                actionType={modalState.actionType}
                onConfirm={handleConfirmAction}
                onCancel={handleCloseModal}
                isLoading={modalState.isLoading}
            />
        </div>
    );
};

export default PaymentManagement;
