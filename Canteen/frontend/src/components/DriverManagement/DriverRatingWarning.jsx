import React from 'react';
import './DriverManagement.scss';

const DriverRatingWarning = ({ drivers, onDriverClick }) => {
    const unratedDrivers = drivers.filter(d => d.unratedCount > 0);

    if (unratedDrivers.length === 0) return null;

    const getInitial = (name) => {
        if (!name) return "";
        const parts = name.split(" ");
        return parts[parts.length - 1].charAt(0).toUpperCase();
    };

    return (
        <div className="driver-expiry-widget rating-warning-widget mb-4" style={{ padding: '16px 20px', background: 'linear-gradient(135deg, #fffbeb 0%, #fff 100%)', borderColor: '#fde68a', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.05)' }}>
            <div className="widget-header" style={{ marginBottom: '14px', paddingBottom: '10px', borderBottomColor: '#fef08a' }}>
                <div className="widget-title">
                    <i className="ri-star-smile-line text-warning" style={{ fontSize: '20px', animation: 'none' }}></i>
                    <h3 className="text-warning-emphasis" style={{ fontSize: '15px' }}>Tài xế có chuyến đi chưa đánh giá</h3>
                </div>
                <span className="badge-count bg-warning text-dark" style={{ padding: '2px 8px', fontSize: '11px' }}>{unratedDrivers.length} tài xế</span>
            </div>

            <div className="widget-list" style={{ gap: '10px', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                {unratedDrivers.map(driver => (
                    <div
                        key={driver.id}
                        className="widget-item warning"
                        onClick={() => onDriverClick(driver)}
                        style={{ borderLeftColor: '#f59e0b', padding: '8px 12px' }}
                    >
                        <div className="driver-info-mini">
                            <div className="avatar-mini bg-warning-subtle text-warning-emphasis" style={{ width: '32px', height: '32px', fontSize: '13px' }}>{getInitial(driver.name)}</div>
                            <div className="text-info">
                                <div className="name" style={{ fontSize: '13px' }}>{driver.name}</div>
                                <div className="license" style={{ fontSize: '11px' }}>GPLX: {driver.licenseNo}</div>
                            </div>
                        </div>
                        <div className="expiry-status" style={{ textAlign: 'right' }}>
                            <span className="status-label" style={{ color: '#d97706', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase' }}>
                                {driver.unratedCount} chuyến cần xem
                            </span>
                            <div className="mt-1">
                                <button className="btn btn-sm btn-warning text-dark" style={{ fontSize: '10px', padding: '1px 6px' }}>
                                    Đánh giá
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DriverRatingWarning;
