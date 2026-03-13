import React, { useState } from 'react';
import { Card, CardBody, Row, Col, Badge, Button, ButtonGroup } from 'reactstrap';
import './DishTable.scss';

const DishTable = ({ dishes = [], onEdit, onDelete, onView }) => {
    const [filter, setFilter] = useState('ALL'); // ALL, NORMAL, SPECIAL

    const getCategoryBadge = (category) => {
        const badges = {
            'mon-chinh': { color: 'danger', text: 'Món chính' },
            'canh-sup': { color: 'warning', text: 'Canh/Súp' },
            'rau': { color: 'success', text: 'Rau' },
            'trang-mieng': { color: 'info', text: 'Tráng miệng' },
            'do-an-nhe': { color: 'secondary', text: 'Đồ ăn nhẹ' }
        };
        const badge = badges[category] || { color: 'secondary', text: category };
        return <Badge color={badge.color} className="category-badge">{badge.text}</Badge>;
    };

    const getTypeBadge = (type) => {
        return type === 'SPECIAL' ? (
            <Badge color="primary" className="type-badge">
                <i className="fas fa-star me-1"></i>
                Đặc biệt
            </Badge>
        ) : (
            <Badge color="secondary" className="type-badge">
                Thường
            </Badge>
        );
    };

    const getIconColor = (category) => {
        const colors = {
            'mon-chinh': 'text-danger',
            'canh-sup': 'text-warning',
            'rau': 'text-success',
            'trang-mieng': 'text-info',
            'do-an-nhe': 'text-secondary'
        };
        return colors[category] || 'text-secondary';
    };

    const filteredDishes = dishes.filter(dish => {
        if (filter === 'ALL') return true;
        return dish.type === filter;
    });

    const calculateTotalIngredientCost = (ingredients) => {
        return ingredients.reduce((sum, ing) => sum + (ing.price * ing.quantity), 0);
    };

    if (dishes.length === 0) {
        return (
            <div className="empty-state text-center py-5">
                <i className="fas fa-utensils fa-4x text-muted mb-3"></i>
                <h5 className="text-muted">Chưa có món ăn nào</h5>
                <p className="text-muted">Bấm nút "Thêm món ăn" để tạo món ăn mới</p>
            </div>
        );
    }

    return (
        <div className="dish-table">
            <div className="mb-4">
                <ButtonGroup>
                    <Button
                        color={filter === 'ALL' ? 'primary' : 'outline-primary'}
                        onClick={() => setFilter('ALL')}
                        size="sm"
                    >
                        Tất cả ({dishes.length})
                    </Button>
                    <Button
                        color={filter === 'NORMAL' ? 'secondary' : 'outline-secondary'}
                        onClick={() => setFilter('NORMAL')}
                        size="sm"
                    >
                        Món thường ({dishes.filter(d => d.type === 'NORMAL').length})
                    </Button>
                    <Button
                        color={filter === 'SPECIAL' ? 'primary' : 'outline-primary'}
                        onClick={() => setFilter('SPECIAL')}
                        size="sm"
                    >
                        <i className="fas fa-star me-1"></i>
                        Món đặc biệt ({dishes.filter(d => d.type === 'SPECIAL').length})
                    </Button>
                </ButtonGroup>
            </div>

            <Row>
                {filteredDishes.map(dish => {
                    const totalCost = calculateTotalIngredientCost(dish.ingredients || []);
                    return (
                        <Col key={dish.id} lg={4} md={6} className="mb-4">
                            <Card className="dish-card h-100 shadow-sm">
                                <div className={`dish-icon-header bg-gradient-${dish.type === 'SPECIAL' ? 'primary' : 'secondary'}`}>
                                    <i className={`fas fa-${dish.icon} text-white fa-3x`}></i>
                                </div>
                                <CardBody>
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <h5 className="dish-name mb-1">{dish.name}</h5>
                                        {getTypeBadge(dish.type)}
                                    </div>

                                    <div className="mb-3">
                                        {getCategoryBadge(dish.category)}
                                    </div>

                                    <div className="mb-3">
                                        <small className="text-muted d-block mb-1">Nguyên liệu:</small>
                                        <ul className="ingredient-list">
                                            {(dish.ingredients || []).slice(0, 3).map((ing, idx) => (
                                                <li key={idx} className="small">
                                                    {ing.ingredientName}: {ing.quantity} {ing.unit}
                                                </li>
                                            ))}
                                            {(dish.ingredients || []).length > 3 && (
                                                <li className="small text-muted">
                                                    +{(dish.ingredients || []).length - 3} nguyên liệu khác
                                                </li>
                                            )}
                                        </ul>
                                    </div>

                                    {dish.recipe && (
                                        <div className="recipe-preview p-2 bg-light rounded mb-3">
                                            <small className="text-muted">
                                                <i className="fas fa-book-open me-1"></i>
                                                {dish.recipe.substring(0, 60)}
                                                {dish.recipe.length > 60 ? '...' : ''}
                                            </small>
                                        </div>
                                    )}

                                    <div className="price-section">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <small className="text-muted">Chi phí NVL:</small>
                                            <span className="fw-bold text-primary">{totalCost.toLocaleString()}đ</span>
                                        </div>
                                        <div className="d-flex justify-content-between align-items-center">
                                            <small className="text-muted">Giá bán:</small>
                                            <span className="fw-bold text-success fs-5">{dish.price.toLocaleString()}đ</span>
                                        </div>
                                    </div>

                                    <hr className="my-3" />

                                    <div className="d-flex justify-content-between">
                                        <Button
                                            color="info"
                                            size="sm"
                                            outline
                                            onClick={() => onView && onView(dish)}
                                        >
                                            <i className="fas fa-eye"></i>
                                        </Button>
                                        <Button
                                            color="warning"
                                            size="sm"
                                            outline
                                            onClick={() => onEdit && onEdit(dish)}
                                        >
                                            <i className="fas fa-edit"></i>
                                        </Button>
                                        <Button
                                            color="danger"
                                            size="sm"
                                            outline
                                            onClick={() => onDelete && onDelete(dish)}
                                        >
                                            <i className="fas fa-trash"></i>
                                        </Button>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                    );
                })}
            </Row>

            {filteredDishes.length === 0 && (
                <div className="text-center py-5">
                    <i className="fas fa-filter fa-3x text-muted mb-3"></i>
                    <h5 className="text-muted">Không tìm thấy món ăn phù hợp</h5>
                </div>
            )}
        </div>
    );
};

export default DishTable;
