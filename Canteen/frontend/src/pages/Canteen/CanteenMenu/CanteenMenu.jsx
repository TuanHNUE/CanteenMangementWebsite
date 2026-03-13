import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Modal, ModalHeader, ModalBody, Nav, NavItem, NavLink, TabContent, TabPane } from 'reactstrap';
import MenuDayModal from '../../../components/CanteenMenu/MenuDayModal/MenuDayModal';
import WeeklyMenuView from '../../../components/CanteenMenu/WeeklyMenuView/WeeklyMenuView';
import MonthlyMenuView from '../../../components/CanteenMenu/MonthlyMenuView/MonthlyMenuView';
import ConfirmModal from '../../../components/Common/ConfirmModal';
import menuService from '../../../services/menuService';
import ToastNotification from '../../../components/Common/ToastNotification';
import './CanteenMenu.scss';

const CanteenMenu = () => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [currentDate, setCurrentDate] = useState(new Date());
    const [currentMenu, setCurrentMenu] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
    const [loading, setLoading] = useState(false);
    const [daysWithMenu, setDaysWithMenu] = useState([]);
    const [viewMode, setViewMode] = useState('day');
    const [allMenus, setAllMenus] = useState([]);
    const [weekStart, setWeekStart] = useState(new Date());

    useEffect(() => {
        loadMenuData();
    }, [viewMode, weekStart, currentDate]);

    const loadMenuData = async () => {
        try {
            setLoading(true);
            let menus = [];

            if (viewMode === 'week') {
                const start = new Date(weekStart);

                const day = start.getDay();
                const diff = start.getDate() - day + (day === 0 ? -6 : 1);
                const monday = new Date(start.setDate(diff));
                const sunday = new Date(monday);
                sunday.setDate(monday.getDate() + 6);

                const response = await menuService.getByDateRange(getDateForApi(monday), getDateForApi(sunday));
                menus = response?.data || response || [];

            } else if (viewMode === 'month') {
                const year = currentDate.getFullYear();
                const month = currentDate.getMonth() + 1;
                const response = await menuService.getByMonth(year, month);
                menus = response?.data || response || [];
            }

            if (viewMode !== 'day') {
                setAllMenus(Array.isArray(menus) ? menus : []);
            }

        } catch (error) {
            console.error("Failed to load menus for view:", viewMode, error);
            setAllMenus([]);
        } finally {
            setLoading(false);
        }
    };

    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    const weekdayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

    useEffect(() => {
        document.title = 'Quản lý thực đơn';
        loadMenuForDate(selectedDate);
    }, [selectedDate]);

    useEffect(() => {
        loadMenuDates();
    }, [currentDate]);

    const loadMenuDates = async () => {
        try {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth() + 1;

            let response = await menuService.getDatesWithMenus(year, month);
            console.log("getDatesWithMenus response:", response);

            let dayNumbers = [];
            if (!response || (Array.isArray(response) && response.length === 0)) {
                console.log("getDatesWithMenus empty, falling back to getByMonth...");
                response = await menuService.getByMonth(year, month);
                console.log("getByMonth response:", response);
            }

            let menuData = [];
            if (Array.isArray(response)) {
                menuData = response;
            } else if (response?.data && Array.isArray(response.data)) {
                menuData = response.data;
            }

            dayNumbers = menuData.map(item => {
                if (typeof item === 'number') {
                    return item;
                }
                if (typeof item === 'string') {
                    const date = new Date(item);
                    if (!isNaN(date.getTime())) {
                        return date.getDate();
                    }
                }
                if (item?.date) {
                    const date = new Date(item.date);
                    if (!isNaN(date.getTime())) {
                        if (date.getMonth() + 1 === month && date.getFullYear() === year) {
                            return date.getDate();
                        }
                    }
                }
                return null;
            }).filter(d => d !== null);

            dayNumbers = [...new Set(dayNumbers)];

            console.log("Final dayNumbers for calendar:", dayNumbers);
            setDaysWithMenu(dayNumbers);
        } catch (error) {
            console.error('Error loading menu dates:', error);
            setDaysWithMenu([]);
        }
    };

    const loadMenuForDate = async (date) => {
        try {
            setLoading(true);
            const dateStr = getDateForApi(date);
            const response = await menuService.getByDate(dateStr);

            console.log("getByDate response:", response);

            let menu = null;
            if (response) {
                if (response.data) {
                    if (Array.isArray(response.data)) {
                        menu = response.data.find(m => {
                            const menuDate = new Date(m.date);
                            return menuDate.toDateString() === date.toDateString();
                        }) || null;
                    } else {
                        menu = response.data;
                    }
                } else if (Array.isArray(response)) {
                    menu = response.find(m => {
                        const menuDate = new Date(m.date);
                        return menuDate.toDateString() === date.toDateString();
                    }) || null;
                } else if (response.id) {
                    menu = response;
                }
            }

            setCurrentMenu(menu);
        } catch (error) {
            console.error('Error loading menu:', error);
            setCurrentMenu(null);
        } finally {
            setLoading(false);
        }
    };

    const showNotification = (message, type = 'success') => {
        setNotification({ show: true, message, type });
    };

    const handleCloseNotification = () => {
        setNotification((prev) => ({ ...prev, show: false }));
    };

    const formatDate = (date) => {
        if (!date) return '';
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const getDateForApi = (date) => {
        if (!date || isNaN(date.getTime())) return '';
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const handlePrevMonth = () => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() - 1);
        setCurrentDate(newDate);
    };

    const handleNextMonth = () => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + 1);
        setCurrentDate(newDate);
    };

    const handleToday = () => {
        const today = new Date();
        setCurrentDate(today);
        setSelectedDate(today);
    };

    const handleDayClick = (day) => {
        const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        setSelectedDate(clickedDate);
    };
    const [specialOnlyMode, setSpecialOnlyMode] = useState(false);

    const handleCreateMenu = (date = null) => {
        if (date) {
            setSelectedDate(date);
        }
        setSpecialOnlyMode(false);
        setModalOpen(true);
    };

    const handleEditMenu = (menu = null, date = null) => {
        if (date) setSelectedDate(date);
        if (menu) setCurrentMenu(menu);

        setSpecialOnlyMode(false);
        setModalOpen(true);
    };

    const handleAddSpecialDish = () => {
        setSpecialOnlyMode(true);
        setModalOpen(true);
    };

    const handleDeleteClick = (menu = null) => {
        if (menu) setCurrentMenu(menu);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            await menuService.delete(currentMenu.id);
            showNotification('Xóa thực đơn thành công', 'success');
            setDeleteModalOpen(false);
            loadMenuForDate(selectedDate);
            loadMenuDates();
            loadMenuData();
        } catch (error) {
            showNotification(error.message || 'Lỗi khi xóa thực đơn', 'error');
        }
    };

    const handleSaveMenu = async () => {
        showNotification(
            currentMenu ? 'Cập nhật thực đơn thành công' : 'Tạo thực đơn thành công',
            'success'
        );
        loadMenuForDate(selectedDate);
        loadMenuDates();

        loadMenuData();
    };

    const toggleModal = () => {
        setModalOpen(!modalOpen);
    };

    const toggleDeleteModal = () => {
        setDeleteModalOpen(!deleteModalOpen);
    };

    const renderCalendar = () => {
        const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        const numDays = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        const today = new Date();
        const isCurrentMonth =
            currentDate.getMonth() === today.getMonth() &&
            currentDate.getFullYear() === today.getFullYear();

        const days = [];

        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(<div key={`empty-${i}`} className="calendar-day-empty"></div>);
        }

        for (let day = 1; day <= numDays; day++) {
            const isToday = isCurrentMonth && day === today.getDate();
            const isSelected =
                selectedDate &&
                selectedDate.getDate() === day &&
                selectedDate.getMonth() === currentDate.getMonth() &&
                selectedDate.getFullYear() === currentDate.getFullYear();
            const hasMenu = Array.isArray(daysWithMenu) && daysWithMenu.includes(day);

            const classNames = ['calendar-day-btn'];
            if (isToday) classNames.push('today');
            if (isSelected) classNames.push('selected');
            if (hasMenu) classNames.push('has-menu');

            days.push(
                <button
                    key={day}
                    className={classNames.join(' ')}
                    onClick={() => handleDayClick(day)}
                >
                    {day}
                </button>
            );
        }

        return days;
    };

    const handleExportExcel = () => {
        let exportData = [];
        let filenameSuffix = '';

        if (viewMode === 'day') {
            if (!currentMenu) {
                showNotification('Không có dữ liệu thực đơn cho ngày này', 'error');
                return;
            }
            exportData = [currentMenu];
            filenameSuffix = `Ngay_${getDateForApi(selectedDate)}`;
        } else if (viewMode === 'week') {
            const start = new Date(weekStart);
            start.setHours(0, 0, 0, 0);
            const end = new Date(start);
            end.setDate(end.getDate() + 6);
            end.setHours(23, 59, 59, 999);

            exportData = allMenus.filter(menu => {
                const mDate = new Date(menu.date);
                return mDate >= start && mDate <= end;
            }).sort((a, b) => new Date(a.date) - new Date(b.date));

            if (exportData.length === 0) {
                showNotification('Không có dữ liệu thực đơn cho tuần này', 'error');
                return;
            }
            filenameSuffix = `Tuan_tu_${getDateForApi(start)}_den_${getDateForApi(end)}`;
        } else if (viewMode === 'month') {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();

            exportData = allMenus.filter(menu => {
                const mDate = new Date(menu.date);
                return mDate.getMonth() === month && mDate.getFullYear() === year;
            }).sort((a, b) => new Date(a.date) - new Date(b.date));

            if (exportData.length === 0) {
                showNotification('Không có dữ liệu thực đơn cho tháng này', 'error');
                return;
            }
            filenameSuffix = `Thang_${month + 1}_${year}`;
        }

        let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
        csvContent += "Ngày,Loại,Tên món,Đơn giá,Số lượng,Thành tiền\n";

        exportData.forEach(menu => {
            const dateStr = formatDate(new Date(menu.date));

            if (menu.normalMenu && menu.normalMenu.length > 0) {
                menu.normalMenu.forEach(dish => {
                    csvContent += `${dateStr},Suất ăn tiêu chuẩn,${dish.dishName},${dish.dishPrice},${dish.quantity || 0},${dish.dishPrice * (dish.quantity || 0)}\n`;
                });
            }

            if (menu.specialMenu && menu.specialMenu.length > 0) {
                menu.specialMenu.forEach(dish => {
                    csvContent += `${dateStr},Món đặc biệt,${dish.dishName},${dish.dishPrice},${dish.quantity || 0},${dish.dishPrice * (dish.quantity || 0)}\n`;
                });
            }
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Thuc_don_${filenameSuffix}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showNotification('Xuất file thành công', 'success');
    };

    return (
        <div className="canteen-menu-page-new bg-gradient-to-br">

            <main className="main-content-new">
                <Container fluid className="px-3">
                    <Row className="g-4">

                        {viewMode === 'day' && (
                            <Col lg={4} xl={3}>
                                <div className="calendar-card">
                                    <div className="calendar-header">
                                        <h2 className="calendar-title">Chọn ngày</h2>
                                        <Button color="primary" size="sm" outline className="btn-today" onClick={handleToday}>
                                            Hôm nay
                                        </Button>
                                    </div>

                                    <div className="month-navigation">
                                        <button className="nav-btn" onClick={handlePrevMonth}>
                                            <img src="/back.png" alt="Tháng trước" style={{ width: '16px', height: '16px' }} />
                                        </button>
                                        <div className="text-center">
                                            <p className="month-name">{monthNames[currentDate.getMonth()]}</p>
                                            <p className="year-name">{currentDate.getFullYear()}</p>
                                        </div>
                                        <button className="nav-btn" onClick={handleNextMonth}>
                                            <img src="/go.png" alt="Tháng sau" style={{ width: '16px', height: '16px' }} />
                                        </button>
                                    </div>

                                    <div className="weekday-headers">
                                        {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(day => (
                                            <div key={day} className="weekday-header">{day}</div>
                                        ))}
                                    </div>

                                    <div className="calendar-grid">
                                        {renderCalendar()}
                                    </div>

                                    <div className="calendar-legend">
                                        <div className="legend-item">
                                            <div className="legend-box has-menu"></div>
                                            <span>Có thực đơn</span>
                                        </div>
                                        <div className="legend-item">
                                            <div className="legend-box selected"></div>
                                            <span>Đang chọn</span>
                                        </div>
                                        <div className="legend-item">
                                            <div className="legend-box today"></div>
                                            <span>Hôm nay</span>
                                        </div>
                                    </div>
                                </div>
                            </Col>
                        )}

                        <Col lg={viewMode === 'day' ? 8 : 12} xl={viewMode === 'day' ? 9 : 12}>
                            <div className="menu-content">

                                <div className="menu-tabs-header d-flex justify-content-between align-items-center mb-1 gap-2">
                                    <Button color="success" size="sm" className="btn-action shadow-sm rounded-pill px-2 px-sm-3" onClick={handleExportExcel}>
                                        <img src="/excel.png" alt="Excel" className="me-0 me-sm-2" style={{ width: '18px', height: '18px' }} />
                                        <span className="d-none d-sm-inline fw-bold">Xuất Excel</span>
                                    </Button>
                                    <div className="btn-group shadow-sm rounded-pill overflow-hidden bg-white p-1 border">
                                        <Button
                                            color={viewMode === 'day' ? 'primary' : 'white'}
                                            className={`rounded-pill border-0 px-2 px-sm-4 py-1 small fw-bold ${viewMode === 'day' ? '' : 'text-muted'}`}
                                            onClick={() => setViewMode('day')}
                                            size="sm"
                                        >
                                            Ngày
                                        </Button>
                                        <Button
                                            color={viewMode === 'week' ? 'primary' : 'white'}
                                            className={`rounded-pill border-0 px-2 px-sm-4 py-1 small fw-bold ${viewMode === 'week' ? '' : 'text-muted'}`}
                                            onClick={() => setViewMode('week')}
                                            size="sm"
                                        >
                                            Tuần
                                        </Button>
                                        <Button
                                            color={viewMode === 'month' ? 'primary' : 'white'}
                                            className={`rounded-pill border-0 px-2 px-sm-4 py-1 small fw-bold ${viewMode === 'month' ? '' : 'text-muted'}`}
                                            onClick={() => setViewMode('month')}
                                            size="sm"
                                        >
                                            Tháng
                                        </Button>
                                    </div>
                                </div>

                                <div className="view-content">
                                    {viewMode === 'day' && (
                                        <div className="daily-view-content animation-fade-in">

                                            <div className="selected-date-banner glass-effect">
                                                <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3">
                                                    <div className="date-info">
                                                        <div className="sub-text">THỰC ĐƠN NGÀY</div>
                                                        <div className="main-date">{formatDate(selectedDate)}</div>
                                                        <div className="weekday-badge">
                                                            <i className="far fa-calendar-alt me-2"></i>
                                                            {weekdayNames[selectedDate?.getDay()]}
                                                        </div>
                                                    </div>

                                                    <div className="action-group">
                                                        {currentMenu ? (
                                                            <>
                                                                <Button
                                                                    color="danger"
                                                                    outline
                                                                    className="btn-menu-action btn-delete"
                                                                    onClick={() => handleDeleteClick()}
                                                                    title="Xóa thực đơn ngày này"
                                                                >
                                                                    <img src="/xoa.png" alt="Xóa" style={{ width: '18px', height: '18px', marginRight: '4px' }} />
                                                                    <span className="d-none d-md-inline">Xóa</span>
                                                                </Button>
                                                                <Button
                                                                    color="primary"
                                                                    className="btn-menu-action btn-edit"
                                                                    onClick={() => handleEditMenu()}
                                                                    title="Chỉnh sửa thực đơn"
                                                                >
                                                                    <img src="/sua.png" alt="Sửa" style={{ width: '18px', height: '18px', marginRight: '4px' }} />
                                                                    <span className="d-none d-md-inline">Chỉnh sửa</span>
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <Button
                                                                color="primary"
                                                                className="btn-menu-action btn-create"
                                                                onClick={() => handleCreateMenu()}
                                                            >
                                                                <img src="/cong.png" alt="Thêm" style={{ width: '18px', height: '18px', marginRight: '8px' }} />
                                                                Tạo thực đơn mới
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {loading ? (
                                                <div className="loading-state">
                                                    <div className="spinner-border text-primary" role="status"></div>
                                                    <p>Đang tải dữ liệu...</p>
                                                </div>
                                            ) : currentMenu ? (
                                                <div className="menu-details-container">

                                                    <div className="menu-summary-bar">
                                                        <div className="summary-item">
                                                            <div className="label">Tổng suất dự kiến</div>
                                                            <div className="value primary">{currentMenu.totalBookings || 0} <small>suất</small></div>
                                                        </div>
                                                        <div className="divider"></div>
                                                        <div className="summary-item">
                                                            <div className="label">Tổng doanh thu</div>
                                                            <div className="value success">
                                                                {((currentMenu.totalNormalPrice || 0) *
                                                                    (currentMenu.normalMenu?.length > 0 ? (currentMenu.normalMenu[0].quantity || 0) : 0) +
                                                                    (currentMenu.totalSpecialRevenue || 0)).toLocaleString()} <small>đ</small>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <Row className="g-4">

                                                        <Col lg={12} xl={6}>
                                                            <div className="menu-section-card standard-theme">
                                                                <div className="card-header-custom">
                                                                    <div className="icon-box">
                                                                        <img src="/monthuong.png" alt="Món thường" style={{ width: '32px', height: '32px' }} />
                                                                    </div>
                                                                    <div className="header-content">
                                                                        <h4>Suất ăn tiêu chuẩn</h4>
                                                                        <p>Dành cho CBNV • {currentMenu.totalNormalPrice?.toLocaleString()}đ / suất</p>
                                                                    </div>
                                                                </div>

                                                                <div className="card-body-custom">
                                                                    {currentMenu.normalMenu && currentMenu.normalMenu.length > 0 ? (
                                                                        <div className="dish-grid">
                                                                            {currentMenu.normalMenu.map((dish, idx) => (
                                                                                <div key={dish.id || idx} className="dish-pill">
                                                                                    <div className="dish-img-placeholder">
                                                                                        <img src="/monthuong.png" alt="Món" style={{ width: '24px', height: '24px' }} />
                                                                                    </div>
                                                                                    <div className="dish-info">
                                                                                        <span className="name">{dish.dishName}</span>
                                                                                        <span className="price">{dish.dishPrice?.toLocaleString()}đ</span>
                                                                                    </div>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    ) : (
                                                                        <div className="empty-state text-center p-4">
                                                                            <p className="text-muted mb-0">Chưa cập nhật món ăn thường</p>
                                                                        </div>
                                                                    )}

                                                                    <div className="section-footer">
                                                                        
                                                                        <div className="d-flex justify-content-between align-items-center">
                                                                            <span className="text-muted small">Tổng chi phí:</span>
                                                                            <span className="fw-bold text-success fs-6">
                                                                                {((currentMenu.totalNormalPrice || 0) * (currentMenu.normalMenu?.[0]?.quantity || 0)).toLocaleString()}đ
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </Col>


                                                        <Col lg={12} xl={6}>
                                                            <div className="menu-section-card special-theme">
                                                                <div className="card-header-custom">
                                                                    <div className="icon-box">
                                                                        <img src="/mondacbiet.png" alt="Món đặc biệt" style={{ width: '32px', height: '32px' }} />
                                                                    </div>
                                                                    <div className="header-content d-flex justify-content-between align-items-center w-100">
                                                                        <div>
                                                                            <h4>Món đặc biệt</h4>
                                                                            <p>Món bổ sung / Khách mời</p>
                                                                        </div>
                                                                        <Button
                                                                            color="warning"
                                                                            size="sm"
                                                                            className="rounded-circle ms-2"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                handleAddSpecialDish();
                                                                            }}
                                                                            title="Thêm món đặc biệt"
                                                                            style={{ width: '40px', height: '40px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                                        >
                                                                            <img src="/cong.png" alt="Thêm" style={{ width: '20px', height: '20px' }} />
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                                <div className="card-body-custom">
                                                                    {currentMenu.specialMenu && currentMenu.specialMenu.length > 0 ? (
                                                                        <div className="dish-grid">
                                                                            {currentMenu.specialMenu.map((dish, idx) => (
                                                                                <div key={idx} className="dish-pill special-pill">
                                                                                    <div className="dish-img-placeholder">
                                                                                        <img src="/mondacbiet.png" alt="Món" style={{ width: '24px', height: '24px' }} />
                                                                                    </div>
                                                                                    <div className="dish-info">
                                                                                        <span className="name">{dish.dishName}</span>
                                                                                        <div className="d-flex align-items-center justify-content-center gap-2 mt-1">
                                                                                            <span className="badge bg-warning text-dark border border-warning" title="Số lượng">
                                                                                                {dish.quantity}
                                                                                            </span>
                                                                                            <span className="price text-primary">{(dish.dishPrice * dish.quantity).toLocaleString()}đ</span>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    ) : (
                                                                        <div className="empty-special text-center p-4">
                                                                            <p className="text-muted mb-0">Không có món đặc biệt cho ngày này</p>
                                                                        </div>
                                                                    )}
                                                                    <div className="section-footer">
                                                                        
                                                                        <div className="d-flex justify-content-between align-items-center">
                                                                            <span className="text-muted small">Tổng chi phí:</span>
                                                                            <span className="fw-bold text-warning fs-6">
                                                                                {currentMenu.totalSpecialRevenue?.toLocaleString()}đ
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </Col>
                                                    </Row>
                                                </div>
                                            ) : (

                                                <div className="no-menu-state glass-effect">
                                                    <div className="no-menu-content">
                                                        <div className="icon-float">
                                                            <img src="/thucdon.png" alt="Thực đơn" style={{ width: '80px', height: '80px' }} />
                                                        </div>
                                                        <h3>Chưa có thực đơn</h3>
                                                        <p>Ngày {formatDate(selectedDate)} chưa được lên thực đơn.</p>
                                                        <Button color="primary" size="lg" className="pulse-btn mx-auto d-flex align-items-center justify-content-center" onClick={() => handleCreateMenu()}>
                                                            <img src="/cong.png" alt="Tạo" style={{ width: '20px', height: '20px', marginRight: '8px' }} />
                                                            Tạo thực đơn ngay
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {viewMode === 'week' && (
                                        <div className="overview-container p-3 animation-slide-in">
                                            <WeeklyMenuView
                                                weekStart={weekStart}
                                                onWeekChange={setWeekStart}
                                                menus={allMenus}
                                                formatDate={formatDate}
                                                onCreateMenu={handleCreateMenu}
                                                onEditMenu={handleEditMenu}
                                                onDeleteMenu={handleDeleteClick}
                                            />
                                        </div>
                                    )}

                                    {viewMode === 'month' && (
                                        <div className="overview-container p-3 animation-slide-in">
                                            <MonthlyMenuView
                                                onCreateMenu={handleCreateMenu}
                                                onEditMenu={handleEditMenu}
                                                onDeleteMenu={handleDeleteClick}
                                                selectedMonth={currentDate}
                                                onMonthChange={(date) => {
                                                    setCurrentDate(date);
                                                }}
                                                menus={allMenus}
                                                formatDate={formatDate}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </main>

            <MenuDayModal
                isOpen={modalOpen}
                toggle={toggleModal}
                selectedDate={selectedDate}
                menu={currentMenu}
                onSave={handleSaveMenu}
                specialOnly={specialOnlyMode}
            />

            <ConfirmModal
                isOpen={deleteModalOpen}
                toggle={toggleDeleteModal}
                title="Xác nhận xóa"
                message={`Bạn có chắc chắn muốn xóa thực đơn ngày ${formatDate(selectedDate)}?`}
                onConfirm={handleDeleteConfirm}
                confirmText="Xóa thực đơn"
                cancelText="Hủy"
                variant="danger"
            />
            <div className="toast-container">
                <ToastNotification
                    isOpen={notification.show}
                    message={notification.message}
                    type={notification.type}
                    onClose={handleCloseNotification}
                    duration={3000}
                />
            </div>
        </div>
    );
};

export default CanteenMenu;