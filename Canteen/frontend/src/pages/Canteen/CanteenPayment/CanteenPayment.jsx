import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Nav, NavItem, NavLink, TabContent, TabPane } from 'reactstrap';
import { useToast } from '../../../components/Common/ToastNotification';

// Services
import paymentService from '../../../services/paymentService';

// Components
import PaymentSummary from '../../../components/CanteenPayment/PaymentSummary';
import TransactionHistoryTab from '../../../components/CanteenPayment/TransactionHistoryTab';
import DepositQRModal from '../../../components/CanteenPayment/DepositQRModal';
import MealPaymentTab from '../../../components/CanteenPayment/MealPaymentTab';

// Utils
import { formatCurrency } from '../../../utils/format';

const CanteenPayment = () => {
    const { toast } = useToast();

    // Tab state
    const [activeTab, setActiveTab] = useState('history');

    // Wallet data state
    const [walletData, setWalletData] = useState(null);
    const [walletLoading, setWalletLoading] = useState(true);

    // Deposit state
    const [depositLoading, setDepositLoading] = useState(false);
    const [depositQRData, setDepositQRData] = useState(null);
    const [showQRModal, setShowQRModal] = useState(false);

    // Refresh key for transaction history - increment to trigger refetch
    const [refreshKey, setRefreshKey] = useState(0);


    // Fetch wallet data
    const fetchWallet = async () => {
        setWalletLoading(true);
        try {
            const response = await paymentService.getWallet();
            if (response && response.success) {
                setWalletData(response.data);
            }
        } catch (error) {
            console.error('Error fetching wallet:', error);
            toast.error('Không thể tải thông tin ví');
        } finally {
            setWalletLoading(false);
        }
    };

    useEffect(() => {
        fetchWallet();
    }, []);

    // Tab toggle
    const toggleTab = (tab) => {
        if (activeTab !== tab) {
            setActiveTab(tab);
        }
    };

    // Handle deposit request
    const handleDepositRequest = async (amount) => {
        setDepositLoading(true);
        try {
            const response = await paymentService.createDepositRequest(amount);
            if (response && response.success) {
                setDepositQRData(response.data);
                setShowQRModal(true);
                toast.success('Tạo yêu cầu nạp tiền thành công!');

                // Immediately refresh wallet data and transaction history
                fetchWallet();
                // Increment refresh key to trigger TransactionHistoryTab refetch
                setRefreshKey(prev => prev + 1);
            }
        } catch (error) {
            console.error('Error creating deposit:', error);
            toast.error(error.message || 'Không thể tạo yêu cầu nạp tiền');
        } finally {
            setDepositLoading(false);
        }
    };

    // Handle view all transactions (switch to history tab)
    const handleViewAllTransactions = () => {
        setActiveTab('history');
    };

    // Handle fetch transactions for history tab
    const handleFetchTransactions = async (params) => {
        try {
            const response = await paymentService.getMyTransactions(params);
            return response;
        } catch (error) {
            console.error('Error fetching transactions:', error);
            throw error;
        }
    };

    // Copy to clipboard
    const copyToClipboard = async (text, label) => {
        try {
            await navigator.clipboard.writeText(text);
            toast.success(`Đã sao chép ${label}!`);
        } catch (err) {
            console.error('Failed to copy:', err);
            toast.error(`Không thể sao chép ${label}`);
        }
    };

    // Toggle QR Modal
    const toggleQRModal = () => {
        setShowQRModal(!showQRModal);
    };

    return (
        <div className="page-content">
            <Container fluid>
                {/* Page Header */}
                <Row className="mb-4 align-items-center">
                    <Col>
                        <h4 className="card-title text-uppercase font-size-18 text-primary mb-1">
                            Thanh toán
                        </h4>
                        <p className="text-muted mb-0 font-size-13">
                            Quản lý giao dịch và thanh toán suất ăn
                        </p>
                    </Col>
                </Row>

                {/* Payment Summary Cards */}
                {!walletLoading && walletData && (
                    <PaymentSummary
                        summary={walletData}
                        formatMoney={formatCurrency}
                    />
                )}

                {/* Navigation Tabs */}
                <Nav tabs className="nav-tabs-custom mb-3">
                    <NavItem>
                        <NavLink
                            className={activeTab === 'history' ? 'active' : ''}
                            onClick={() => toggleTab('history')}
                            style={{ cursor: 'pointer' }}
                        >
                            <i className="ri-history-line me-2"></i>
                            Lịch sử giao dịch
                        </NavLink>
                    </NavItem>
                    <NavItem>
                        <NavLink
                            className={activeTab === 'meals' ? 'active' : ''}
                            onClick={() => toggleTab('meals')}
                            style={{ cursor: 'pointer' }}
                        >
                            <i className="ri-restaurant-line me-2"></i>
                            Thanh toán suất ăn
                        </NavLink>
                    </NavItem>
                </Nav>

                {/* Tab Content */}
                <TabContent activeTab={activeTab}>

                    <TabPane tabId="history">
                        <TransactionHistoryTab
                            onFetchTransactions={handleFetchTransactions}
                            refreshKey={refreshKey}
                        />
                    </TabPane>
                    <TabPane tabId="meals">
                        <MealPaymentTab
                            walletData={walletData}
                            onRefreshWallet={fetchWallet}
                        />
                    </TabPane>
                </TabContent>

                {/* Deposit QR Modal */}
                <DepositQRModal
                    isOpen={showQRModal}
                    toggle={toggleQRModal}
                    depositData={depositQRData}
                    onCopyContent={copyToClipboard}
                />
            </Container>
        </div>
    );
};

export default CanteenPayment;

