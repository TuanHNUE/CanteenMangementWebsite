import React, { useState, useEffect } from 'react';
import { Row, Col, Progress } from 'reactstrap';
import dispatchService from '../../services/dispatchService';
import './KPIDashboard.scss';

const KPIDashboard = () => {
    const [kpiData, setKpiData] = useState({
        vehicleUtilizationRate: 0,
        vehicleStats: [],
        tripsPerDay: 0,
        averageRating: 0,
        totalBookings: 0,
        completedBookings: 0
    });

    useEffect(() => {
        loadKPIData();
    }, []);

    const loadKPIData = async () => {
        try {
            const data = await dispatchService.getKPIData();
            setKpiData(data);
        } catch (error) {
            console.error('Error loading KPI data:', error);
        }
    };

    const getUtilizationColor = (rate) => {
        if (rate >= 80) return 'danger';
        if (rate >= 60) return 'warning';
        if (rate >= 40) return 'success';
        return 'info';
    };

    const getRatingStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 0; i < fullStars; i++) {
            stars.push(<i key={`full-${i}`} className="ri-star-fill"></i>);
        }
        if (hasHalfStar) {
            stars.push(<i key="half" className="ri-star-half-fill"></i>);
        }
        const emptyStars = 5 - stars.length;
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<i key={`empty-${i}`} className="ri-star-line"></i>);
        }
        return stars;
    };

    return (
        <div className="kpi-dashboard">
            <h3 className="section-title mb-4">
                KPI Dashboard
            </h3>

            <Row>
                <Col lg={12} className="mb-4">
                    <div className="kpi-card">
                        <div className="kpi-header">
                            <div className="kpi-icon trips">
                                <i className="ri-checkbox-circle-line"></i>
                            </div>
                            <div className="kpi-title">
                                <h5>Tỷ lệ hoàn thành</h5>
                                <p>Chuyến đã hoàn thành / Tổng số chuyến</p>
                            </div>
                        </div>
                        <div className="kpi-content">
                            <div className="kpi-value-large">
                                {kpiData.totalBookings > 0
                                    ? ((kpiData.completedBookings / kpiData.totalBookings) * 100).toFixed(1)
                                    : 0}%
                            </div>
                            <div className="metric-bars">
                                <div className="metric-bar">
                                    <span className="metric-label">Tổng chuyến</span>
                                    <span className="metric-value">{kpiData.totalBookings}</span>
                                </div>
                                <div className="metric-bar">
                                    <span className="metric-label">Hoàn thành</span>
                                    <span className="metric-value text-success">{kpiData.completedBookings}</span>
                                </div>
                                <div className="metric-bar">
                                    <span className="metric-label">Tỷ lệ hoàn thành</span>
                                    <span className="metric-value text-primary">
                                        {kpiData.totalBookings > 0 ? ((kpiData.completedBookings / kpiData.totalBookings) * 100).toFixed(1) : 0}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </Col>

                <Col lg={6} className="mb-4">
                    <div className="kpi-card">
                        <div className="kpi-header">
                            <div className="kpi-icon utilization">
                                <i className="ri-car-line"></i>
                            </div>
                            <div className="kpi-title">
                                <h5>Đánh giá sử dụng xe</h5>
                                <p>Số chuyến đã hoàn thành theo từng xe</p>
                            </div>
                        </div>
                        <div className="kpi-content">
                            {kpiData.vehicleStats && kpiData.vehicleStats.length > 0 ? (
                                <div className="vehicle-stats-list">
                                    {kpiData.vehicleStats.map((v) => (
                                        <div key={v.vehicleId} className="vehicle-stat-row">
                                            <div className="vehicle-stat-info">
                                                <i className="ri-car-line vehicle-stat-icon"></i>
                                                <span className="vehicle-stat-plate">{v.plateNumber}</span>
                                                {v.name && <span className="vehicle-stat-brand text-muted">({v.name})</span>}
                                            </div>
                                            <span className={`vehicle-stat-count ${v.completedTrips > 0 ? 'text-success' : 'text-muted'}`}>
                                                {v.completedTrips} chuyến
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted text-center mt-3">Chưa có dữ liệu xe</p>
                            )}
                        </div>
                    </div>
                </Col>

                <Col lg={6} className="mb-4">
                    <div className="kpi-card">
                        <div className="kpi-header">
                            <div className="kpi-icon rating">
                                <i className="ri-star-line"></i>
                            </div>
                            <div className="kpi-title">
                                <h5>Đánh giá trung bình</h5>
                                <p>Điểm đánh giá của tài xế</p>
                            </div>
                        </div>
                        <div className="kpi-content">
                            {kpiData.driverStats && kpiData.driverStats.length > 0 ? (
                                <div className="vehicle-stats-list">
                                    {kpiData.driverStats.map((d) => (
                                        <div key={d.id} className="vehicle-stat-row">
                                            <div className="vehicle-stat-info">
                                                <i className="ri-user-star-line vehicle-stat-icon text-warning"></i>
                                                <span className="vehicle-stat-plate">{d.fullName}</span>
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <span className={`vehicle-stat-count ${d.rating >= 4.5 ? 'text-success' : d.rating >= 4 ? 'text-primary' : 'text-warning'}`}>
                                                    {d.rating.toFixed(1)}
                                                </span>
                                                <div className="rating-stars" style={{ fontSize: '1rem', marginBottom: 0 }}>
                                                    {getRatingStars(parseFloat(d.rating))}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted text-center mt-3">Chưa có đánh giá tài xế</p>
                            )}
                        </div>
                    </div>
                </Col>
            </Row>
        </div>
    );
};

export default KPIDashboard;
