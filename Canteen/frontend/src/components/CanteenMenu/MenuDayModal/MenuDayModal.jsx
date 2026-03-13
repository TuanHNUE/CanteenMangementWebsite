import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Alert, Row, Col, Card, CardBody } from 'reactstrap';
import NormalMenuSelector from '../NormalMenuSelector/NormalMenuSelector';
import SpecialMenuSelector from '../SpecialMenuSelector/SpecialMenuSelector';
import menuService from '../../../services/menuService';
import configService from '../../../services/configService';
import './MenuDayModal.scss';

const MenuDayModal = ({ isOpen, toggle, selectedDate, menu = null, onSave, specialOnly = false }) => {
    const [normalMenu, setNormalMenu] = useState([]);
    const [specialMenu, setSpecialMenu] = useState([]);
    const [maxPrice, setMaxPrice] = useState(35000);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const weekdayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

    useEffect(() => {
        loadConfig();
    }, []);

    useEffect(() => {
        if (menu) {
            setNormalMenu((menu.normalMenu || []).map(normalizeDish));
            setSpecialMenu((menu.specialMenu || []).map(normalizeDish));
        } else {
            setNormalMenu([]);
            setSpecialMenu([]);
        }
        setErrors({});
    }, [menu, isOpen]);

    const loadConfig = async () => {
    try {
        const orgRes = await configService.getMyOrg();
        const orgId = orgRes.data?.id || orgRes.id;
        const settingsRes = await configService.getMealPriceConfig(orgId);
        const settings = settingsRes.data || settingsRes;
        if (settings?.maxMealPricePerDay) {
            setMaxPrice(Number(settings.maxMealPricePerDay));
        }
    } catch (error) {
        console.error('Error loading config:', error);
    }
};

    const normalizeDish = (dish) => {
        return {
            dishId: dish.dishId || dish.id,
            dishName: dish.dishName || dish.name,
            dishPrice: Number(dish.dishPrice !== undefined ? dish.dishPrice : dish.price || 0),
            quantity: Number(dish.quantity || 1),
            image_url: dish.image_url || dish.image
        };
    };

    const formatDate = (date) => {
        if (!date) return '';
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const getDateForApi = (date) => {
        if (!date) return '';
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const calculateNormalUnitPrice = () => {
        return normalMenu.reduce((sum, d) => sum + d.dishPrice, 0);
    };

    const calculateTotalBookings = () => {
        const normalServings = normalMenu.length > 0 ? (normalMenu[0].quantity || 0) : 0;
        const specialServings = specialMenu.reduce((sum, d) => sum + (d.quantity || 0), 0);
        return normalServings + specialServings;
    };

    const validateForm = () => {
        const newErrors = {};
        if (!specialOnly) {
            if (normalMenu.length === 0) {
                newErrors.normalMenu = 'Vui lòng chọn ít nhất một món cho thực đơn thường';
            }

            const unitPrice = calculateNormalUnitPrice();
            if (unitPrice > maxPrice) {
                newErrors.normalMenu = `Đơn giá thực đơn thường (${unitPrice.toLocaleString()}đ) vượt quá giá cấu hình (${maxPrice.toLocaleString()}đ)`;
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const [isBulkMode, setIsBulkMode] = useState(false);
    const [bulkStartDate, setBulkStartDate] = useState(new Date());
    const [bulkEndDate, setBulkEndDate] = useState(new Date());

    useEffect(() => {
        if (selectedDate) {
            setBulkStartDate(selectedDate);
            setBulkEndDate(selectedDate);
        }
    }, [selectedDate, isOpen]);

    useEffect(() => {
        // Reset when opening
        if (isOpen && !menu) {
            setIsBulkMode(false);
        }
    }, [isOpen, menu]);

    const handleBulkDateChange = (type, value) => {
        const date = new Date(value);
        if (type === 'start') setBulkStartDate(date);
        else setBulkEndDate(date);
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            const baseMenuData = {
                normalMenu: normalMenu,
                specialMenu: specialMenu
            };

            if (isBulkMode && !menu) {
                const start = new Date(bulkStartDate);
                const end = new Date(bulkEndDate);

                if (start > end) {
                    throw new Error("Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc");
                }

                const promises = [];
                for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                    const dateStr = getDateForApi(new Date(d));

                    const singleDayData = {
                        ...baseMenuData,
                        date: dateStr
                    };

                    promises.push(menuService.create(singleDayData, maxPrice));
                }

                await Promise.all(promises);
            } else {
                const menuData = {
                    ...baseMenuData,
                    date: getDateForApi(selectedDate)
                };

                if (menu && menu.id) {
                    await menuService.update(menu.id, menuData);
                } else {
                    await menuService.create(menuData, maxPrice);
                }
            }

            onSave && onSave();
            toggle();
        } catch (error) {
            console.error("Submit Error:", error);
            const serverError = error.response?.data?.error?.message;
            setErrors({ submit: serverError || error.message });
        } finally {
            setLoading(false);
        }
    };

    const normalUnitPrice = calculateNormalUnitPrice();
    const isPriceValid = normalUnitPrice <= maxPrice;

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="xl" className="menu-day-modal">
            <ModalHeader toggle={toggle} className="bg-gradient-primary text-white">
                <i className="fas fa-calendar-alt me-2"></i>
                {specialOnly ? 'Thêm món đặc biệt' : (menu ? 'Chỉnh sửa thực đơn' : 'Tạo thực đơn mới')}
            </ModalHeader>

            <ModalBody>
                {errors.submit && (
                    <Alert color="danger">
                        <i className="fas fa-exclamation-circle me-2"></i>
                        {errors.submit}
                    </Alert>
                )}

                {!specialOnly && !menu && (
                    <div className="d-flex justify-content-end mb-2">
                        <div className="form-check form-switch cursor-pointer">
                            <input
                                className="form-check-input cursor-pointer"
                                type="checkbox"
                                role="switch"
                                id="bulkModeSwitch"
                                checked={isBulkMode}
                                onChange={(e) => setIsBulkMode(e.target.checked)}
                            />
                            <label className="form-check-label fw-bold cursor-pointer" htmlFor="bulkModeSwitch">
                                Áp dụng cho nhiều ngày
                            </label>
                        </div>
                    </div>
                )}

                {isBulkMode && !menu && !specialOnly ? (
                    <div className="bulk-date-selector p-4 rounded mb-4 bg-light border">
                        <Row className="align-items-center">
                            <Col md={5}>
                                <label className="form-label fw-bold">Từ ngày</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={getDateForApi(bulkStartDate)}
                                    onChange={(e) => handleBulkDateChange('start', e.target.value)}
                                />
                            </Col>
                            <Col md={2} className="text-center">
                                <i className="fas fa-arrow-right text-muted mt-4"></i>
                            </Col>
                            <Col md={5}>
                                <label className="form-label fw-bold">Đến ngày</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={getDateForApi(bulkEndDate)}
                                    onChange={(e) => handleBulkDateChange('end', e.target.value)}
                                />
                            </Col>
                        </Row>
                    </div>
                ) : (
                    <div className="selected-date-banner p-4 rounded mb-4">
                        <div className="row align-items-center">
                            <div className="col">
                                <p className="mb-1 text-white-50 small">Thực đơn ngày</p>
                                <h3 className="mb-1 text-white">{formatDate(selectedDate)}</h3>
                                <p className="mb-0 text-white-50 small">{weekdayNames[selectedDate?.getDay()]}</p>
                            </div>
                            <div className="col-auto">
                                <div className="icon-wrapper">
                                    <i className="fas fa-calendar-day fa-3x text-white opacity-25"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {specialOnly ? (
                    <Row>
                        <Col lg={6} className="mb-4">
                            <Card className="h-100 border-warning border-2">
                                <CardBody>
                                    <SpecialMenuSelector
                                        selectedDishes={specialMenu}
                                        onChange={(newDishes) => {
                                            setSpecialMenu(newDishes.map(normalizeDish));
                                        }}
                                        hideSelectedList={true}
                                    />
                                </CardBody>
                            </Card>
                        </Col>
                        <Col lg={6} className="mb-4">
                            <Card className="h-100 border-primary border-2 bg-light">
                                <CardBody>
                                    <div className="selected-special-list-container" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                                        {specialMenu.map(dish => (
                                            <div key={dish.dishId} className="bg-white p-3 mb-2 rounded shadow-sm border">
                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                    <div>
                                                        <div className="fw-bold">{dish.dishName}</div>
                                                        <small className="text-muted">{dish.dishPrice.toLocaleString()}đ</small>
                                                    </div>
                                                    <Button
                                                        color="danger" size="sm" outline className="border-0 p-1"
                                                        onClick={() => {
                                                            const updated = specialMenu.filter(d => d.dishId !== dish.dishId);
                                                            setSpecialMenu(updated);
                                                        }}
                                                    >
                                                        <img src="/xoa.png" alt="Xóa" style={{ width: '16px', height: '16px' }} />
                                                    </Button>
                                                </div>
                                                <div className="d-flex align-items-center mt-2">
                                                    <small className="me-2 text-muted text-nowrap">Số suất:</small>
                                                    <input
                                                        type="number" className="form-control form-control-sm" min="0"
                                                        value={dish.quantity || 0}
                                                        onChange={(e) => {
                                                            const updated = specialMenu.map(d =>
                                                                d.dishId === dish.dishId ? { ...d, quantity: parseInt(e.target.value) || 0 } : d
                                                            );
                                                            setSpecialMenu(updated);
                                                        }}
                                                    />
                                                </div>
                                                <div className="text-end mt-2 pt-2 border-top">
                                                    <strong className="text-primary">{(dish.dishPrice * (dish.quantity || 0)).toLocaleString()}đ</strong>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                ) : (
                    <>
                        <Row className="mb-4">
                            <Col lg={6}>
                                <Card className="h-100 border-success border-2">
                                    <CardBody>
                                        <NormalMenuSelector
                                            selectedDishes={normalMenu}
                                            onChange={(newDishes) => {
                                                setNormalMenu(newDishes.map(normalizeDish));
                                            }}
                                            hideSelectedList={true}
                                        />
                                        {errors.normalMenu && (
                                            <Alert color="danger" className="mt-3 mb-0">
                                                <i className="fas fa-exclamation-triangle me-2"></i>
                                                {errors.normalMenu}
                                            </Alert>
                                        )}
                                    </CardBody>
                                </Card>
                            </Col>
                            <Col lg={6}>
                                <Card className="h-100 border-primary border-2 bg-light">
                                    <CardBody>
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <h6 className="mb-0 fw-bold text-success">
                                                <img src="/monthuong.png" alt="Món thường" style={{ width: '24px', height: '24px', marginRight: '8px' }} />
                                                Món tiêu chuẩn đã chọn
                                            </h6>
                                            <span className="badge bg-success rounded-pill">{normalMenu.length} món</span>
                                        </div>

                                        {normalMenu.length > 0 ? (
                                            <div className="selected-list-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                                {normalMenu.map((dish, index) => (
                                                    <div key={index} className="d-flex justify-content-between align-items-center p-2 mb-2 bg-white rounded shadow-sm border">
                                                        <div>
                                                            <div className="fw-medium">{dish.dishName}</div>
                                                            <small className="text-muted">{dish.dishPrice.toLocaleString()}đ</small>
                                                        </div>
                                                        <Button
                                                            color="danger" outline size="sm" className="border-0"
                                                            onClick={() => {
                                                                const updated = normalMenu.filter(d => d.dishId !== dish.dishId);
                                                                setNormalMenu(updated);
                                                            }}
                                                        >
                                                            <img src="/xoa.png" alt="Xóa" style={{ width: '16px', height: '16px' }} />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-5 text-muted opacity-50">
                                                <i className="fas fa-utensils fa-3x mb-2"></i>
                                                <p>Chưa chọn món tiêu chuẩn</p>
                                            </div>
                                        )}
                                    </CardBody>
                                </Card>
                            </Col>
                        </Row>

                        <Row className="mb-4">
                            <Col lg={6}>
                                <Card className="h-100 border-warning border-2">
                                    <CardBody>
                                        <SpecialMenuSelector
                                            selectedDishes={specialMenu}
                                            onChange={(newDishes) => {

                                                setSpecialMenu(newDishes.map(normalizeDish));
                                            }}
                                            hideSelectedList={true}
                                        />
                                    </CardBody>
                                </Card>
                            </Col>
                            <Col lg={6}>
                                <Card className="h-100 border-primary border-2 bg-light">
                                    <CardBody>

                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <h6 className="mb-0 fw-bold text-warning">
                                                <img src="/mondacbiet.png" alt="Món đặc biệt" style={{ width: '24px', height: '24px', marginRight: '8px' }} />
                                                Món đặc biệt đã chọn
                                            </h6>
                                            <span className="badge bg-warning text-dark rounded-pill">{specialMenu.length} món</span>
                                        </div>

                                        <div className="selected-special-list-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                            {specialMenu.map(dish => (
                                                <div key={dish.dishId} className="bg-white p-3 mb-2 rounded shadow-sm border">
                                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                                        <div>
                                                            <div className="fw-bold">{dish.dishName}</div>
                                                            <small className="text-muted">{dish.dishPrice.toLocaleString()}đ</small>
                                                        </div>
                                                        <Button
                                                            color="danger" size="sm" outline className="border-0 p-1"
                                                            onClick={() => {
                                                                const updated = specialMenu.filter(d => d.dishId !== dish.dishId);
                                                                setSpecialMenu(updated);
                                                            }}
                                                        >
                                                            <img src="/xoa.png" alt="Xóa" style={{ width: '16px', height: '16px' }} />
                                                        </Button>
                                                    </div>
                                                    <div className="d-flex align-items-center mt-2">
                                                        <small className="me-2 text-muted text-nowrap">Số suất:</small>
                                                        <input
                                                            type="number" className="form-control form-control-sm" min="0"
                                                            value={dish.quantity || 0}
                                                            onChange={(e) => {
                                                                const updated = specialMenu.map(d =>
                                                                    d.dishId === dish.dishId ? { ...d, quantity: parseInt(e.target.value) || 0 } : d
                                                                );
                                                                setSpecialMenu(updated);
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="text-end mt-2 pt-2 border-top">
                                                        <strong className="text-primary">{(dish.dishPrice * (dish.quantity || 0)).toLocaleString()}đ</strong>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardBody>
                                </Card>
                            </Col>
                        </Row>
                    </>
                )}
            </ModalBody>

            <ModalFooter>
                <Button color="secondary" onClick={toggle} disabled={loading}>
                    <i className="fas fa-times me-1"></i>
                    Hủy
                </Button>
                <Button
                    color="primary"
                    onClick={handleSubmit}
                    disabled={loading || (!specialOnly && (!isPriceValid || normalMenu.length === 0))}
                >
                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-1"></span>
                            Đang lưu...
                        </>
                    ) : (
                        <>
                            <i className="fas fa-save me-1"></i>
                            {specialOnly ? 'Thêm món' : (menu ? 'Cập nhật thực đơn' : 'Tạo thực đơn')}
                        </>
                    )}
                </Button>
            </ModalFooter>
        </Modal>
    );
};

export default MenuDayModal;