import React, { useState, useEffect } from 'react';
import { Table, Button, Input } from 'reactstrap';
import ingredientService from '../../../services/ingredientService';
import uomService from '../../../services/uomService';
import IngredientSelectionModal from './IngredientSelectionModal';
import './IngredientSelector.scss';

const IngredientSelector = ({ selectedIngredients = [], onChange }) => {
    const [availableIngredients, setAvailableIngredients] = useState([]);
    const [uomList, setUomList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [ingredientsData, uomsData] = await Promise.all([
                ingredientService.getAll(),
                uomService.list().catch(() => [])
            ]);

            if (Array.isArray(ingredientsData)) {
                setAvailableIngredients(ingredientsData);
            } else if (ingredientsData && Array.isArray(ingredientsData.data)) {
                setAvailableIngredients(ingredientsData.data);
            } else {
                console.warn('API returned non-array data:', ingredientsData);
                setAvailableIngredients([]);
            }

            if (Array.isArray(uomsData)) {
                setUomList(uomsData);
            } else if (uomsData && Array.isArray(uomsData.data)) {
                setUomList(uomsData.data);
            } else {
                setUomList([]);
            }
        } catch (error) {
            console.error('Error loading data:', error);
            setAvailableIngredients([]);
            setUomList([]);
        } finally {
            setLoading(false);
        }
    };

    const getUomCode = (uomId) => {
        if (!uomId) return '';
        const uom = uomList.find(u => u.id === uomId);
        return uom ? uom.code : '';
    };

    const toggleModal = () => setModalOpen(!modalOpen);

    const handleIngredientsSelected = (newIngredients) => {
        const currentIngredients = Array.isArray(selectedIngredients) ? selectedIngredients : [];

        const ingredientsToAdd = newIngredients.map(ing => {
            const uomCode = getUomCode(ing.uomId);
            return {
                ingredientId: ing.id,
                ingredientName: ing.name,
                quantity: 0,
                unit: uomCode,
                uomId: ing.uomId,
                price: ing.price || 0
            };
        });

        onChange([...currentIngredients, ...ingredientsToAdd]);
    };

    const handleRemoveIngredient = (index) => {
        const currentIngredients = Array.isArray(selectedIngredients) ? selectedIngredients : [];
        const updated = currentIngredients.filter((_, i) => i !== index);
        onChange(updated);
    };

    const handleQuantityChange = (index, value) => {
        const currentIngredients = Array.isArray(selectedIngredients) ? selectedIngredients : [];
        const updated = [...currentIngredients];

        updated[index] = {
            ...updated[index],
            quantity: value
        };

        onChange(updated);
    };

    const calculateTotal = (ingredient) => {
        return (ingredient.price || 0) * (ingredient.quantity || 0);
    };

    const calculateGrandTotal = () => {
        const currentIngredients = Array.isArray(selectedIngredients) ? selectedIngredients : [];
        return currentIngredients.reduce((sum, ing) => sum + calculateTotal(ing), 0);
    };

    if (loading) {
        return (
            <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                </div>
            </div>
        );
    }

    const ingredientsList = Array.isArray(selectedIngredients) ? selectedIngredients : [];
    const selectedIds = ingredientsList.map(ing => ing.ingredientId || ing.id);

    return (
        <div className="ingredient-selector">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">
                    <i className="fas fa-shopping-basket text-success me-2"></i>
                    Nguyên liệu
                </h5>
                <Button
                    color="success"
                    size="sm"
                    outline
                    onClick={toggleModal}
                >
                    <i className="fas fa-plus me-1"></i>
                    Thêm nguyên liệu
                </Button>
            </div>

            {ingredientsList.length === 0 ? (
                <div className="empty-state text-center py-4 text-muted">
                    <i className="fas fa-info-circle fa-2x mb-2"></i>
                    <p className="mb-0">Chưa có nguyên liệu nào. Bấm "Thêm nguyên liệu" để chọn từ danh sách.</p>
                </div>
            ) : (
                <>
                    <div className="table-responsive">
                        <Table bordered hover size="sm" className="ingredient-table">
                            <thead className="table-light">
                                <tr>
                                    <th style={{ width: '40%' }}>Nguyên liệu</th>
                                    <th style={{ width: '20%' }}>Số lượng</th>
                                    <th style={{ width: '15%' }}>Đơn vị</th>
                                    <th style={{ width: '20%' }} className="text-end">Thành tiền</th>
                                    <th style={{ width: '5%' }} className="text-center"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {ingredientsList.map((ingredient, index) => (
                                    <tr key={index}>
                                        <td>
                                            <span className="fw-medium text-primary">
                                                {ingredient.ingredientName || ingredient.name || 'Unknown'}
                                            </span>
                                        </td>
                                        <td>
                                            <Input
                                                type="number"
                                                bsSize="sm"
                                                value={ingredient.quantity || ''}
                                                onChange={(e) => handleQuantityChange(index, parseFloat(e.target.value) || 0)}
                                                min="0"
                                                step="0.01"
                                                placeholder="0"
                                                required
                                            />
                                        </td>
                                        <td>
                                            <span className="text-muted small">
                                                {ingredient.unit || ingredient.uom || getUomCode(ingredient.uomId)}
                                            </span>
                                        </td>
                                        <td className="text-end">
                                            <strong className="text-success">
                                                {calculateTotal(ingredient).toLocaleString()}đ
                                            </strong>
                                        </td>
                                        <td className="text-center">
                                            <Button
                                                color="danger"
                                                outline
                                                size="sm"
                                                onClick={() => handleRemoveIngredient(index)}
                                                title="Xóa"
                                            >
                                                <i className="ri-delete-bin-line"></i>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="table-light">
                                <tr>
                                    <td colSpan="3" className="text-end">
                                        <strong>Tổng chi phí nguyên liệu:</strong>
                                    </td>
                                    <td className="text-end">
                                        <strong className="text-success fs-5">
                                            {calculateGrandTotal().toLocaleString()}đ
                                        </strong>
                                    </td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </Table>
                    </div>
                </>
            )}

            <IngredientSelectionModal
                isOpen={modalOpen}
                toggle={toggleModal}
                ingredients={availableIngredients}
                uoms={uomList}
                onSelect={handleIngredientsSelected}
                existingIngredientIds={selectedIds}
            />
        </div>
    );
};

export default IngredientSelector;