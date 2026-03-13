import React, { useState, useEffect } from 'react';
import { FormGroup, Label, ListGroup, ListGroupItem, Badge, Button, Row, Col, InputGroup, Input } from 'reactstrap';
import dishService from '../../../services/dishService';
import './SpecialMenuSelector.scss';

const SpecialMenuSelector = ({ selectedDishes = [], onChange, hideSelectedList = false }) => {
    const [availableDishes, setAvailableDishes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const dishes = await dishService.getByType('SPECIAL');

            if (Array.isArray(dishes)) {
                setAvailableDishes(dishes);
            } else if (dishes && Array.isArray(dishes.data)) {
                setAvailableDishes(dishes.data);
            } else {
                console.warn('API returned non-array data for SPECIAL dishes:', dishes);
                setAvailableDishes([]);
            }
        } catch (error) {
            console.error('Error loading special dishes:', error);
            setAvailableDishes([]); 
        } finally {
            setLoading(false);
        }
    };

    const isSelected = (dishId) => {
        return Array.isArray(selectedDishes) && selectedDishes.some(d => d.dishId === dishId);
    };

    const handleToggleDish = (dish) => {
        const currentSelected = Array.isArray(selectedDishes) ? selectedDishes : [];

        if (isSelected(dish.id)) {
            const updated = currentSelected.filter(d => d.dishId !== dish.id);
            onChange(updated);
        } else {
            const newDish = {
                dishId: dish.id,
                dishName: dish.name,
                dishPrice: dish.price,
                quantity: 1
            };
            onChange([...currentSelected, newDish]);
        }
    };

    const handleQuantityChange = (dishId, quantity) => {
        const currentSelected = Array.isArray(selectedDishes) ? selectedDishes : [];
        const updated = currentSelected.map(d =>
            d.dishId === dishId ? { ...d, quantity: parseInt(quantity) || 0 } : d
        );
        onChange(updated);
    };

    const handleRemoveDish = (dishId) => {
        const currentSelected = Array.isArray(selectedDishes) ? selectedDishes : [];
        const updated = currentSelected.filter(d => d.dishId !== dishId);
        onChange(updated);
    };

    const calculateDishTotal = (dish) => {
        return (dish.dishPrice || 0) * (dish.quantity || 0);
    };

    const safeSelected = Array.isArray(selectedDishes) ? selectedDishes : [];
    const totalRevenue = safeSelected.reduce((sum, d) => sum + calculateDishTotal(d), 0);

    if (loading) {
        return (
            <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm text-warning" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                </div>
            </div>
        );
    }

    const dishesList = Array.isArray(availableDishes) ? availableDishes : [];

    return (
        <div className="special-menu-selector">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="mb-0">
                    <i className="fas fa-star text-warning me-2"></i>
                    Món đặc biệt
                </h6>
                <Badge color="warning" pill>
                    {safeSelected.length} món
                </Badge>
            </div>

            <FormGroup>
                <Label className="fw-bold">Chọn món đặc biệt:</Label>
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
                                    <small className="text-muted">{dish.category || 'Món đặc biệt'}</small>
                                </div>
                                <div className="dish-price text-warning fw-bold">
                                    {dish.price ? dish.price.toLocaleString() : 0}đ
                                </div>
                            </div>
                        </ListGroupItem>
                    ))}
                </ListGroup>
            </FormGroup>

            {!hideSelectedList && safeSelected.length > 0 && (
                <div className="mt-3">
                    <Label className="fw-bold">Món đặc biệt đã chọn:</Label>
                    <div className="selected-dishes">
                        {safeSelected.map(dish => (
                            <div key={dish.dishId} className="special-dish-card p-3 mb-2 border rounded bg-white shadow-sm">
                                <Row className="align-items-center mb-2">
                                    <Col>
                                        <div className="d-flex align-items-center">
                                            <div className="dish-icon me-2">
                                                <i className="fas fa-fish text-primary"></i>
                                            </div>
                                            <div>
                                                <div className="fw-bold">{dish.dishName}</div>
                                                <small className="text-muted">Món đặc biệt</small>
                                            </div>
                                        </div>
                                    </Col>
                                    <Col xs="auto">
                                        <Button
                                            color="danger"
                                            size="sm"
                                            outline
                                            onClick={() => handleRemoveDish(dish.dishId)}
                                            className="border-0"
                                        >
                                            <i className="fas fa-trash"></i>
                                        </Button>
                                    </Col>
                                </Row>
                                <Row className="align-items-center">
                                    <Col md={6}>
                                        <div className="mb-2">
                                            <small className="text-muted d-block">Số suất:</small>
                                            <InputGroup size="sm">
                                                <Input
                                                    type="number"
                                                    value={dish.quantity}
                                                    onChange={(e) => handleQuantityChange(dish.dishId, e.target.value)}
                                                    min="0"
                                                    placeholder="0"
                                                    className="text-center fw-bold"
                                                />
                                                <span className="input-group-text">suất</span>
                                            </InputGroup>
                                        </div>
                                    </Col>
                                    <Col md={6} className="text-end">
                                        <div>
                                            <small className="text-muted d-block">Đơn giá:</small>
                                            <div className="text-warning fw-bold">
                                                {dish.dishPrice ? dish.dishPrice.toLocaleString() : 0}đ
                                            </div>
                                        </div>
                                    </Col>
                                </Row>
                                <div className="total-section pt-2 border-top mt-2">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <small className="text-muted">Tổng tiền:</small>
                                        <strong className="text-primary fs-5">
                                            {calculateDishTotal(dish).toLocaleString()}đ
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="total-revenue p-3 rounded bg-warning bg-opacity-10 border border-warning mt-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <strong>Tổng doanh thu món đặc biệt:</strong>
                            <strong className="text-warning fs-4">
                                {totalRevenue.toLocaleString()}đ
                            </strong>
                        </div>
                    </div>
                </div>
            )}

            {dishesList.length === 0 && (
                <div className="empty-state text-center py-4">
                    <i className="fas fa-info-circle fa-2x text-muted mb-2"></i>
                    <p className="text-muted mb-0">Chưa có món ăn đặc biệt nào</p>
                </div>
            )}
        </div>
    );
};

export default SpecialMenuSelector;