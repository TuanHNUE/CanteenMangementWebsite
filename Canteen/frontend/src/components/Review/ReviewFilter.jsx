import React, { useState, useEffect } from "react";
import orgService from "../../services/orgService";
import "./Review.scss";

export default function ReviewFilter({
    searchTerm, onSearch,
    starFilter, onStarChange,
    dishStarFilter, onDishStarChange,
    serviceFilter, onServiceChange,
    cleanFilter, onCleanChange,
    orgFilter, onOrgChange,
    dateFilter, onDateChange,
    onReload
}) {
    const [organizations, setOrganizations] = useState([]);

    useEffect(() => {
        const fetchOrgs = async () => {
            try {
                const response = await orgService.getAll();
                if (Array.isArray(response)) {
                    setOrganizations(response);
                } else if (response && Array.isArray(response.data)) {
                    setOrganizations(response.data);
                }
            } catch (error) {
                console.error("Failed to fetch organizations:", error);
            }
        };
        fetchOrgs();
    }, []);

    return (
        <div className="filter-card">
            <div className="filter-grid">
                <div className="filter-item search-box">
                    <label>Tìm kiếm</label>
                    <div className="input-with-icon">
                        <i className="ri-search-line"></i>
                        <input
                            type="text"
                            placeholder="Tìm kiếm nhân viên, ghi chú..."
                            className="filter-input"
                            value={searchTerm}
                            onChange={(e) => onSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="filter-item">
                    <label>Thời gian</label>
                    <input
                        type="date"
                        className="filter-input"
                        value={dateFilter}
                        onChange={(e) => onDateChange(e.target.value)}
                    />
                </div>

                <div className="filter-item">
                    <label>Đánh giá chung</label>
                    <select
                        className="filter-input"
                        value={starFilter}
                        onChange={(e) => onStarChange(e.target.value)}
                    >
                        <option value="all">Tất cả sao</option>
                        <option value="5">5 sao ⭐</option>
                        <option value="4">4 sao ⭐</option>
                        <option value="3">3 sao ⭐</option>
                        <option value="2">2 sao ⭐</option>
                        <option value="1">1 sao ⭐</option>
                    </select>
                </div>

                <div className="filter-item">
                    <label>Đánh giá món ăn</label>
                    <select
                        className="filter-input"
                        value={dishStarFilter}
                        onChange={(e) => onDishStarChange(e.target.value)}
                    >
                        <option value="all">Tất cả sao</option>
                        <option value="5">5 sao ⭐</option>
                        <option value="4">4 sao ⭐</option>
                        <option value="3">3 sao ⭐</option>
                        <option value="2">2 sao ⭐</option>
                        <option value="1">1 sao ⭐</option>
                    </select>
                </div>

                <div className="filter-item">
                    <label>Vệ sinh canteen</label>
                    <select
                        className="filter-input"
                        value={cleanFilter}
                        onChange={(e) => onCleanChange(e.target.value)}
                    >
                        <option value="all">Tất cả</option>
                        <option value="GOOD">Sạch sẽ ✨</option>
                        <option value="NORMAL">Bình thường 👍</option>
                        <option value="BAD">Chưa đạt 👎</option>
                    </select>
                </div>

                <div className="filter-item">
                    <label>Thái độ phục vụ</label>
                    <select
                        className="filter-input"
                        value={serviceFilter}
                        onChange={(e) => onServiceChange(e.target.value)}
                    >
                        <option value="all">Tất cả</option>
                        <option value="GOOD">Hài lòng 😊</option>
                        <option value="NORMAL">Bình thường 😐</option>
                        <option value="BAD">Chưa hài lòng ☹️</option>
                    </select>
                </div>

                <div className="filter-item">
                    <label>Tổ chức</label>
                    <select
                        className="filter-input"
                        value={orgFilter}
                        onChange={(e) => onOrgChange(e.target.value)}
                    >
                        <option value="">Tất cả tổ chức</option>
                        {organizations.map((org) => (
                            <option key={org.id || org._id} value={org.id || org._id}>
                                {org.name || org.orgName}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="filter-actions">
                    <button className="reload-btn" title="Làm mới" onClick={onReload}>
                        <i className="ri-refresh-line"></i>
                    </button>
                </div>
            </div>
        </div>
    );
}
