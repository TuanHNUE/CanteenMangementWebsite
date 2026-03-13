import React, { useState, useEffect } from 'react';
import { Card, CardBody, Button, Row, Col } from 'reactstrap';
import menuService from '../../../services/menuService';
import './MenuCalendar.scss';

const MenuCalendar = ({ selectedDate, onDateSelect, onTodayClick }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [daysWithMenu, setDaysWithMenu] = useState([]);

    const monthNames = [
        'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
    ];

    const weekdayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

    useEffect(() => {
        loadMenuDates();
    }, [currentDate]);

    const loadMenuDates = async () => {
        try {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth() + 1;
            const dates = await menuService.getDatesWithMenus(year, month);
            setDaysWithMenu(dates);
        } catch (error) {
            console.error('Error loading menu dates:', error);
        }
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
        onTodayClick && onTodayClick(today);
    };

    const handleDayClick = (day) => {
        const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        onDateSelect && onDateSelect(clickedDate);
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
            days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
        }

        for (let day = 1; day <= numDays; day++) {
            const isToday = isCurrentMonth && day === today.getDate();
            const isSelected =
                selectedDate &&
                selectedDate.getDate() === day &&
                selectedDate.getMonth() === currentDate.getMonth() &&
                selectedDate.getFullYear() === currentDate.getFullYear();
            const hasMenu = daysWithMenu.includes(day);

            const classNames = ['calendar-day'];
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

    return (
        <Card className="menu-calendar sticky-top">
            <CardBody>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="mb-0">
                        <i className="fas fa-calendar-alt text-primary me-2"></i>
                        Chọn ngày
                    </h5>
                    <Button
                        color="primary"
                        size="sm"
                        outline
                        onClick={handleToday}
                    >
                        <i className="fas fa-calendar-day me-1"></i>
                        Hôm nay
                    </Button>
                </div>

                {/* Month/Year Navigation */}
                <div className="month-navigation d-flex justify-content-between align-items-center mb-3">
                    <Button
                        color="link"
                        className="nav-btn p-2"
                        onClick={handlePrevMonth}
                    >
                        <i className="fas fa-chevron-left"></i>
                    </Button>

                    <div className="text-center">
                        <div className="month-name fw-bold">{monthNames[currentDate.getMonth()]}</div>
                        <div className="year-name text-muted small">{currentDate.getFullYear()}</div>
                    </div>

                    <Button
                        color="link"
                        className="nav-btn p-2"
                        onClick={handleNextMonth}
                    >
                        <i className="fas fa-chevron-right"></i>
                    </Button>
                </div>

                {/* Weekday Headers */}
                <div className="weekday-headers">
                    {weekdayNames.map(day => (
                        <div key={day} className="weekday-header">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Days Grid */}
                <div className="calendar-grid">
                    {renderCalendar()}
                </div>

                {/* Legend */}
                <div className="calendar-legend mt-3 pt-3 border-top">
                    <div className="legend-item">
                        <div className="legend-box has-menu"></div>
                        <span className="small">Có thực đơn</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-box selected"></div>
                        <span className="small">Đang chọn</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-box today"></div>
                        <span className="small">Hôm nay</span>
                    </div>
                </div>
            </CardBody>
        </Card>
    );
};

export default MenuCalendar;
