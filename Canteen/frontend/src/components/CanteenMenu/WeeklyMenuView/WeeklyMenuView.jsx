import React from 'react';
import { Button, Row, Col, Badge } from 'reactstrap';
import './WeeklyMenuView.scss';

const WeeklyMenuView = ({ weekStart, onWeekChange, menus, formatDate, onCreateMenu, onEditMenu, onDeleteMenu }) => {
    const weekdayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

    const generateWeekDays = () => {
        const days = [];
        const startDate = new Date(weekStart);
        const day = startDate.getDay();
        const diff = startDate.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(startDate.setDate(diff));

        for (let i = 0; i < 7; i++) {
            const date = new Date(monday);
            date.setDate(monday.getDate() + i);
            days.push(date);
        }
        return days;
    };

    const weekDays = generateWeekDays();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const getMenuForDate = (date) => {
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        return menus.find(m => m.date === dateStr);
    };

    const handlePrevWeek = () => {
        const newStart = new Date(weekStart);
        newStart.setDate(newStart.getDate() - 7);
        onWeekChange(newStart);
    };

    const handleNextWeek = () => {
        const newStart = new Date(weekStart);
        newStart.setDate(newStart.getDate() + 7);
        onWeekChange(newStart);
    };

    const formatWeekRange = () => {
        const endDate = new Date(weekDays[6]);
        return `${formatDate(weekDays[0])} - ${formatDate(endDate)}`;
    };

    return (
        <div className="weekly-menu-view">
            <div className="week-navigation mb-1">
                <Button color="light" className="border" onClick={handlePrevWeek}>
                    <img src="/back.png" alt="Tuần trước" style={{ width: '16px', height: '16px', marginRight: '8px' }} />
                    <span className="d-none d-sm-inline">Tuần trước</span>
                </Button>
                <div className="week-title">
                    <h6 className="mb-0 fw-bold">Tuần: {formatWeekRange()}</h6>
                </div>
                <Button color="light" className="border" onClick={handleNextWeek}>
                    <span className="d-none d-sm-inline">Tuần sau</span>
                    <img src="/go.png" alt="Tuần sau" style={{ width: '16px', height: '16px', marginLeft: '8px' }} />
                </Button>
            </div>

            <div className="week-list">
                {weekDays.map((date, idx) => {
                    const menu = getMenuForDate(date);
                    const isToday = date.getTime() === today.getTime();

                    return (
                        <div key={idx} className={`day-row-card mb-3 ${menu ? 'has-menu' : 'empty'} ${isToday ? 'today' : ''}`}>
                            <div className="row g-0 align-items-center h-100">
                                <div className="col-md-2 col-sm-3 date-col">
                                    <div className="date-wrapper text-center p-3">
                                        <div className="day-name">{weekdayNames[date.getDay()]}</div>
                                        <div className="date-num display-6 fw-bold">{date.getDate()}/{date.getMonth() + 1}</div>
                                        {isToday && <Badge color="primary" className="mt-1">Hôm nay</Badge>}
                                    </div>
                                </div>

                                <div className="col-md-8 col-sm-9 menu-col">
                                    {menu ? (
                                        <div className="menu-content p-3">
                                            <Row>
                                                <Col md={6} className="mb-2 mb-md-0 border-end-md">
                                                    {menu.normalMenu && menu.normalMenu.length > 0 ? (
                                                        <div className="menu-section">
                                                            <div className="section-title d-flex align-items-center mb-2">
                                                                <img src="/monthuong.png" alt="" style={{ width: '20px', height: '20px', marginRight: '6px' }} />
                                                                <span className="fw-bold text-success">Món tiêu chuẩn <small className="text-muted fw-normal ms-1">({(menu.normalMenu && menu.normalMenu[0]?.quantity) || 0} suất)</small></span>
                                                            </div>
                                                            <div className="dish-list">
                                                                {menu.normalMenu.map((dish, i) => (
                                                                    <div key={i} className="dish-item d-flex justify-content-between">
                                                                        <span>• {dish.dishName}</span>
                                                                        {/* <small className="text-muted">{dish.dishPrice.toLocaleString()}đ</small> */}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ) : <div className="text-muted small fst-italic">Không có món tiêu chuẩn</div>}
                                                </Col>

                                                <Col md={6}>
                                                    {menu.specialMenu && menu.specialMenu.length > 0 ? (
                                                        <div className="menu-section ps-md-3">
                                                            <div className="section-title d-flex align-items-center mb-2">
                                                                <img src="/mondacbiet.png" alt="" style={{ width: '20px', height: '20px', marginRight: '6px' }} />
                                                                <span className="fw-bold text-warning">Món đặc biệt</span>
                                                            </div>
                                                            <div className="dish-list">
                                                                {menu.specialMenu.map((dish, i) => (
                                                                    <div key={i} className="dish-item d-flex justify-content-between">
                                                                        <span>• {dish.dishName}</span>
                                                                        <small className="text-muted ms-2">{dish.quantity} suất</small>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ) : <div className="text-muted small fst-italic ps-md-3">Không có món đặc biệt</div>}
                                                </Col>
                                            </Row>
                                        </div>
                                    ) : (
                                        <div className="empty-content p-3 h-100 d-flex align-items-center text-muted">
                                            <i className="fas fa-utensils me-3 opacity-25" style={{ fontSize: '24px' }}></i>
                                            <span>Chưa lên thực đơn cho ngày này</span>
                                        </div>
                                    )}
                                </div>

                                <div className="col-md-2 d-none d-md-block stats-col">
                                    <div className="stats-wrapper p-3 text-center h-100 d-flex flex-column justify-content-center border-start">
                                        {menu ? (
                                            <>
                                                <div className="mb-2">
                                                    <small className="text-muted d-block text-uppercase" style={{ fontSize: '10px' }}>Tổng booking</small>
                                                    <Badge color="info" pill className="fs-6 px-3 py-2">{menu.totalBookings || 0}</Badge>
                                                </div>
                                                <div>
                                                    <small className="text-muted d-block text-uppercase" style={{ fontSize: '10px' }}>Doanh thu ngày</small>
                                                    <span className="fw-bold text-success">
                                                        {((menu.totalNormalPrice || 0) * (menu.normalMenu?.[0]?.quantity || 0) + (menu.totalSpecialRevenue || 0)).toLocaleString()}đ
                                                    </span>
                                                </div>

                                                <div className="d-flex justify-content-center gap-2 mt-3 pt-2 border-top w-100">
                                                    <Button
                                                        color="white"
                                                        className="rounded-circle p-0 border shadow-sm"
                                                        style={{ width: '32px', height: '32px', transition: 'transform 0.2s', alignContent: "center" }}
                                                        onClick={() => onEditMenu && onEditMenu(menu, date)}
                                                        title="Sửa thực đơn"
                                                    >
                                                        <img src="/sua.png" alt="Sửa" style={{ width: '16px', height: '16px' }} />
                                                    </Button>
                                                    <Button
                                                        color="white"
                                                        className="rounded-circle p-0 border shadow-sm"
                                                        style={{ width: '32px', height: '32px', transition: 'transform 0.2s', alignContent: "center" }}
                                                        onClick={() => onDeleteMenu && onDeleteMenu(menu)}
                                                        title="Xóa thực đơn"
                                                    >
                                                        <img src="/xoa.png" alt="Xóa" style={{ width: '16px', height: '16px' }} />
                                                    </Button>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="w-100 h-100 d-flex align-items-center justify-content-center">
                                                <Button
                                                    color="warning"
                                                    className="rounded-circle d-flex align-items-center justify-content-center p-0 shadow-sm border-0"
                                                    style={{ width: '42px', height: '42px' }}
                                                    onClick={() => onCreateMenu && onCreateMenu(date)}
                                                    title="Tạo thực đơn"
                                                >
                                                    <img src="/cong.png" alt="Thêm" style={{ width: '24px', height: '24px' }} />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default WeeklyMenuView;
