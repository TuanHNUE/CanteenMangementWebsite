import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Modal } from 'reactstrap';
import './RegistrationModal.scss';
import menuService from '../../services/menuService';

const RegistrationModal = ({ isOpen, toggle, onSubmit, dishes = [], editData = null, viewOnly = false, userRole, existingRegistrations = [] }) => {
    const [registrationType, setRegistrationType] = useState('regular');
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);
    const [selectedDates, setSelectedDates] = useState([]);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDishes, setSelectedDishes] = useState([]);
    const [cartByDate, setCartByDate] = useState({});
    const [activeDateTab, setActiveDateTab] = useState(null);
    const [notes, setNotes] = useState('');
    const [dishSearch, setDishSearch] = useState('');
    const [menuByDate, setMenuByDate] = useState({});

    const scrollRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);

    const handleMouseDown = (e) => {
        if (!scrollRef.current) return;
        setIsDragging(true);
        setStartX(e.pageX - scrollRef.current.offsetLeft);
        setScrollLeft(scrollRef.current.scrollLeft);
    };

    const handleMouseLeave = () => {
        setIsDragging(false);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleMouseMove = (e) => {
        if (!isDragging || !scrollRef.current) return;
        e.preventDefault();
        const x = e.pageX - scrollRef.current.offsetLeft;
        const walk = (x - startX) * 2;
        scrollRef.current.scrollLeft = scrollLeft - walk;
    };

    useEffect(() => {
        if (isOpen) {
            if (editData) {
                const dateStr = new Date(editData.booking_date).toISOString().split('T')[0];
                setRegistrationType(editData.is_guest_booking ? 'guest' : 'regular');
                setSelectedDates([dateStr]);
                setActiveDateTab(dateStr);
                setQuantity(editData.quantity || 1);
                setNotes(editData.note || '');

                if (editData.items && editData.is_guest_booking) {
                    const totalPortions = editData.quantity || 1;
                    const mappedItems = editData.items.map(item => {
                        const originalDish = dishes.find(d => d.id === item.dish_id) || {};
                        const perPortionQty = totalPortions > 1
                            ? Math.round(item.quantity / totalPortions)
                            : item.quantity;
                        return {
                            ...originalDish,
                            id: item.dish_id,
                            dishName: item.dish_name || originalDish.name,
                            dishPrice: item.unit_price || originalDish.price,
                            quantity: perPortionQty
                        };
                    });
                    setCartByDate({ [dateStr]: mappedItems });
                }
                setCurrentMonth(new Date(editData.booking_date));
            } else {
                setRegistrationType('regular');
                setQuantity(1);
                setSelectedDates([]);
                setActiveDateTab(null);
                setCurrentMonth(new Date());
                setCartByDate({});
                setMenuByDate({});
                setNotes('');
                setDishSearch('');
            }
        }
    }, [isOpen, editData, dishes]);

    useEffect(() => {
        const loadMonthMenus = async () => {
            if (!isOpen) return;

            const { year, month, lastDate } = getDaysInMonth(currentMonth);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const datesToLoad = [];
            for (let day = 1; day <= lastDate; day++) {
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dateObj = new Date(dateStr);

                if (dateObj >= today && !menuByDate[dateStr]) {
                    datesToLoad.push(dateStr);
                }
            }

            if (datesToLoad.length === 0) return;

            try {
                setLoading(true);
                const responses = await Promise.all(
                    datesToLoad.map(date => menuService.getByDate(date).catch(() => null))
                );

                setMenuByDate(prev => {
                    const newMenuMap = { ...prev };

                    responses.forEach((res, index) => {
                        const dateKey = datesToLoad[index];
                        const data = res?.data || res;

                        let dayDishes = [];
                        if (data) {
                            if (data.normalMenu) {
                                dayDishes.push(...data.normalMenu.map(d => ({
                                    ...d,
                                    id: d.id || d.dishId,
                                    type: 'NORMAL'
                                })));
                            }
                            if (data.specialMenu) {
                                dayDishes.push(...data.specialMenu.map(d => ({
                                    ...d,
                                    id: d.id || d.dishId,
                                    type: 'SPECIAL'
                                })));
                            }
                        }
                        newMenuMap[dateKey] = dayDishes;
                    });
                    return newMenuMap;
                });

            } catch (error) {
                console.error('Lỗi load menu tháng:', error);
            } finally {
                setLoading(false);
            }
        };

        loadMonthMenus();
    }, [isOpen, currentMonth]);

    useEffect(() => {
        const fetchMenus = async () => {
            if (!isOpen || selectedDates.length === 0) return;

            const datesToFetch = selectedDates.filter(date => !menuByDate[date]);

            if (datesToFetch.length === 0) return;

            try {
                setLoading(true);
                const responses = await Promise.all(
                    datesToFetch.map(date => menuService.getByDate(date))
                );

                setMenuByDate(prev => {
                    const newMenuMap = { ...prev };

                    responses.forEach((res, index) => {
                        const dateKey = datesToFetch[index];
                        const data = res?.data || res;

                        let dayDishes = [];
                        if (data) {
                            if (data.normalMenu) {
                                dayDishes.push(...data.normalMenu.map(d => ({
                                    ...d,
                                    id: d.id || d.dishId,
                                    type: 'NORMAL'
                                })));
                            }
                            if (data.specialMenu) {
                                dayDishes.push(...data.specialMenu.map(d => ({
                                    ...d,
                                    id: d.id || d.dishId,
                                    type: 'SPECIAL'
                                })));
                            }
                        }
                        newMenuMap[dateKey] = dayDishes;
                    });
                    return newMenuMap;
                });

            } catch (error) {
                console.error('Lỗi lấy menu:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMenus();
    }, [selectedDates, isOpen]);

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return {
            year, month,
            firstDayOfWeek: new Date(year, month, 1).getDay(),
            lastDate: new Date(year, month + 1, 0).getDate(),
            prevLastDate: new Date(year, month, 0).getDate()
        };
    };

    const changeMonth = (offset) => {
        const newDate = new Date(currentMonth.setMonth(currentMonth.getMonth() + offset));
        setCurrentMonth(new Date(newDate));
    };

    const handleDateClick = (dateStr) => {
        if (viewOnly) return;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (new Date(dateStr) < today) return;

        if (selectedDates.includes(dateStr)) {
            const newDates = selectedDates.filter(d => d !== dateStr);
            setSelectedDates(newDates);

            const newCart = { ...cartByDate };
            delete newCart[dateStr];
            setCartByDate(newCart);

            if (activeDateTab === dateStr) {
                setActiveDateTab(newDates.length > 0 ? newDates[0] : null);
            }
        } else {
            setSelectedDates([...selectedDates, dateStr]);
            setActiveDateTab(dateStr);
        }
    };

    const toggleDish = (dish) => {
        if (viewOnly || !activeDateTab) return;

        const currentCart = cartByDate[activeDateTab] || [];
        const exists = currentCart.find(d => d.id === dish.id);

        let newDayCart;
        if (exists) {
            newDayCart = currentCart.filter(d => d.id !== dish.id);
        } else {
            newDayCart = [...currentCart, {
                ...dish,
                dishName: dish.dishName || dish.name,
                dishPrice: dish.dishPrice || dish.price,
                quantity: 1
            }];
        }

        setCartByDate({
            ...cartByDate,
            [activeDateTab]: newDayCart
        });
    };

    const updateDishQuantity = (dishId, qty) => {
        if (viewOnly || !activeDateTab) return;
        const val = parseInt(qty);
        if (val <= 0) return;

        const currentCart = cartByDate[activeDateTab] || [];
        const newDayCart = currentCart.map(d => d.id === dishId ? { ...d, quantity: val } : d);

        setCartByDate({
            ...cartByDate,
            [activeDateTab]: newDayCart
        });
    };

    const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);
    const formatDateVN = (isoStr) => {
        if (!isoStr) return '';
        const [y, m, d] = isoStr.split('-');
        return `${d}/${m}`;
    };

    const currentMenuDishes = useMemo(() => {
        if (!activeDateTab) return [];
        const allDishesOfDay = menuByDate[activeDateTab] || [];
        const typeFilter = registrationType === 'regular' ? 'NORMAL' : 'SPECIAL';

        return allDishesOfDay.filter(d =>
            d.type === typeFilter &&
            String(d.dishName || d.name || "").toLowerCase().includes(dishSearch.toLowerCase())
        );
    }, [activeDateTab, menuByDate, registrationType, dishSearch]);

    const currentSelectedDishes = useMemo(() => {
        return cartByDate[activeDateTab] || [];
    }, [activeDateTab, cartByDate]);

    const grandTotal = Object.values(cartByDate).flat().reduce((sum, item) => sum + (item.dishPrice * item.quantity), 0);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (selectedDates.length === 0) {
            alert('Vui lòng chọn ít nhất một ngày ăn');
            return;
        }

        const requests = selectedDates.map(date => {
            let items = [];

            if (registrationType === 'regular') {
                const dayMenu = menuByDate[date] || [];
                const normalDishes = dayMenu.filter(d => d.type === 'NORMAL');
                items = normalDishes.map(d => ({
                    dish_id: d.id,
                    dish_name: d.dishName || d.name,
                    quantity: 1,
                    unit_price: d.dishPrice || d.price
                }));
            } else {
                const selected = cartByDate[date] || [];

                items = selected.map(d => ({
                    dish_id: d.id,
                    dish_name: d.dishName,
                    quantity: d.quantity,
                    unit_price: d.dishPrice
                }));
            }

            return {
                booking_date: date,
                type: registrationType,
                quantity: registrationType === 'regular' ? 1 : parseInt(quantity) || 1,
                guestName: registrationType === 'guest' ? (editData?.guest_name || 'Khách (đặt gộp)') : null,
                guestOrg: registrationType === 'guest' ? editData?.guest_org : null,
                note: notes,
                items: items
            };
        });

        onSubmit(requests);
    };

    const renderCalendar = () => {
        const { year, month, firstDayOfWeek, lastDate, prevLastDate } = getDaysInMonth(currentMonth);
        const days = [];
        const today = new Date(); today.setHours(0, 0, 0, 0);

        const regularBookedDates = new Set(
            existingRegistrations
                .filter(reg => reg.status !== 'CANCELLED' && !reg.is_guest_booking)
                .map(reg => new Date(reg.booking_date).toISOString().split('T')[0])
        );

        const guestBookedDates = new Set(
            existingRegistrations
                .filter(reg => reg.status !== 'CANCELLED' && reg.is_guest_booking)
                .map(reg => new Date(reg.booking_date).toISOString().split('T')[0])
        );

        for (let i = firstDayOfWeek - 1; i >= 0; i--) days.push(<div key={`prev-${i}`} className="calendar-day other-month">{prevLastDate - i}</div>);

        for (let day = 1; day <= lastDate; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dateObj = new Date(dateStr);
            const isPast = dateObj < today;
            const isSelected = selectedDates.includes(dateStr);

            const hasRegularBooking = regularBookedDates.has(dateStr);
            const hasGuestBooking = guestBookedDates.has(dateStr);

            const isBooked = !editData && (
                (registrationType === 'regular' && hasRegularBooking) ||
                (registrationType === 'guest' && hasGuestBooking)
            );

            const dateMenu = menuByDate[dateStr];
            const menuLoaded = dateMenu !== undefined;
            const typeFilter = registrationType === 'regular' ? 'NORMAL' : 'SPECIAL';
            const hasMenuForType = menuLoaded ? dateMenu.some(d => d.type === typeFilter) : true;
            const noMenuAvailable = menuLoaded && !hasMenuForType;


            days.push(
                <div
                    key={day}
                    className={`calendar-day ${isPast ? 'disabled' : ''} ${noMenuAvailable ? 'no-menu' : ''} ${dateObj.getTime() === today.getTime() ? 'today' : ''} ${isSelected ? 'selected' : ''} ${isBooked ? 'booked' : ''} ${hasRegularBooking && !isBooked ? 'has-regular' : ''} ${hasGuestBooking && !isBooked ? 'has-guest' : ''}`}
                    onClick={() => !isPast && !isBooked && handleDateClick(dateStr)}
                    style={{ cursor: (isPast || isBooked) ? 'not-allowed' : 'pointer' }}
                    title={
                        noMenuAvailable ? `Chưa có thực đơn ${registrationType === 'regular' ? 'thường' : 'khách'} (vẫn chọn được)` :
                            hasRegularBooking && hasGuestBooking ? 'Đã có cả suất thường và suất khách' :
                                hasRegularBooking && registrationType === 'guest' ? 'Đã có suất thường (vẫn đăng ký suất khách được)' :
                                    hasGuestBooking && registrationType === 'regular' ? 'Đã có suất khách (vẫn đăng ký suất thường được)' :
                                        isBooked ? `Đã có suất ${registrationType === 'regular' ? 'thường' : 'khách'}` :
                                            ''
                    }
                >
                    {day}
                    {isBooked && <i className="ri-lock-fill" style={{ fontSize: '10px', marginLeft: '2px' }}></i>}
                    {hasRegularBooking && !isBooked && <span className="booking-indicator regular-indicator">T</span>}
                    {hasGuestBooking && !isBooked && <span className="booking-indicator guest-indicator">K</span>}
                    {noMenuAvailable && <i className="ri-alert-line" style={{ fontSize: '10px', marginLeft: '2px', color: '#f59e0b' }}></i>}
                </div>
            );
        }

        const remaining = 42 - days.length;
        for (let i = 1; i <= remaining; i++) days.push(<div key={`next-${i}`} className="calendar-day other-month">{i}</div>);

        return (
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-3 border-purple-200 rounded-2xl p-4">
                <div className="d-flex justify-content-between mb-4 align-items-center">
                    <button type="button" onClick={() => changeMonth(-1)} className="btn btn-sm btn-light shadow-sm"><i className="ri-arrow-left-s-line"></i></button>
                    <span className="fw-bold">{`Tháng ${month + 1} ${year}`}</span>
                    <button type="button" onClick={() => changeMonth(1)} className="btn btn-sm btn-light shadow-sm"><i className="ri-arrow-right-s-line"></i></button>
                </div>
                <div className="d-grid mb-2 text-center fw-bold small text-secondary" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
                    {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((d, i) => <div key={i} className={i === 0 || i === 6 ? 'text-danger' : ''}>{d}</div>)}
                </div>
                <div className="d-grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem' }}>{days}</div>
            </div>
        );
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="xl" centered className="registration-modal p-0" contentClassName="border-0 bg-transparent shadow-none">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden" style={{ minHeight: '600px' }}>
                <div className="p-4 p-md-5 h-100 d-flex flex-column">
                    <div className="d-flex align-items-center justify-content-between mb-4">
                        <h4 className="fw-bold text-dark mb-0">
                            {viewOnly ? 'Chi tiết đăng ký' : (editData ? 'Chỉnh sửa đơn' : 'Đăng ký suất ăn')}
                        </h4>
                        <button onClick={toggle} className="btn btn-light rounded-circle border-0"><i className="ri-close-line fs-5"></i></button>
                    </div>

                    <div className="row g-5 flex-grow-1">
                        <div className="col-lg-7 d-flex flex-column">
                            {!editData && (
                                <div className="mb-4">
                                    <div className="d-flex gap-3">
                                        <div
                                            className={`flex-fill p-3 rounded-xl border-2 cursor-pointer transition-all ${registrationType === 'regular' ? 'border-primary bg-primary bg-opacity-10' : 'border-light'}`}
                                            onClick={() => !viewOnly && setRegistrationType('regular')}
                                        >
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="rounded-circle bg-white p-2 shadow-sm text-primary"><i className="ri-user-fill fs-4"></i></div>
                                                <div><div className="fw-bold">Suất thường</div><div className="small text-muted">Cá nhân (1 suất)</div></div>
                                            </div>
                                        </div>
                                        {userRole !== 'EMPLOYEE' && (
                                            <div
                                                className={`flex-fill p-3 rounded-xl border-2 cursor-pointer transition-all ${registrationType === 'guest' ? 'border-success bg-success bg-opacity-10' : 'border-light'}`}
                                                onClick={() => !viewOnly && setRegistrationType('guest')}
                                            >
                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="rounded-circle bg-white p-2 shadow-sm text-success"><i className="ri-group-fill fs-4"></i></div>
                                                    <div><div className="fw-bold">Suất khách</div><div className="small text-muted">Đặt nhiều suất</div></div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="mb-3">
                                <label className="d-block fw-medium text-secondary mb-2">
                                    Chọn ngày để xem thực đơn:
                                    <span className="text-primary fw-bold ms-1">
                                        {activeDateTab ? formatDateVN(activeDateTab) : '(Chưa chọn)'}
                                    </span>
                                </label>
                                {selectedDates.length > 0 ? (
                                    <>
                                        <div className="alert alert-info py-2 px-3 mb-2 small">
                                            <i className="ri-information-line me-1"></i>
                                            Click vào ngày bên dưới để xem thực đơn của ngày đó. Mỗi ngày có thực đơn riêng.
                                        </div>
                                        <div
                                            ref={scrollRef}
                                            className="d-flex gap-2 overflow-auto pb-2"
                                            style={{
                                                whiteSpace: 'nowrap',
                                                cursor: isDragging ? 'grabbing' : 'grab',
                                                userSelect: 'none'
                                            }}
                                            onMouseDown={handleMouseDown}
                                            onMouseLeave={handleMouseLeave}
                                            onMouseUp={handleMouseUp}
                                            onMouseMove={handleMouseMove}
                                        >
                                            {selectedDates.sort().map(date => {
                                                const menuCount = (menuByDate[date] || []).filter(d =>
                                                    d.type === (registrationType === 'regular' ? 'NORMAL' : 'SPECIAL')
                                                ).length;
                                                const isActive = activeDateTab === date;

                                                return (
                                                    <button
                                                        key={date}
                                                        type="button"
                                                        onClick={() => {
                                                            if (!isDragging) setActiveDateTab(date);
                                                        }}
                                                        className={`btn btn-sm rounded-pill px-3 py-2 fw-bold border transition-all ${isActive ? 'btn-primary shadow-lg' : 'btn-outline-primary'}`}
                                                        style={{
                                                            minWidth: '100px',
                                                            transform: isActive ? 'scale(1.05)' : 'scale(1)'
                                                        }}
                                                    >
                                                        <div className="d-flex flex-column align-items-center">
                                                            <span>{formatDateVN(date)}</span>
                                                            <small className={`${isActive ? 'text-white-50' : 'text-muted'}`}>
                                                                {menuCount} món
                                                            </small>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-muted small fst-italic">Vui lòng chọn ngày bên lịch để xem thực đơn</div>
                                )}
                            </div>

                            <div className="flex-grow-1 bg-light rounded-2xl p-3 border overflow-hidden d-flex flex-column" style={{ minHeight: '300px' }}>
                                {loading ? (
                                    <div className="m-auto text-center"><div className="spinner-border text-primary"></div><p className="small mt-2">Đang tải thực đơn...</p></div>
                                ) : !activeDateTab ? (
                                    <div className="m-auto text-muted text-center"><i className="ri-calendar-event-line fs-1 d-block mb-2 opacity-50"></i>Chọn ngày để xem món</div>
                                ) : currentMenuDishes.length === 0 ? (
                                    <div className="m-auto text-muted text-center">Chưa có thực đơn {registrationType === 'regular' ? 'thường' : 'khách'} cho ngày này</div>
                                ) : (
                                    <>
                                        {registrationType === 'guest' && (
                                            <input
                                                type="text"
                                                className="form-control rounded-pill border-0 shadow-sm mb-3"
                                                placeholder="Tìm món ăn..."
                                                value={dishSearch}
                                                onChange={e => setDishSearch(e.target.value)}
                                            />
                                        )}

                                        <div className="overflow-auto pe-2" style={{ flex: 1 }}>
                                            {currentMenuDishes.map((dish, idx) => {
                                                const selected = currentSelectedDishes.find(d => d.id === dish.id);
                                                return (
                                                    <div
                                                        key={`${dish.id}-${idx}`}
                                                        className={`d-flex align-items-center justify-content-between p-3 mb-2 rounded-xl border bg-white transition-all ${selected ? 'border-primary shadow-sm' : 'border-0'}`}
                                                        onClick={() => registrationType === 'guest' && toggleDish(dish)}
                                                        style={{ cursor: registrationType === 'guest' ? 'pointer' : 'default' }}
                                                    >
                                                        <div className="d-flex align-items-center gap-3">
                                                            <div className={`rounded-circle p-2 ${registrationType === 'regular' ? 'bg-orange-soft text-orange' : 'bg-green-soft text-green'}`}>
                                                                <i className="ri-restaurant-2-fill"></i>
                                                            </div>
                                                            <div>
                                                                <div className="fw-bold text-dark">{dish.dishName || dish.name}</div>
                                                                <div className="text-danger fw-bold small">{formatCurrency(dish.dishPrice || dish.price)}</div>
                                                            </div>
                                                        </div>

                                                        {registrationType === 'guest' && (
                                                            selected ? (
                                                                <div className="d-flex align-items-center gap-2" onClick={e => e.stopPropagation()}>
                                                                    <input
                                                                        type="number"
                                                                        className="form-control text-center fw-bold p-1"
                                                                        style={{ width: '50px', height: '30px' }}
                                                                        value={selected.quantity}
                                                                        onChange={e => updateDishQuantity(dish.id, e.target.value)}
                                                                    />
                                                                    <i className="ri-checkbox-circle-fill text-primary fs-3"></i>
                                                                </div>
                                                            ) : (
                                                                <div className="btn btn-sm btn-light rounded-circle"><i className="ri-add-line"></i></div>
                                                            )
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </>
                                )}
                            </div>

                            {registrationType === 'guest' && (
                                <div className="mt-3 d-flex justify-content-between align-items-center px-2">
                                    <span className="text-muted fw-medium">Tổng tiền dự kiến:</span>
                                    <span className="fs-4 fw-bold text-danger">{formatCurrency(grandTotal)}</span>
                                </div>
                            )}
                        </div>

                        <div className="col-lg-5 d-flex flex-column">
                            {!editData && (
                                <div className="mb-4">
                                    <label className="d-block fw-medium text-secondary mb-2">Chọn ngày đăng ký</label>
                                    {renderCalendar()}
                                </div>
                            )}

                            {(registrationType === 'guest' || editData) && (
                                <div className="mb-4">
                                    <label className="d-block fw-medium text-secondary mb-2">Số lượng suất ăn (Tổng)</label>
                                    <input
                                        type="number"
                                        className="form-control border-2 rounded-xl fw-bold text-center"
                                        style={{ height: '50px' }}
                                        value={quantity}
                                        onChange={e => setQuantity(e.target.value)}
                                        min="1"
                                    />
                                </div>
                            )}

                            <div className="flex-grow-1">
                                <label className="d-block fw-medium text-secondary mb-2">Ghi chú</label>
                                <textarea
                                    className="form-control border-2 rounded-xl h-100"
                                    placeholder="Ghi chú thêm (VD: Ăn nhạt, không hành...)"
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                ></textarea>
                            </div>
                        </div>
                    </div>

                    <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top">
                        <button type="button" onClick={toggle} className="btn btn-light rounded-pill px-4 fw-bold">Đóng</button>
                        {!viewOnly && (
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={selectedDates.length === 0}
                                className="btn btn-primary rounded-pill px-5 fw-bold shadow-sm d-flex align-items-center gap-2"
                            >
                                <i className="ri-check-double-line"></i>
                                <span>{editData ? 'Lưu thay đổi' : `Đăng ký (${selectedDates.length} ngày)`}</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default RegistrationModal;