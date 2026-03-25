// ReportsTabs.jsx
// Tab switcher: Báo cáo tổng quan | Thống kê sự cố
import React from 'react';
import { Nav, NavItem, NavLink } from 'reactstrap';
import PropTypes from 'prop-types';

const TABS = [
    { key: 'history', label: 'Lịch sử đặt', icon: 'ri-history-line' },
    { key: 'usage', label: 'Mục đích & Tần suất', icon: 'ri-pie-chart-2-line' },
    { key: 'utilization', label: 'Hiệu suất khai thác', icon: 'ri-bar-chart-2-line' },
    { key: 'incidents', label: 'Thống kê sự cố', icon: 'ri-alert-line' },
];

const ReportsTabs = ({ activeTab, onTabChange }) => (
    <Nav className="reports-tabs" tabs>
        {TABS.map((tab) => (
            <NavItem key={tab.key}>
                <NavLink
                    className={activeTab === tab.key ? 'active' : ''}
                    onClick={() => onTabChange(tab.key)}
                    style={{ cursor: 'pointer' }}
                >
                    <i className={`${tab.icon} me-2`} />
                    {tab.label}
                </NavLink>
            </NavItem>
        ))}
    </Nav>
);

ReportsTabs.propTypes = {
    activeTab: PropTypes.string.isRequired,
    onTabChange: PropTypes.func.isRequired,
};

export default ReportsTabs;
