import React, { useState, useEffect, useMemo } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Input, Table, Badge } from 'reactstrap';

const IngredientSelectionModal = ({
    isOpen,
    toggle,
    ingredients = [],
    uoms = [],
    onSelect,
    existingIngredientIds = []
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        if (isOpen) {
            setSelectedIds([]);
            setSearchTerm('');
        }
    }, [isOpen]);

    const filteredIngredients = useMemo(() => {
        return ingredients.filter(ing => {
            if (existingIngredientIds.includes(ing.id)) return false;
            if (!searchTerm) return true;
            const lowerTerm = searchTerm.toLowerCase();
            return (
                ing.name.toLowerCase().includes(lowerTerm) ||
                ing.code.toLowerCase().includes(lowerTerm)
            );
        });
    }, [ingredients, searchTerm, existingIngredientIds]);

    const handleCheckboxChange = (id) => {
        setSelectedIds(prev => {
            if (prev.includes(id)) {
                return prev.filter(item => item !== id);
            } else {
                return [...prev, id];
            }
        });
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(filteredIngredients.map(ing => ing.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSubmit = () => {
        const selectedItems = ingredients.filter(ing => selectedIds.includes(ing.id));
        onSelect(selectedItems);
        toggle();
    };

    const getUomCode = (uomId) => {
        const uom = uoms.find(u => u.id === uomId);
        return uom ? uom.code : '';
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg" scrollable>
            <ModalHeader toggle={toggle}>
                Chọn nguyên liệu
            </ModalHeader>
            <ModalBody>
                <div className="mb-3">
                    <Input
                        type="search"
                        placeholder="Tìm kiếm nguyên liệu theo tên hoặc mã..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="table-responsive">
                    <Table bordered hover size="sm">
                        <thead className="table-light sticky-top" style={{ top: 0, zIndex: 1 }}>
                            <tr>
                                <th style={{ width: '40px' }} className="text-center">
                                    <Input
                                        type="checkbox"
                                        onChange={handleSelectAll}
                                        checked={filteredIngredients.length > 0 && selectedIds.length === filteredIngredients.length}
                                        disabled={filteredIngredients.length === 0}
                                    />
                                </th>
                                <th>Mã</th>
                                <th>Tên nguyên liệu</th>
                                <th>ĐVT</th>
                                <th className="text-end">Giá vốn</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredIngredients.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-4 text-muted">
                                        {searchTerm ? 'Không tìm thấy nguyên liệu nào phù hợp' : 'Không có nguyên liệu nào để chọn'}
                                    </td>
                                </tr>
                            ) : (
                                filteredIngredients.map(ing => (
                                    <tr
                                        key={ing.id}
                                        onClick={() => handleCheckboxChange(ing.id)}
                                        style={{ cursor: 'pointer' }}
                                        className={selectedIds.includes(ing.id) ? 'table-primary' : ''}
                                    >
                                        <td className="text-center" onClick={(e) => e.stopPropagation()}>
                                            <Input
                                                type="checkbox"
                                                checked={selectedIds.includes(ing.id)}
                                                onChange={() => handleCheckboxChange(ing.id)}
                                            />
                                        </td>
                                        <td><code>{ing.code}</code></td>
                                        <td>
                                            <span className="fw-bold">{ing.name}</span>
                                        </td>
                                        <td>{getUomCode(ing.uomId)}</td>
                                        <td className="text-end text-success">
                                            {(ing.price || 0).toLocaleString()}đ
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </Table>
                </div>
            </ModalBody>
            <ModalFooter className="d-flex justify-content-between">
                <div>
                    Đã chọn: <Badge color="primary" pill>{selectedIds.length}</Badge>
                </div>
                <div>
                    {/* <Button color="secondary" onClick={toggle} className="me-2">Hủy</Button> */}
                    <Button
                        color="primary"
                        onClick={handleSubmit}
                        disabled={selectedIds.length === 0}
                    >
                        Thêm ({selectedIds.length})
                    </Button>
                </div>
            </ModalFooter>
        </Modal>
    );
};

export default IngredientSelectionModal;
