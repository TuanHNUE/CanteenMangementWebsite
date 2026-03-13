import React, { useState, useEffect } from 'react';
import {
    Table, Card, CardBody, Row, Col, Input,
    Button, Badge, UncontrolledTooltip,
    Spinner, Alert
} from 'reactstrap';
import driverService from '../../services/driverService';
import { useToast } from '../Common/ToastNotification';
import SearchBar from '../Common/SearchBar';
import './DriverPerformance.scss';

const DriverPerformance = ({ searchTerm, onSearch, onViewModeChange }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [performanceData, setPerformanceData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [hideWarningBanner, setHideWarningBanner] = useState(() => localStorage.getItem('hideDriverRatingWarning') === 'true');

    // Filters
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [ratingFilter, setRatingFilter] = useState('ALL');


    useEffect(() => {
        fetchPerformance();
    }, []);

    useEffect(() => {
        fetchPerformance();
    }, [fromDate, toDate]);

    useEffect(() => {
        applyFilters();
    }, [performanceData, searchTerm, ratingFilter]);


    const fetchPerformance = async () => {
        setLoading(true);
        try {
            const params = {
                from: fromDate || undefined,
                to: toDate || undefined
            };
            const response = await driverService.getPerformanceReport(params);
            if (response.success) {
                setPerformanceData(response.data.allDrivers || []);
            }
        } catch (error) {
            console.error("Error fetching performance:", error);
            toast.error("Không thể tải báo cáo hiệu suất");
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let data = [...performanceData];


        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            data = data.filter(item =>
                item.user?.fullName?.toLowerCase().includes(search) ||
                item.user?.employeeCode?.toLowerCase().includes(search)
            );
        }

        if (ratingFilter !== 'ALL') {
            if (ratingFilter === 'LOW') {
                data = data.filter(item => Number(item.rating) <= 3);
            } else if (ratingFilter === 'HIGH') {
                data = data.filter(item => Number(item.rating) > 3);
            } else {
                const targetRating = Number(ratingFilter);
                data = data.filter(item => Math.round(Number(item.rating)) === targetRating);
            }
        }

        setFilteredData(data);
    };

    const handleFilter = () => {
        fetchPerformance();
    };

    const renderStatus = (status) => {
        switch (status) {
            case 'AVAILABLE':
                return <Badge color="success">Sẵn sàng</Badge>;
            case 'ON_TRIP':
                return <Badge color="warning">Đang bận</Badge>;
            case 'OFF_DUTY':
                return <Badge color="secondary">Đang nghỉ</Badge>;
            default:
                return <Badge color="light">{status}</Badge>;
        }
    };

    const renderStars = (rating, driverId) => {
        const stars = [];
        const score = Number(rating) || 0;
        for (let i = 1; i <= 5; i++) {
            if (i <= score) {
                stars.push(<i key={i} className="ri-star-fill text-warning me-1"></i>);
            } else if (i - 0.5 <= score) {
                stars.push(<i key={i} className="ri-star-half-line text-warning me-1"></i>);
            } else {
                stars.push(<i key={i} className="ri-star-line text-muted me-1"></i>);
            }
        }
        return (
            <div className="d-flex align-items-center">
                {stars} <span className="ms-1 text-muted">({score.toFixed(1)})</span>
                {score <= 3 && driverId && (
                    <>
                        <i id={`rating-warn-${driverId}`} className="ri-alert-fill text-danger ms-2 fs-5" style={{ cursor: 'help' }}></i>
                        <UncontrolledTooltip target={`rating-warn-${driverId}`}>
                            Cảnh báo: Đánh giá trung bình từ 3 sao trở xuống!
                        </UncontrolledTooltip>
                    </>
                )}
            </div>
        );
    };

    const hasLowRating = filteredData.some(d => Number(d.rating) <= 3);

    return (
        <div className="driver-performance-container">
            {hasLowRating && !hideWarningBanner && (
                <Alert color="danger" className="d-flex align-items-center mb-4 shadow-sm border-0 fade show" style={{ borderRadius: '12px' }}>
                    <i className="ri-error-warning-fill fs-3 me-3"></i>
                    <div className="flex-grow-1">
                        <strong className="d-block mb-1 fs-15">Cảnh báo hiệu suất!</strong>
                        <span>Hệ thống ghi nhận có tài xế đạt đánh giá trung bình từ <strong>3 sao trở xuống</strong>. Vui lòng kiểm tra lại phía dưới bảng.</span>
                    </div>
                    <Button color="danger" outline size="sm" onClick={() => { setHideWarningBanner(true); localStorage.setItem('hideDriverRatingWarning', 'true'); }} className="fw-medium ms-3 border-2" style={{ borderRadius: '8px' }}>
                        Xác nhận đã đọc
                    </Button>
                </Alert>
            )}

            <Card className="mb-4 shadow-sm border-0">
                <CardBody className="p-3">
                    <Row className="g-3 align-items-end">
                        <Col md={3}>
                            <div className="d-flex align-items-center gap-2">
                                <Button color="light" onClick={() => onViewModeChange("LIST")} title="Quay lại" style={{ padding: '0.375rem 0.75rem' }}>
                                    <i className="ri-arrow-left-line"></i>
                                </Button>
                                <div className="flex-grow-1">
                                    <SearchBar
                                        value={searchTerm || ''}
                                        onChange={onSearch}
                                        placeholder="Tìm tên tài xế..."
                                    />
                                </div>
                            </div>
                        </Col>
                        <Col md={2}>
                            <label className="form-label fw-medium small text-muted">Từ ngày</label>
                            <Input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="form-control"
                            />
                        </Col>
                        <Col md={2}>
                            <label className="form-label fw-medium small text-muted">Đến ngày</label>
                            <Input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="form-control"
                            />
                        </Col>
                        <Col md={4}>
                            <label className="form-label fw-medium small text-muted">Đánh giá trung bình</label>
                            <Input
                                type="select"
                                value={ratingFilter}
                                onChange={(e) => setRatingFilter(e.target.value)}
                                className="form-select"
                            >
                                <option value="ALL">Tất cả đánh giá</option>
                                <option value="5">5 sao</option>
                                <option value="4">4 sao</option>
                                <option value="3">3 sao</option>
                                <option value="2">2 sao</option>
                                <option value="1">1 sao</option>
                                <option value="LOW">Từ 3 sao trở xuống</option>
                            </Input>
                        </Col>
                        <Col md={1} className="text-center d-flex align-items-center justify-content-center">
                            <button className="reload-btn ms-2 mb-1" title="Làm mới bộ lọc" onClick={() => { setFromDate(''); setToDate(''); setRatingFilter('ALL'); onSearch(''); }}>
                                <i className="ri-refresh-line"></i>
                            </button>
                        </Col>
                    </Row>
                </CardBody>
            </Card>

            <Card className="shadow-sm border-0">
                <CardBody className="p-0">
                    <div className="table-responsive">
                        <Table hover className="align-middle mb-0 table-nowrap custom-table">
                            <thead className="table-light">
                                <tr>
                                    <th className="ps-4">STT</th>
                                    <th>Thông tin tài xế</th>
                                    <th>Phòng ban</th>
                                    <th>Số chuyến đi</th>
                                    <th>Đánh giá trung bình</th>
                                    <th>Lượt đánh giá</th>
                                    <th>Trạng thái</th>
                                    <th className="text-center">Hiệu suất</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-5">
                                            <Spinner color="primary" size="sm" className="me-2" />
                                            Đang tải dữ liệu...
                                        </td>
                                    </tr>
                                ) : (
                                    <>
                                        {filteredData.length > 0 ? (
                                            filteredData.map((item, index) => (
                                                <tr key={item.id}>
                                                    <td className="ps-4">{index + 1}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center">
                                                            <div className="avatar-xs me-3">
                                                                <div className="avatar-title rounded-circle bg-soft-primary text-primary fw-bold">
                                                                    {item.user?.fullName?.charAt(0) || 'D'}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <h6 className="mb-0 fs-14">{item.user?.fullName || 'N/A'}</h6>
                                                                <p className="text-muted mb-0 fs-12">{item.user?.employeeCode || 'No Code'}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className="text-muted fs-13">
                                                            {item.user?.department?.name || '---'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <Badge color="soft-info" className="text-info fs-12 px-2">
                                                            {item._count?.bookings || 0} chuyến
                                                        </Badge>
                                                    </td>
                                                    <td>{renderStars(item.rating, item.id)}</td>
                                                    <td>{item._count?.ratings || 0} lượt</td>
                                                    <td>{renderStatus(item.status)}</td>
                                                    <td className="text-center">
                                                        <div style={{ minWidth: '100px' }}>
                                                            <div className="progress progress-sm">
                                                                <div
                                                                    className={`progress-bar ${Number(item.rating) >= 4 ? 'bg-success' : Number(item.rating) >= 3 ? 'bg-warning' : 'bg-danger'}`}
                                                                    role="progressbar"
                                                                    style={{ width: `${(Number(item.rating) / 5) * 100}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className="fs-11 text-muted">{(Number(item.rating) / 5 * 100).toFixed(0)}% đánh giá tốt</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="text-center py-4 text-muted">
                                                    Không có dữ liệu hiệu suất
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                )}
                            </tbody>
                        </Table>
                    </div>
                </CardBody>
            </Card>
        </div>
    );
};

export default DriverPerformance;
