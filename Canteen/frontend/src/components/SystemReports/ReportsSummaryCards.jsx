// ReportsSummaryCards.jsx
// KPI summary row — reuses src/components/Common/StatCard
import React from 'react';
import { Row, Col } from 'reactstrap';
import StatCard from '../Common/StatCard';
import PropTypes from 'prop-types';
import { formatHours } from '../../services/reportService';

const ReportsSummaryCards = ({ kpi = {}, incidentStats = {} }) => {
    const cards = [
        {
            label: 'Tổng lượt đặt phòng',
            value: kpi.totalBookings ?? 0,
            icon: 'ri-calendar-check-line',
            variant: 'primary',
        },
        {
            label: 'Tổng giờ sử dụng',
            value: formatHours(kpi.totalHours ?? 0),
            icon: 'ri-time-line',
            variant: 'success',
        },
        {
            label: 'Tỷ lệ hủy',
            value: `${kpi.cancellationRate ?? 0}%`,
            icon: 'ri-close-circle-line',
            variant: 'warning',
        },
        {
            label: 'Phòng hoạt động',
            value: kpi.activeRooms ?? 0,
            icon: 'ri-door-open-line',
            variant: 'info',
        },
        {
            label: 'Sự cố chưa xử lý',
            value: (incidentStats.open ?? 0) + (incidentStats.investigating ?? 0),
            icon: 'ri-alert-line',
            variant: 'danger',
        },
    ];

    return (
        <Row className="g-3 mb-4">
            {cards.map((card) => (
                <Col key={card.label} xs={12} sm={6} md={4} lg={4} xl={2} style={{ flex: '1 1 180px' }}>
                    <StatCard
                        label={card.label}
                        value={card.value}
                        icon={card.icon}
                        variant={card.variant}
                    />
                </Col>
            ))}
        </Row>
    );
};

ReportsSummaryCards.propTypes = {
    kpi: PropTypes.object,
    incidentStats: PropTypes.object,
};

export default ReportsSummaryCards;
