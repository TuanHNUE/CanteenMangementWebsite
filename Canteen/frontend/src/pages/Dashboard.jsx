import React from "react";
import Layout from "../layouts/Layout";

const Dashboard = () => {
    return (
        <div className="dashboard-page">
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>Chào mừng đến với Smart Office - Hệ thống quản lý thông minh</p>
            </div>

            <div className="dashboard-grid">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: "#dbeafe" }}>
                        <i className="ri-restaurant-line" style={{ color: "#3b82f6" }}></i>
                    </div>
                    <div className="stat-content">
                        <h3>Suất ăn hôm nay</h3>
                        <p className="stat-value">245</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: "#dcfce7" }}>
                        <i className="ri-building-line" style={{ color: "#22c55e" }}></i>
                    </div>
                    <div className="stat-content">
                        <h3>Phòng họp đã đặt</h3>
                        <p className="stat-value">12</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: "#fef3c7" }}>
                        <i className="ri-car-line" style={{ color: "#f59e0b" }}></i>
                    </div>
                    <div className="stat-content">
                        <h3>Xe đang sử dụng</h3>
                        <p className="stat-value">5</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: "#fce7f3" }}>
                        <i className="ri-user-line" style={{ color: "#ec4899" }}></i>
                    </div>
                    <div className="stat-content">
                        <h3>Người dùng</h3>
                        <p className="stat-value">1,234</p>
                    </div>
                </div>
            </div>

            <style>{`
        .dashboard-page {
          width: 100%;
        }

        .page-header {
          margin-bottom: 32px;
        }

        .page-header h1 {
          margin: 0 0 8px;
          font-size: 28px;
          font-weight: 600;
          color: #111827;
        }

        .page-header p {
          margin: 0;
          font-size: 14px;
          color: #6b7280;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 24px;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .stat-icon {
          width: 56px;
          height: 56px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .stat-icon i {
          font-size: 28px;
        }

        .stat-content {
          flex: 1;
        }

        .stat-content h3 {
          margin: 0 0 8px;
          font-size: 14px;
          font-weight: 500;
          color: #6b7280;
        }

        .stat-value {
          margin: 0;
          font-size: 32px;
          font-weight: 700;
          color: #111827;
        }

        @media (max-width: 768px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
        </div>
    );
};

export default Dashboard;
