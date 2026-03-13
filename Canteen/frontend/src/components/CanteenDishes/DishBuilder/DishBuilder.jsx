import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Form, FormGroup, Label, Input, Alert, Row, Col } from 'reactstrap';
import IngredientSelector from '../IngredientSelector/IngredientSelector';
import dishService from '../../../services/dishService';
import './DishBuilder.scss';

const DishBuilder = ({ isOpen, toggle, dish = null, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        type: 'NORMAL',
        category: 'mon-chinh',
        price: 0,
        icon: 'drumstick-bite',
        description: '',
        instruction: '',
        cookingTime: 0,
        servingSize: 4,
        ingredients: [],
        notes: ''
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (dish) {
                setFormData({
                    name: dish.name || '',
                    type: dish.type || 'NORMAL',
                    category: dish.category || 'mon-chinh',
                    price: dish.price || 0,
                    icon: dish.icon || 'drumstick-bite',
                    description: dish.description || '',
                    instruction: dish.instruction || dish.recipe || '',
                    cookingTime: dish.cookingTime || 0,
                    servingSize: dish.servingSize || 4,
                    ingredients: dish.ingredients ? JSON.parse(JSON.stringify(dish.ingredients)) : [],
                    notes: dish.notes || ''
                });
            } else {
                setFormData({
                    name: '',
                    type: 'NORMAL',
                    category: 'mon-chinh',
                    price: 0,
                    icon: 'drumstick-bite',
                    description: '',
                    instruction: '',
                    cookingTime: 0,
                    servingSize: 4,
                    ingredients: [],
                    notes: ''
                });
            }
            setErrors({});
        }
    }, [dish, isOpen]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
    };

    const handleIngredientsChange = (ingredients) => {
        setFormData(prev => ({ ...prev, ingredients }));
        if (ingredients.length > 0 && errors.ingredients) {
            setErrors(prev => ({ ...prev, ingredients: null }));
        }
    };

    const calculateTotalIngredientCost = () => {
        return (formData.ingredients || []).reduce((sum, ing) => {
            return sum + ((ing.price || 0) * (ing.quantity || 0));
        }, 0);
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name || formData.name.trim() === '') newErrors.name = 'Vui lòng nhập tên món ăn';
        if (!formData.category) newErrors.category = 'Vui lòng chọn danh mục';
        if (!formData.price || Number(formData.price) <= 0) newErrors.price = 'Giá bán không hợp lệ';

        if (!formData.ingredients || formData.ingredients.length === 0) {
            newErrors.ingredients = 'Cần ít nhất 1 nguyên liệu';
        } else if (formData.ingredients.some(ing => !ing.ingredientId || !ing.quantity)) {
            newErrors.ingredients = 'Vui lòng điền đủ tên và số lượng nguyên liệu';
        }

        const totalCost = calculateTotalIngredientCost();
        if (Number(formData.price) < totalCost) {
            newErrors.price = `Giá bán thấp hơn vốn (${totalCost.toLocaleString()}đ)`;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        try {
            const payload = {
                ...formData,
                price: Number(formData.price),
                cookingTime: Number(formData.cookingTime),
                servingSize: Number(formData.servingSize)
            };

            if (dish && dish.id) {
                await dishService.update(dish.id, payload);
            } else {
                await dishService.create(payload);
            }
            onSave();
            toggle();
        } catch (error) {
            setErrors({ submit: error.message });
        } finally {
            setLoading(false);
        }
    };

    const totalIngredientCost = calculateTotalIngredientCost();
    const isPriceValid = Number(formData.price) >= totalIngredientCost;

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="xl" className="dish-builder-modal">
            <Form onSubmit={handleSubmit}>
                <ModalHeader toggle={toggle} className={dish ? "bg-warning-subtle" : "bg-primary-subtle"}>
                    <i className={`fas ${dish ? 'fa-edit' : 'fa-plus-circle'} me-2`}></i>
                    <span className="fw-bold">{dish ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}</span>
                </ModalHeader>

                <ModalBody className="p-4">
                    {errors.submit && (
                        <Alert color="danger"><i className="fas fa-exclamation-triangle me-2"></i>{errors.submit}</Alert>
                    )}

                    <h6 className="text-primary border-bottom pb-2 mb-3">
                        <i className="fas fa-info-circle me-2"></i>Thông tin cơ bản
                    </h6>
                    <Row>
                        <Col md={8}>
                            <FormGroup>
                                <Label for="name" className="fw-bold">Tên món ăn <span className="text-danger">*</span></Label>
                                <Input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} invalid={!!errors.name} />
                                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                            </FormGroup>
                        </Col>
                        <Col md={4}>
                            <FormGroup>
                                <Label for="type" className="fw-bold">Loại món</Label>
                                <Input type="select" name="type" id="type" value={formData.type} onChange={handleInputChange}>
                                    <option value="NORMAL">Món thường</option>
                                    <option value="SPECIAL">Món đặc biệt</option>
                                </Input>
                            </FormGroup>
                        </Col>
                    </Row>
                    <Row>
                        <Col md={12}>
                            <FormGroup>
                                <Label for="category" className="fw-bold">Danh mục <span className="text-danger">*</span></Label>
                                <Input type="select" name="category" id="category" value={formData.category} onChange={handleInputChange} invalid={!!errors.category}>
                                    <option value="mon-chinh">Món chính</option>
                                    <option value="canh-sup">Canh/Súp</option>
                                    <option value="rau">Rau</option>
                                    <option value="trang-mieng">Tráng miệng</option>
                                    <option value="do-an-nhe">Đồ ăn nhẹ</option>
                                    <option value="com-my">Cơm/Mỳ</option>
                                    <option value="do-uong">Đồ uống</option>
                                    <option value="mon-au">Món Âu</option>
                                    <option value="mon-phu">Món Phụ</option>
                                </Input>
                                {errors.category && <div className="invalid-feedback">{errors.category}</div>}
                            </FormGroup>
                        </Col>
                    </Row>

                    <FormGroup>
                        <Label for="description" className="fw-bold">Mô tả ngắn</Label>
                        <Input type="textarea" name="description" id="description" rows="2" value={formData.description} onChange={handleInputChange} />
                    </FormGroup>

                    <FormGroup className="mt-3">
                        <Label for="instruction" className="fw-bold text-primary">
                            <i className="fas fa-book-open me-2"></i>Các bước thực hiện
                        </Label>
                        <Input
                            type="textarea"
                            name="instruction"
                            id="instruction"
                            rows="5"
                            value={formData.instruction || ''}
                            onChange={handleInputChange}
                            placeholder="Bước 1: Sơ chế...&#10;Bước 2: Nấu..."
                        />
                        {errors.instruction && <div className="invalid-feedback">{errors.instruction}</div>}
                    </FormGroup>

                    <h6 className="text-primary border-bottom pb-2 mt-4 mb-3">
                        <i className="fas fa-carrot me-2"></i>Thành phần nguyên liệu
                    </h6>
                    <IngredientSelector
                        selectedIngredients={formData.ingredients || []}
                        onChange={handleIngredientsChange}
                    />
                    {errors.ingredients && <Alert color="danger" className="mt-2 py-2">{errors.ingredients}</Alert>}

                    <h6 className="text-primary border-bottom pb-2 mt-4 mb-3">
                        <i className="fas fa-coins me-2"></i>Định giá & Khẩu phần
                    </h6>
                    <Row>
                        <Col md={6}>
                            <FormGroup>
                                <Label for="price" className="fw-bold">Giá bán (VNĐ) <span className="text-danger">*</span></Label>
                                <Input type="number" name="price" id="price" value={formData.price} onChange={handleInputChange} invalid={!!errors.price} min="0" step="1000" />
                                {errors.price && <div className="invalid-feedback">{errors.price}</div>}
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <div className={`p-3 rounded border ${isPriceValid ? 'bg-light' : 'bg-danger-subtle'}`}>
                                <div className="d-flex justify-content-between">
                                    <span>Vốn nguyên liệu:</span>
                                    <span className="fw-bold text-danger">{totalIngredientCost.toLocaleString()}đ</span>
                                </div>
                                <div className="d-flex justify-content-between mt-1">
                                    <span>Lợi nhuận dự kiến:</span>
                                    <span className={`fw-bold ${isPriceValid ? 'text-success' : 'text-danger'}`}>
                                        {(formData.price - totalIngredientCost).toLocaleString()}đ
                                    </span>
                                </div>
                            </div>
                        </Col>
                    </Row>

                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={toggle} disabled={loading}>Đóng</Button>
                    <Button color="primary" type="submit" disabled={loading}>
                        {loading ? 'Đang lưu...' : 'Lưu món ăn'}
                    </Button>
                </ModalFooter>
            </Form>
        </Modal>
    );
};

export default DishBuilder;