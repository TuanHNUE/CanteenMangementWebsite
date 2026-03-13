import React, { useState, useEffect } from 'react';
import { FormGroup, Label, ListGroup, ListGroupItem, Badge, Button, Alert, InputGroup, Input } from 'reactstrap';
import dishService from '../../../services/dishService';
import configService from '../../../services/configService';
import './NormalMenuSelector.scss';

const NormalMenuSelector = ({ selectedDishes = [], onChange, hideSelectedList = false }) => {
    const [availableDishes, setAvailableDishes] = useState([]);
    const [maxPrice, setMaxPrice] = useState(3500000);
    const [loading, setLoading] = useState(true);
    const [expectedServings, setExpectedServings] = useState(1);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (selectedDishes.length > 0) {
            const firstQuantity = selectedDishes[0].quantity;
            if (firstQuantity && firstQuantity > 0) {
                setExpectedServings(firstQuantity);
            }
        }
    }, [selectedDishes]);

    const loadData = async () => {
    try {
        setLoading(true);
        
        const dishesResponse = await dishService.getByType('NORMAL');
        console.log("=== DISHES RESPONSE ===", dishesResponse);
        
        const dishes = dishesResponse?.data || dishesResponse || [];
        console.log("=== DISHES EXTRACTED ===", dishes);
        
        if (Array.isArray(dishes)) {
            console.log("Setting availableDishes:", dishes.length);
            setAvailableDishes(dishes);
        }
        
        try {
    const orgRes = await configService.getMyOrg();
    console.log("=== ORG RES ===", orgRes);
    
    const orgId = orgRes.data?.id || orgRes.id;
    console.log("=== ORG ID ===", orgId);
    
    const settingsRes = await configService.getMealPriceConfig(orgId);
    console.log("=== SETTINGS RES ===", settingsRes);
    
    const settings = settingsRes.data || settingsRes;
    console.log("=== SETTINGS ===", settings);
    console.log("=== MAX PRICE ===", settings?.max_meal_price_per_day);
    
    if (settings?.maxMealPricePerDay) {
    setMaxPrice(Number(settings.maxMealPricePerDay));
}
} catch (e) {
    console.log("Config error:", e);
}
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        setLoading(false);
    }
};

    const isSelected = (dishId) => {
        return Array.isArray(selectedDishes) && selectedDishes.some(d => d.dishId == dishId);
    };

    const handleToggleDish = (dish) => {
        const currentSelected = Array.isArray(selectedDishes) ? selectedDishes : [];

        if (isSelected(dish.id)) {
            const updated = currentSelected.filter(d => d.dishId != dish.id);
            onChange(updated);
        } else {
            const newDish = {
                dishId: dish.id,
                dishName: dish.name,
                dishPrice: dish.price,
                quantity: expectedServings
            };
            onChange([...currentSelected, newDish]);
        }
    };

    const handleServingsChange = (value) => {
        const servings = parseInt(value) || 0;
        setExpectedServings(servings);

        const currentSelected = Array.isArray(selectedDishes) ? selectedDishes : [];
        const updated = currentSelected.map(d => ({
            ...d,
            quantity: servings
        }));
        onChange(updated);
    };

    const safeSelected = Array.isArray(selectedDishes) ? selectedDishes : [];
    const unitPrice = safeSelected.reduce((sum, d) => sum + parseInt(d.dishPrice || 0), 0);
    const totalMoney = unitPrice * expectedServings;
    const isPriceValid = unitPrice <= maxPrice;

    if (loading) {
        return (
            <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm text-success" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                </div>
            </div>
        );
    }

    const dishesList = Array.isArray(availableDishes) ? availableDishes : [];
    
    console.log("RENDER - dishesList:", dishesList.length, "items");

    return (
        <div className="normal-menu-selector">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="mb-0">
                    <i className="fas fa-utensils text-success me-2"></i>
                    Suất ăn tiêu chuẩn
                </h6>
                <Badge color="secondary" pill>
                    {safeSelected.length} món
                </Badge>
            </div>

            <div className={`price-summary p-3 rounded mb-3 ${isPriceValid ? 'valid' : 'invalid'}`}>
                <div className="row g-2">
                    <div className="col-12 d-flex justify-content-between">
                        <small className="text-muted">Giá cấu hình tối đa:</small>
                        <strong>{maxPrice.toLocaleString()}đ</strong>
                    </div>
                    <div className="col-12 d-flex justify-content-between">
                        <small className="text-muted">Đơn giá suất ăn:</small>
                        <strong className={isPriceValid ? 'text-success' : 'text-danger'}>
                            {unitPrice.toLocaleString()}đ
                        </strong>
                    </div>
                    <div className="col-12">
                        <hr className="my-2 opacity-25" />
                    </div>
                    <div className="col-12">
                        <InputGroup size="sm" className="mb-2">
                            <span className="input-group-text bg-transparent border-0 ps-0 text-muted">
                                Số suất dự kiến:
                            </span>
                            <Input
                                type="number"
                                min="1"
                                value={expectedServings}
                                onChange={(e) => handleServingsChange(e.target.value)}
                                className="text-end fw-bold text-primary"
                                style={{ maxWidth: '100px', marginLeft: 'auto' }}
                            />
                        </InputGroup>
                    </div>
                    <div className="col-12 d-flex justify-content-between align-items-center bg-white p-2 rounded border">
                        <small className="fw-bold text-dark">TỔNG THÀNH TIỀN:</small>
                        <strong className="fs-5 text-primary">
                            {totalMoney.toLocaleString()}đ
                        </strong>
                    </div>
                </div>

                {!isPriceValid && unitPrice > 0 && (
                    <Alert color="danger" className="mt-2 mb-0 py-2">
                        <small>
                            <i className="fas fa-exclamation-circle me-1"></i>
                            Đơn giá vượt quá giá cấu hình!
                        </small>
                    </Alert>
                )}
            </div>

            <FormGroup>
                <Label className="fw-bold">Chọn món ăn:</Label>
                <ListGroup className="dish-list">
                    {dishesList.map(dish => (
                        <ListGroupItem
                            key={dish.id}
                            className={`dish-item ${isSelected(dish.id) ? 'selected' : ''}`}
                            onClick={() => handleToggleDish(dish)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="d-flex align-items-center">
                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={isSelected(dish.id)}
                                        onChange={() => { }}
                                        style={{ cursor: 'pointer' }}
                                    />
                                </div>
                                <div className="flex-grow-1 ms-2">
                                    <div className="dish-name fw-bold">{dish.name}</div>
                                    <small className="text-muted">{dish.category || 'Món thường'}</small>
                                </div>
                                <div className="dish-price text-success fw-bold">
                                    {dish.price ? parseInt(dish.price).toLocaleString() : 0}đ
                                </div>
                            </div>
                        </ListGroupItem>
                    ))}
                </ListGroup>
            </FormGroup>

            {safeSelected.length > 0 && !hideSelectedList && (
                <div className="mt-3">
                    <Label className="fw-bold">Món đã chọn:</Label>
                    <ListGroup className="selected-dishes-list">
                        {safeSelected.map(dish => (
                            <ListGroupItem key={dish.dishId} className="selected-dish-item py-2 bg-light">
                                <div className="d-flex align-items-center justify-content-between">
                                    <div className="dish-name">{dish.dishName}</div>
                                    <small className="text-muted">
                                        {dish.dishPrice ? parseInt(dish.dishPrice).toLocaleString() : 0}đ
                                    </small>
                                </div>
                            </ListGroupItem>
                        ))}
                    </ListGroup>
                </div>
            )}

            {dishesList.length === 0 && (
                <div className="empty-state text-center py-4">
                    <i className="fas fa-info-circle fa-2x text-muted mb-2"></i>
                    <p className="text-muted mb-0">Chưa có món ăn thường nào</p>
                </div>
            )}
        </div>
    );
};

export default NormalMenuSelector;