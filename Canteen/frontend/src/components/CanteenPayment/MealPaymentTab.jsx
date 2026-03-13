import React, { useState, useEffect } from 'react';
import { Card, CardBody, Button, Input } from 'reactstrap';
import PropTypes from 'prop-types';
import { useToast } from '../Common/ToastNotification';
import Pagination from '../Common/Pagination';
import MealPaymentFilter from './MealPaymentFilter';
import MealPaymentSummary from './MealPaymentSummary';
import PayMealConfirmModal from './PayMealConfirmModal';
import paymentService from '../../services/paymentService';
import mealPaymentService from '../../services/mealPaymentService';
import { formatCurrency } from '../../utils/format';
import './MealPaymentTab.scss';

/**
 * MealPaymentTab - Main tab for meal payment
 * Allows users to view, select, and pay for meals
 */
const MealPaymentTab = ({ walletData, onRefreshWallet }) => {
    const { toast } = useToast();

    // Filter state
    const [filterMode, setFilterMode] = useState('day');
    const [filterValue, setFilterValue] = useState({
        date: new Date().toISOString().split('T')[0], // Today
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
    });

    // Data state
    const [meals, setMeals] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });
    const [debtInfo, setDebtInfo] = useState(null);

    // Selection state
    const [selectedMealIds, setSelectedMealIds] = useState([]);

    // Modal state
    const [modalState, setModalState] = useState({
        isOpen: false,
        meals: [],
        isLoading: false,
        qrData: null,
    });

    // Fetch meals
    const fetchMeals = async (page = 1) => {
        setIsLoading(true);
        try {
            const params = {
                mode: filterMode,
                page: page,
                limit: pagination.limit,
            };

            // Add filter params based on mode
            if (filterMode === 'day' && filterValue.date) {
                params.date = filterValue.date;
            } else if (filterMode === 'month' && filterValue.month && filterValue.year) {
                params.month = filterValue.month;
                params.year = filterValue.year;
            } else if (filterMode === 'year' && filterValue.year) {
                params.year = filterValue.year;
            }

            const response = await mealPaymentService.getMeals(params);

            if (response.success) {
                setMeals(response.data || []);
                setPagination(response.pagination);
                setDebtInfo(response.debtInfo || null);
                setSelectedMealIds([]); // Clear selection on new data
            } else {
                toast.error('Không thể tải danh sách suất ăn');
            }
        } catch (error) {
            console.error('Error fetching meals:', error);
            toast.error('Lỗi khi tải danh sách suất ăn');
        } finally {
            setIsLoading(false);
        }
    };

    // Initial load
    useEffect(() => {
        fetchMeals(1);
    }, []);

    // Handle filter mode change
    const handleModeChange = (newMode) => {
        setFilterMode(newMode);
        // Reset filter values based on mode
        const now = new Date();
        if (newMode === 'day') {
            setFilterValue({ ...filterValue, date: now.toISOString().split('T')[0] });
        } else if (newMode === 'month') {
            setFilterValue({ ...filterValue, month: now.getMonth() + 1, year: now.getFullYear() });
        } else if (newMode === 'year') {
            setFilterValue({ ...filterValue, year: now.getFullYear() });
        }
    };

    // Handle apply filter
    const handleApplyFilter = () => {
        fetchMeals(1);
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        fetchMeals(newPage);
    };

    // Handle select all
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedMealIds(meals.map(m => m.id));
        } else {
            setSelectedMealIds([]);
        }
    };

    // Handle individual checkbox
    const handleCheckbox = (mealId) => {
        setSelectedMealIds(prev => {
            if (prev.includes(mealId)) {
                return prev.filter(id => id !== mealId);
            } else {
                return [...prev, mealId];
            }
        });
    };

    // Open payment modal for single meal
    const handlePaySingle = (meal) => {
        setModalState({
            isOpen: true,
            meals: [meal],
            isLoading: false,
        });
    };

    // Open payment modal for multiple meals
    const handlePayMultiple = () => {
        const selected = meals.filter(m => selectedMealIds.includes(m.id));
        if (selected.length === 0) {
            toast.warning('Vui lòng chọn ít nhất 1 suất ăn');
            return;
        }

        setModalState({
            isOpen: true,
            meals: selected,
            isLoading: false,
        });
    };

    // Close modal
    const handleCloseModal = () => {
        setModalState({
            isOpen: false,
            meals: [],
            isLoading: false,
        });
    };

    // Confirm payment - Now creates payment request with QR code
    const handleConfirmPayment = async () => {
        setModalState(prev => ({ ...prev, isLoading: true }));

        try {
            const bookingIds = modalState.meals.map(m => m.id);

            // Create payment request instead of direct payment
            const response = await paymentService.createMealPaymentRequest(bookingIds);

            if (response.success) {
                // Update modal state with QR data
                setModalState(prev => ({
                    ...prev,
                    isLoading: false,
                    qrData: response.data
                }));

                toast.success('Đã tạo yêu cầu thanh toán. Vui lòng quét mã QR và chuyển khoản.');

                // Refresh meal list to update status
                fetchMeals(pagination.page);

                // Refresh wallet
                if (onRefreshWallet) {
                    onRefreshWallet();
                }
            } else {
                toast.error(response.message || 'Không thể tạo yêu cầu thanh toán');
                setModalState(prev => ({ ...prev, isLoading: false }));
            }
        } catch (error) {
            console.error('Error creating payment request:', error);
            toast.error(error.message || 'Lỗi khi tạo yêu cầu thanh toán');
            setModalState(prev => ({ ...prev, isLoading: false }));
        }
    };

    // Get selected meals
    const selectedMeals = meals.filter(m => selectedMealIds.includes(m.id));
    const totalAmount = modalState.meals.reduce((sum, m) => sum + m.totalPrice, 0);
    const isAllSelected = meals.length > 0 && selectedMealIds.length === meals.length;
    const walletLocked = walletData?.isLocked || false;
    const walletBalance = walletData?.balance || 0;

    return (
        <div className="meal-payment-tab">
            <Card>
                <CardBody>
                    {/* Filter Section */}
                    <MealPaymentFilter
                        mode={filterMode}
                        onModeChange={handleModeChange}
                        filterValue={filterValue}
                        onFilterChange={setFilterValue}
                        onApply={handleApplyFilter}
                    />

                    <hr className="my-4" />

                    {/* Content Area */}
                    <div className="meal-payment-content">
                        {/* Table Section */}
                        <div className="meal-table-section">
                            <div className="table-responsive">
                                <table className="table table-hover align-middle meal-table">
                                    <thead className="table-light">
                                        <tr>
                                            <th style={{ width: '50px' }}>
                                                <Input
                                                    type="checkbox"
                                                    checked={isAllSelected}
                                                    onChange={handleSelectAll}
                                                    disabled={isLoading || meals.length === 0}
                                                />
                                            </th>
                                            <th>Tên món ăn</th>
                                            <th className="text-center" style={{ width: '100px' }}>Số lượng</th>
                                            <th style={{ width: '150px' }}>Tổng tiền</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {isLoading ? (
                                            <tr>
                                                <td colSpan="4" className="text-center py-5">
                                                    <div className="spinner-border text-primary" role="status">
                                                        <span className="visually-hidden">Loading...</span>
                                                    </div>
                                                    <p className="text-muted mt-2">Đang tải dữ liệu...</p>
                                                </td>
                                            </tr>
                                        ) : meals.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" className="text-center py-5">
                                                    <i className="ri-restaurant-2-line" style={{ fontSize: '3rem', color: '#ccc' }}></i>
                                                    <p className="text-muted mt-2">Không có suất ăn nào</p>
                                                </td>
                                            </tr>
                                        ) : (
                                            meals.map((meal) => (
                                                <tr key={meal.id}>
                                                    <td>
                                                        <Input
                                                            type="checkbox"
                                                            checked={selectedMealIds.includes(meal.id)}
                                                            onChange={() => handleCheckbox(meal.id)}
                                                        />
                                                    </td>
                                                    <td>
                                                        <div className="fw-semibold">{meal.dishNames || meal.mealName}</div>
                                                        <small className="text-muted">
                                                            {meal.shiftName} - {new Date(meal.bookingDate || meal.date).toLocaleDateString('vi-VN')}
                                                        </small>
                                                    </td>
                                                    <td className="text-center">{meal.quantity}</td>
                                                    <td className="fw-bold text-primary">
                                                        {formatCurrency(meal.totalPrice)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {!isLoading && meals.length > 0 && (
                                <Pagination
                                    currentPage={pagination.page}
                                    totalItems={pagination.total}
                                    pageSize={pagination.limit}
                                    onPageChange={handlePageChange}
                                />
                            )}
                        </div>

                        {/* Payment Summary Panel */}
                        <div className="meal-summary-section">
                            <MealPaymentSummary
                                selectedMeals={selectedMeals}
                                walletBalance={walletBalance}
                                walletLocked={walletLocked}
                                debtInfo={debtInfo}
                                onPayment={handlePayMultiple}
                                isLoading={false}
                            />
                        </div>
                    </div>
                </CardBody>
            </Card>

            {/* Payment Confirm Modal */}
            <PayMealConfirmModal
                isOpen={modalState.isOpen}
                meals={modalState.meals}
                totalAmount={totalAmount}
                qrData={modalState.qrData}
                onConfirm={handleConfirmPayment}
                onCancel={handleCloseModal}
                isLoading={modalState.isLoading}
            />
        </div>
    );
};

MealPaymentTab.propTypes = {
    walletData: PropTypes.shape({
        balance: PropTypes.number,
        isLocked: PropTypes.bool,
    }),
    onRefreshWallet: PropTypes.func,
};

MealPaymentTab.defaultProps = {
    walletData: null,
    onRefreshWallet: null,
};

export default MealPaymentTab;
