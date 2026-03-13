import React, { useState } from 'react';
import { Button, Modal, ModalHeader, ModalBody, ModalFooter, Badge, Row, Col } from 'reactstrap';
import './MonthlyMenuView.scss';

const MonthlyMenuView = ({ selectedMonth, onMonthChange, menus, formatDate, onCreateMenu, onEditMenu, onDeleteMenu }) => {
    const [selectedDayMenu, setSelectedDayMenu] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    const weekdayNamesShort = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

    const generateCalendarDays = () => {
        const year = selectedMonth.getFullYear();
        const month = selectedMonth.getMonth();

        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);

        const days = [];

        for (let i = 0; i < firstDayOfMonth.getDay(); i++) {
            days.push(null);
        }

        for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
            days.push(new Date(year, month, i));
        }

        return days;
    };

    const calendarDays = generateCalendarDays();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const getMenuForDate = (date) => {
        if (!date) return null;
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        return menus.find(m => m.date === dateStr);
    };

    const handlePrevMonth = () => {
        const newMonth = new Date(selectedMonth);
        newMonth.setMonth(newMonth.getMonth() - 1);
        onMonthChange(newMonth);
    };

    const handleNextMonth = () => {
        const newMonth = new Date(selectedMonth);
        newMonth.setMonth(newMonth.getMonth() + 1);
        onMonthChange(newMonth);
    };

    const handleDayClick = (date, menu) => {
        if (menu) {
            setSelectedDayMenu({ date, menu });
            setModalOpen(true);
        }
    };

    const toggleModal = () => setModalOpen(!modalOpen);

    return (
        <div className="monthly-menu-view">
            <div className="month-navigation-bar mb-1">
                <Button color="light" className="border" onClick={handlePrevMonth}>
                    <img src="/back.png" alt="Tháng trước" style={{ width: '16px', height: '16px', marginRight: '8px' }} />
                    <span className="d-none d-sm-inline">Tháng trước</span>
                </Button>
                <div className="month-title">
                    <h6 className="mb-0 fw-bold">{monthNames[selectedMonth.getMonth()]} / {selectedMonth.getFullYear()}</h6>
                </div>
                <Button color="light" className="border" onClick={handleNextMonth}>
                    <span className="d-none d-sm-inline">Tháng sau</span>
                    <img src="/go.png" alt="Tháng sau" style={{ width: '16px', height: '16px', marginLeft: '8px' }} />
                </Button>
            </div>

            <div className="calendar-container">
                <div className="weekday-header-row">
                    {weekdayNamesShort.map(day => (
                        <div key={day} className="weekday-cell">{day}</div>
                    ))}
                </div>
                <div className="days-grid">
                    {calendarDays.map((date, idx) => {
                        if (!date) return <div key={`empty-${idx}`} className="day-cell empty"></div>;

                        const menu = getMenuForDate(date);
                        const isToday = date.getTime() === today.getTime();

                        return (
                            <div
                                key={idx}
                                className={`day-cell ${menu ? 'has-menu' : 'no-menu'} ${isToday ? 'today' : ''}`}
                                onClick={() => menu ? handleDayClick(date, menu) : (onCreateMenu && onCreateMenu(date))}
                            >
                                <div className="date-number">
                                    {date.getDate()}
                                    {isToday && <span className="today-dot"></span>}
                                </div>

                                {menu ? (
                                    <>
                                        <div className="menu-preview">
                                            <div className="menu-badge">
                                                <Badge color="success" pill className="p-1">
                                                    <i className="fas fa-utensils"></i>
                                                </Badge>
                                            </div>
                                            <div className="menu-info">
                                                <span className="price text-success">
                                                    {((menu.totalNormalPrice || 0) * (menu.normalMenu?.[0]?.quantity || 0) + (menu.totalSpecialRevenue || 0)).toLocaleString()}đ
                                                </span>
                                                <span className="count text-muted">{menu.totalBookings} suất</span>
                                            </div>
                                            <div className="dishes-mini">
                                                {(menu.normalMenu || []).slice(0, 2).map((d, i) => (
                                                    <div key={i} className="dish-dot" title={d.dishName}></div>
                                                ))}
                                                {(menu.normalMenu?.length > 2) && <div className="dish-dot more"></div>}
                                            </div>
                                        </div>

                                        <div className="day-actions">
                                            <Button
                                                size="sm"
                                                color="white"
                                                className="btn-icon-action edit shadow-sm"
                                                onClick={(e) => { e.stopPropagation(); onEditMenu && onEditMenu(menu, date); }}
                                                title="Sửa"
                                            >
                                                <img src="/sua.png" alt="Sửa" style={{ width: '14px', height: '14px' }} />
                                            </Button>
                                            <Button
                                                size="sm"
                                                color="white"
                                                className="btn-icon-action delete shadow-sm"
                                                onClick={(e) => { e.stopPropagation(); onDeleteMenu && onDeleteMenu(menu); }}
                                                title="Xóa"
                                            >
                                                <img src="/xoa.png" alt="Xóa" style={{ width: '14px', height: '14px' }} />
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="create-action">
                                        <Button
                                            size="sm"
                                            color="light"
                                            className="btn-create-month shadow-sm"
                                            onClick={(e) => { e.stopPropagation(); onCreateMenu && onCreateMenu(date); }}
                                            title="Tạo mới"
                                        >
                                            <img src="/cong.png" alt="Tạo" style={{ width: '16px', height: '16px' }} />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <Modal isOpen={modalOpen} toggle={toggleModal} centered size="lg">
                <ModalHeader toggle={toggleModal}>
                    Thực đơn ngày {selectedDayMenu && formatDate(selectedDayMenu.date)}
                </ModalHeader>
                <ModalBody>
                    {selectedDayMenu && selectedDayMenu.menu && (
                        <div className="detail-menu-content">
                            <Row>
                                <Col md={6}>
                                    <h5 className="text-primary mb-3">
                                        <img src="/monthuong.png" alt="" style={{ width: '24px', height: '24px', marginRight: '8px' }} />
                                        Món tiêu chuẩn <small className="text-muted ms-2">({(selectedDayMenu.menu.normalMenu && selectedDayMenu.menu.normalMenu[0]?.quantity) || 0} suất)</small>
                                    </h5>
                                    {selectedDayMenu.menu.normalMenu && selectedDayMenu.menu.normalMenu.length > 0 ? (
                                        <div className="dish-list-detail">
                                            {selectedDayMenu.menu.normalMenu.map((dish, idx) => (
                                                <div key={idx} className="dish-detail-item p-2 mb-2 border rounded bg-light">
                                                    <div className="fw-bold">{dish.dishName}</div>
                                                    <div className="small text-muted">{dish.dishPrice.toLocaleString()}đ</div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : <p className="text-muted">Không có món tiêu chuẩn</p>}
                                </Col>
                                <Col md={6}>
                                    <h5 className="text-warning mb-3">
                                        <img src="/mondacbiet.png" alt="" style={{ width: '24px', height: '24px', marginRight: '8px' }} />
                                        Món đặc biệt
                                    </h5>
                                    {selectedDayMenu.menu.specialMenu && selectedDayMenu.menu.specialMenu.length > 0 ? (
                                        <div className="dish-list-detail">
                                            {selectedDayMenu.menu.specialMenu.map((dish, idx) => (
                                                <div key={idx} className="dish-detail-item p-2 mb-2 border rounded border-warning bg-light">
                                                    <div className="fw-bold">{dish.dishName}</div>
                                                    <div className="small text-muted">SL: {dish.quantity} | {dish.dishPrice.toLocaleString()}đ</div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : <p className="text-muted">Không có món đặc biệt</p>}
                                </Col>
                            </Row>
                        </div>
                    )}
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={toggleModal}>Đóng</Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default MonthlyMenuView;
