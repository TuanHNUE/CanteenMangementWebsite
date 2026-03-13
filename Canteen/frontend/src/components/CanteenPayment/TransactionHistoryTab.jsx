import React, { useState, useEffect, useCallback } from 'react';
import { Row, Col, Card, CardBody, CardHeader, Table, FormGroup, Label, Input, Badge } from 'reactstrap';
import PropTypes from 'prop-types';
import { formatCurrency, formatTransactionType, formatTransactionStatus } from '../../utils/format';
import Pagination from '../Common/Pagination';

const TransactionHistoryTab = ({ onFetchTransactions, refreshKey }) => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filters
    const [filterType, setFilterType] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageLimit, setPageLimit] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchTransactions = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await onFetchTransactions({
                page: currentPage,
                limit: pageLimit,
                type: filterType
            });

            if (result && result.success) {
                setTransactions(result.data || []);
                const pagination = result.pagination || {};
                setTotalItems(pagination.total || 0);
                setTotalPages(pagination.totalPages || 0);
            }
        } catch (err) {
            console.error('Error fetching transactions:', err);
            setError('Không thể tải danh sách giao dịch');
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageLimit, filterType, onFetchTransactions]);

    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions, refreshKey]); // Add refreshKey to trigger refetch

    const handleTypeChange = (e) => {
        setFilterType(e.target.value);
        setCurrentPage(1); // Reset to first page
    };

    const handleLimitChange = (e) => {
        setPageLimit(parseInt(e.target.value));
        setCurrentPage(1); // Reset to first page
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handleRetry = () => {
        fetchTransactions();
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <>
            {/* Filter Bar */}
            <Card className="mb-3">
                <CardBody>
                    <Row className="g-3">
                        <Col md={4} sm={6}>
                            <FormGroup className="mb-0">
                                <Label for="filterType" className="font-size-13 fw-semibold">
                                    Loại giao dịch
                                </Label>
                                <Input
                                    type="select"
                                    id="filterType"
                                    value={filterType}
                                    onChange={handleTypeChange}
                                >
                                    <option value="">Tất cả</option>
                                    <option value="DEPOSIT">Nạp tiền</option>
                                    <option value="ORDER">Thanh toán</option>
                                    <option value="REFUND">Hoàn tiền</option>
                                    <option value="ADJUST">Điều chỉnh</option>
                                </Input>
                            </FormGroup>
                        </Col>
                        <Col md={3} sm={6}>
                            <FormGroup className="mb-0">
                                <Label for="pageLimit" className="font-size-13 fw-semibold">
                                    Hiển thị
                                </Label>
                                <Input
                                    type="select"
                                    id="pageLimit"
                                    value={pageLimit}
                                    onChange={handleLimitChange}
                                >
                                    <option value="10">10 mục</option>
                                    <option value="20">20 mục</option>
                                    <option value="50">50 mục</option>
                                </Input>
                            </FormGroup>
                        </Col>
                    </Row>
                </CardBody>
            </Card>

            {/* Transaction Table */}
            <Card>
                <CardHeader>
                    <h5 className="mb-0 font-size-15">
                        <i className="ri-file-list-3-line me-2 text-primary"></i>
                        Danh sách giao dịch
                    </h5>
                </CardHeader>
                <CardBody className="p-0">
                    {error ? (
                        <div className="text-center py-4">
                            <i className="ri-error-warning-line font-size-24 text-danger d-block mb-2"></i>
                            <p className="text-danger mb-3">{error}</p>
                            <button className="btn btn-sm btn-primary" onClick={handleRetry}>
                                <i className="ri-refresh-line me-1"></i>
                                Thử lại
                            </button>
                        </div>
                    ) : loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary"></div>
                            <p className="mt-2 text-muted">Đang tải giao dịch...</p>
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="text-center py-4 text-muted">
                            <i className="ri-file-list-line font-size-24 d-block mb-2"></i>
                            Không có giao dịch phù hợp bộ lọc
                        </div>
                    ) : (
                        <>
                            <div className="table-responsive">
                                <Table className="table table-hover table-striped mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Mã GD</th>
                                            <th>Thời gian</th>
                                            <th>Loại</th>
                                            <th className="text-end">Số tiền</th>
                                            <th className="text-center">Trạng thái</th>
                                            <th>Mô tả</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactions.map((txn) => {
                                            const statusInfo = formatTransactionStatus(txn.status);
                                            return (
                                                <tr key={txn.id}>
                                                    <td className="font-size-13">
                                                        <code className="text-primary">{txn.id}</code>
                                                    </td>
                                                    <td className="font-size-13">
                                                        {formatDate(txn.createdAt)}
                                                    </td>
                                                    <td>
                                                        <span className="font-size-13">
                                                            {formatTransactionType(txn.transaction_type)}
                                                        </span>
                                                    </td>
                                                    <td className="text-end">
                                                        <span
                                                            className={`fw-semibold ${txn.amount >= 0 ? 'text-success' : 'text-danger'}`}
                                                        >
                                                            {txn.amount >= 0 ? '+' : ''}{formatCurrency(txn.amount)}
                                                        </span>
                                                    </td>
                                                    <td className="text-center">
                                                        <Badge color={statusInfo.variant} className="font-size-11">
                                                            {statusInfo.label}
                                                        </Badge>
                                                    </td>
                                                    <td className="font-size-13 text-muted">
                                                        {txn.description}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            <div className="p-3">
                                <Pagination
                                    currentPage={currentPage}
                                    totalItems={totalItems}
                                    pageSize={pageLimit}
                                    onPageChange={handlePageChange}
                                />
                            </div>
                        </>
                    )}
                </CardBody>
            </Card>
        </>
    );
};

TransactionHistoryTab.propTypes = {
    onFetchTransactions: PropTypes.func.isRequired,
    refreshKey: PropTypes.number,
};


export default TransactionHistoryTab;
