import React from 'react';
import './DriverManagement.scss';

const DriverExpiryWarning = ({ drivers, onDriverClick }) => {
    const now = new Date();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;

    const urgentDrivers = drivers
        .filter(d => {
            if (!d.licenseTo) return false;
            const expiry = new Date(d.licenseTo);
            return (expiry - now) < thirtyDays;
        })
        .sort((a, b) => new Date(a.licenseTo) - new Date(b.licenseTo));

    if (urgentDrivers.length === 0) return null;

    const getDaysRemaining = (expiryDate) => {
        const diff = new Date(expiryDate) - now;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    };

    const getInitial = (name) => {
        if (!name) return "";
        const parts = name.split(" ");
        return parts[parts.length - 1].charAt(0).toUpperCase();
    };

    return (
        <div className="driver-expiry-widget mb-4" style={{ padding: '16px 20px' }}>
            <div className="widget-header" style={{ marginBottom: '14px', paddingBottom: '10px' }}>
                <div className="widget-title">
                    <i className="ri-alarm-warning-line" style={{ fontSize: '20px' }}></i>
                    <h3 style={{ fontSize: '15px' }}>Lái xe sắp hết hạn GPLX</h3>
                </div>
                <span className="badge-count" style={{ padding: '2px 8px', fontSize: '11px' }}>{urgentDrivers.length} tài xế</span>
            </div>

            <div className="widget-list" style={{ gap: '10px', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                {urgentDrivers.map(driver => {
                    const days = getDaysRemaining(driver.licenseTo);
                    const isExpired = days <= 0;

                    return (
                        <div
                            key={driver.id}
                            className={`widget-item ${isExpired ? 'expired' : 'warning'}`}
                            onClick={() => onDriverClick(driver)}
                            style={{ padding: '8px 12px' }}
                        >
                            <div className="driver-info-mini">
                                <div className="avatar-mini" style={{ width: '32px', height: '32px', fontSize: '13px' }}>{getInitial(driver.name)}</div>
                                <div className="text-info">
                                    <div className="name" style={{ fontSize: '13px' }}>{driver.name}</div>
                                    <div className="license" style={{ fontSize: '11px' }}>GPLX: {driver.licenseNo}</div>
                                </div>
                            </div>
                            <div className="expiry-status" style={{ textAlign: 'right' }}>
                                {isExpired ? (
                                    <span className="status-label expired" style={{ fontSize: '10px' }}>Hết hạn {Math.abs(days)} ngày</span>
                                ) : (
                                    <span className="status-label warning" style={{ fontSize: '10px' }}>Còn {days} ngày</span>
                                )}
                                <div className="expiry-date" style={{ fontSize: '11px', marginTop: '4px' }}>{new Date(driver.licenseTo).toLocaleDateString('vi-VN')}</div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DriverExpiryWarning;
