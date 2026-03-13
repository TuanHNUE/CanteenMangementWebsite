import React, { useState, useEffect } from 'react';
import { Container, Card, CardBody, Button, Row, Col, Modal, ModalHeader, ModalBody, ModalFooter, Input } from 'reactstrap';
import DishBuilder from '../../../components/CanteenDishes/DishBuilder/DishBuilder';
import ToastNotification from '../../../components/Common/ToastNotification';
import ConfirmModal from '../../../components/Common/ConfirmModal';
import Pagination from '../../../components/Common/Pagination';
import dishService from '../../../services/dishService';
import ingredientService from '../../../services/ingredientService';
import uomService from '../../../services/uomService';
import './CanteenDishes.scss';

const CanteenDishes = () => {
    const [dishes, setDishes] = useState([]);
    const [allIngredients, setAllIngredients] = useState([]);
    // const [allDishRecipes, setAllDishRecipes] = useState([]);
    const [allUoms, setAllUoms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedDish, setSelectedDish] = useState(null);
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [viewDish, setViewDish] = useState(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [dishToDelete, setDishToDelete] = useState(null);
    const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

    const [filterType, setFilterType] = useState(() => {
        const savedFilter = sessionStorage.getItem('canteen_dishes_filter');
        return savedFilter || 'ALL';
    });

    const filteredDishes = dishes.filter(dish => {
        if (filterType === 'ALL') return true;
        return dish.type === filterType;
    });

    const [currentPage, setCurrentPage] = useState(() => {
        const savedPage = sessionStorage.getItem('canteen_dishes_page');
        return savedPage ? parseInt(savedPage) : 1;
    });
    const itemsPerPage = 6;

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentDishes = filteredDishes.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredDishes.length / itemsPerPage);
    const getUomCode = (uomId) => {
        if (!uomId) return '';
        const uom = allUoms.find(u => u.id === uomId);
        return uom ? uom.code : '';
    };

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
        sessionStorage.setItem('canteen_dishes_page', pageNumber);
        window.scrollTo(0, 0);
    };

    const handleFilterChange = (e) => {
        const value = e.target.value;
        setFilterType(value);
        sessionStorage.setItem('canteen_dishes_filter', value);
        setCurrentPage(1);
        sessionStorage.setItem('canteen_dishes_page', 1);
    };

    useEffect(() => {
        document.title = 'Quản lý món ăn';
        loadDishes();
    }, []);

    const loadDishes = async () => {
        try {
            setLoading(true);
            // const [dishesRes, ingredientsRes, recipesRes, uomsRes] = await Promise.all([
            const [dishesRes, ingredientsRes, uomsRes] = await Promise.all([
                dishService.getAll(),
                ingredientService.getAll(),
                //dishService.getAllDishRecipes().catch(() => []),
                uomService.list().catch(() => [])
            ]);

            console.log("Dishes:", dishesRes);
            console.log("Ingredients:", ingredientsRes);
            //console.log("Recipes:", recipesRes);
            console.log("UOMs:", uomsRes);

            let uomData = [];
            if (Array.isArray(uomsRes)) uomData = uomsRes;
            else if (uomsRes?.data) uomData = uomsRes.data;
            setAllUoms(uomData);

            let ingData = [];
            if (Array.isArray(ingredientsRes)) ingData = ingredientsRes;
            else if (ingredientsRes?.data) ingData = ingredientsRes.data;
            setAllIngredients(ingData);

            // let recipeData = [];
            // if (Array.isArray(recipesRes)) recipeData = recipesRes;
            // else if (recipesRes?.data) recipeData = recipesRes.data;
            // setAllDishRecipes(recipeData);

            let dishData = [];
            if (Array.isArray(dishesRes)) dishData = dishesRes;
            else if (dishesRes?.data) dishData = dishesRes.data;
            else if (dishesRes?.content) dishData = dishesRes.content;
            // if (recipeData.length > 0) {
            //     dishData = dishData.map(d => {
            //         if (!d.ingredients || d.ingredients.length === 0) {
            //             const myRecipes = recipeData.filter(r => r.dish_id === d.id);
            //             return { ...d, dish_recipes: myRecipes };
            //         }
            //         return d;
            //     });
            // }

            setDishes(dishData);
        } catch (error) {
            console.error("Load failed", error);
            showNotification('Lỗi khi tải dữ liệu: ' + error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const showNotification = (message, type = 'success') => {
        setNotification({ show: true, message, type });
    };

    const handleCloseNotification = () => {
        setNotification(prev => ({ ...prev, show: false }));
    };

    const handleAddDish = () => {
        setSelectedDish(null);
        setModalOpen(true);
    };

    const handleEditDish = (dish) => {

        const reverseCategoryMap = {
            'món chính': 'mon-chinh',
            'canh/súp': 'canh-sup',
            'canh': 'canh-sup',
            'súp': 'canh-sup',
            'rau': 'rau',
            'tráng miệng': 'trang-mieng',
            'đồ ăn nhẹ': 'do-an-nhe',
            'cơm/mỳ': 'com-my',
            'cơm': 'com-my',
            'mỳ': 'com-my',
            'đồ uống': 'do-uong',
            'món âu': 'mon-au',
            'món phụ': 'mon-phu'
        };

        const getNormalizedCategory = (rawCat) => {
            if (!rawCat) return '';
            if (Object.values(reverseCategoryMap).includes(rawCat)) return rawCat;

            const lowerCat = rawCat.toLowerCase().trim();
            return reverseCategoryMap[lowerCat] || rawCat;
        };

        const normalizedCategory = getNormalizedCategory(dish.category);

        const rawRecipes = dish.ingredients || dish.dish_recipes || dish.dishRecipes || [];
        const formattedIngredients = rawRecipes.map(recipeItem => {
            const ingId = recipeItem.ingredient_id || recipeItem.ingredientId || recipeItem.id;
            const fullIngredientInfo = allIngredients.find(ing => ing.id === ingId);

            if (fullIngredientInfo) {
                return {
                    ...fullIngredientInfo,
                    ingredientId: fullIngredientInfo.id,
                    ingredientName: fullIngredientInfo.name,
                    quantity: recipeItem.quantity || recipeItem.amount || 0,
                    price: fullIngredientInfo.price || 0,
                    uomId: fullIngredientInfo.uomId,
                    unit: fullIngredientInfo.uom ? fullIngredientInfo.uom.code : (fullIngredientInfo.unit || '')
                };
            }
            return {
                ...recipeItem,
                ingredientId: ingId,
                ingredientName: recipeItem.ingredientName || recipeItem.name || 'Unknown',
                quantity: recipeItem.quantity || 0,
                price: recipeItem.price || 0
            };
        });

        setSelectedDish({
            ...dish,
            category: normalizedCategory,
            ingredients: formattedIngredients
        });

        setModalOpen(true);
    };

    const handleViewDish = (dish) => {
        setViewDish(dish);
        setViewModalOpen(true);
    };

    const handleDeleteClick = (dish) => {
        setDishToDelete(dish);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            await dishService.delete(dishToDelete.id);
            showNotification('Xóa món ăn thành công', 'success');

            setDishes(prevDishes => prevDishes.filter(dish => dish.id !== dishToDelete.id));

            if (currentDishes.length === 1 && currentPage > 1) {
                setCurrentPage(prev => prev - 1);
            }

            setDeleteModalOpen(false);
            setDishToDelete(null);
        } catch (error) {
            if (error.response && error.response.status === 409) {
                showNotification('Không được xóa món ăn này vì đã được sử dụng trong thực đơn', 'error');
            } else {
                showNotification(error.message || 'Lỗi khi xóa món ăn', 'error');
            }
        }
    };

    const handleSaveDish = async () => {
        showNotification(
            selectedDish ? 'Cập nhật món ăn thành công' : 'Thêm món ăn thành công',
            'success'
        );
        loadDishes();
    };

    const toggleModal = () => {
        setModalOpen(!modalOpen);
    };

    const toggleViewModal = () => {
        setViewModalOpen(!viewModalOpen);
    };

    const toggleDeleteModal = () => {
        setDeleteModalOpen(!deleteModalOpen);
    };

    const calculateTotalIngredientCost = (ingredients) => {
        if (!ingredients || !Array.isArray(ingredients)) return 0;

        return ingredients.reduce((sum, ing) => {
            let price = ing.price || 0;
            if (!price && (ing.ingredient_id || ing.ingredientId)) {
                const foundIng = allIngredients.find(i => i.id === (ing.ingredient_id || ing.ingredientId));
                if (foundIng) {
                    price = foundIng.price || 0;
                }
            }

            const qty = ing.quantity || ing.amount || 0;
            return sum + (price * qty);
        }, 0);
    };

    const getIngredientUnit = (ing, foundIngredient = null) => {
        if (ing.uomId) {
            return getUomCode(ing.uomId);
        }
        if (foundIngredient?.uomId) {
            return getUomCode(foundIngredient.uomId);
        }
        return ing.unit || ing.uom || ing.unitName || ing.ingredient?.uom || '';
    };

    return (
        <div className="canteen-dishes-page">
            <Container fluid>
                <div className="page-header mb-4">
                    <Row className="align-items-center justify-content-between">
                        <Col xs="auto" className="d-flex align-items-center gap-3">
                            <h2 className="page-title mb-0">Danh sách món ăn</h2>
                            <div style={{ width: '200px' }}>
                                <Input
                                    type="select"
                                    bsSize="sm"
                                    value={filterType}
                                    onChange={handleFilterChange}
                                    className="form-select-sm shadow-sm border-0 bg-light fw-bold text-primary"
                                    style={{ borderRadius: '20px', paddingLeft: '1rem' }}
                                >
                                    <option value="ALL">🍽️ Tất cả món</option>
                                    <option value="NORMAL">🍚 Món thường</option>
                                    <option value="SPECIAL">🌟 Món đặc biệt</option>
                                </Input>
                            </div>
                        </Col>
                        <Col xs="auto">
                            <Button color="primary" size="lg" onClick={handleAddDish} className="d-flex align-items-center gap-2">
                                <img src="/cong.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                                Thêm món ăn
                            </Button>
                        </Col>
                    </Row>
                </div>

                <div className="toast-container">
                    <ToastNotification
                        message={notification.message}
                        type={notification.type}
                        isOpen={notification.show}
                        onClose={handleCloseNotification}
                    />
                </div>

                <div className="dishes-grid-container">
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Đang tải...</span>
                            </div>
                            <p className="text-muted mt-3">Đang tải danh sách món ăn...</p>
                        </div>
                    ) : dishes.length === 0 ? (
                        <div className="text-center py-5">
                            <i className="fas fa-utensils text-muted" style={{ fontSize: '4rem' }}></i>
                            <p className="text-muted mt-3">Chưa có món ăn nào</p>
                        </div>
                    ) : (
                        <>
                            <Row>
                                {currentDishes.map((dish) => {
                                    const gradientColors = {
                                        'Món chính': { from: '#ef4444', to: '#dc2626' },
                                        'Canh/Súp': { from: '#fb923c', to: '#ea580c' },
                                        'Rau': { from: '#22c55e', to: '#16a34a' },
                                        'Tráng miệng': { from: '#a855f7', to: '#9333ea' },
                                        'Đồ ăn nhẹ': { from: '#3b82f6', to: '#2563eb' }
                                    };

                                    const categoryLabels = {
                                        'mon-chinh': 'Món chính',
                                        'canh-sup': 'Canh/Súp',
                                        'rau': 'Rau',
                                        'trang-mieng': 'Tráng miệng',
                                        'do-an-nhe': 'Đồ ăn nhẹ',
                                        'com-my': 'Cơm/Mỳ',
                                        'do-uong': 'Đồ uống',
                                        'mon-au': 'Món Âu',
                                        'mon-phu': 'Món Phụ'
                                    };

                                    const badgeColors = {
                                        'mon-chinh': 'danger',
                                        'canh-sup': 'warning',
                                        'rau': 'success',
                                        'trang-mieng': 'purple',
                                        'do-an-nhe': 'info',
                                        'com-my': 'primary',
                                        'do-uong': 'secondary',
                                        'mon-au': 'dark',
                                        'mon-phu': 'secondary'
                                    };

                                    const badgeColor = badgeColors[dish.category] || 'primary';
                                    const displayCategory = categoryLabels[dish.category] || dish.category;

                                    return (
                                        <Col key={dish.id} lg={4} md={6} className="mb-4">
                                            <div className="dish-card">
                                                <div className="dish-card-body">
                                                    <div className="d-flex align-items-center justify-content-between mb-3">
                                                        <h4 className="dish-title">{dish.name}</h4>
                                                        <span className={`badge bg-${badgeColor} dish-badge`}>
                                                            {displayCategory}
                                                        </span>
                                                    </div>

                                                    <div className="mb-3">
                                                        <p className="section-label">Nguyên liệu:</p>
                                                        <ul className="ingredients-list">
                                                            {(() => {
                                                                const rawList = dish.ingredients || dish.items || dish.dish_recipes || dish.dishRecipes || [];

                                                                return rawList.slice(0, 3).map((ing, idx) => {
                                                                    let name = ing.ingredientName || ing.name || ing.ingredient?.name;
                                                                    let foundIng = null;

                                                                    if (!name && (ing.ingredient_id || ing.ingredientId)) {
                                                                        foundIng = allIngredients.find(i => i.id === (ing.ingredient_id || ing.ingredientId));
                                                                        if (foundIng) {
                                                                            name = foundIng.name;
                                                                        }
                                                                    }

                                                                    const unit = getIngredientUnit(ing, foundIng);

                                                                    name = name || 'Nguyên liệu';
                                                                    const qty = ing.quantity || ing.amount || 0;

                                                                    return (
                                                                        <li key={idx}>
                                                                            • {name}: {qty} {unit}
                                                                        </li>
                                                                    );
                                                                });
                                                            })()}

                                                            {(() => {
                                                                const rawList = dish.ingredients || dish.items || dish.dish_recipes || dish.dishRecipes || [];
                                                                if (rawList.length > 3) {
                                                                    return (
                                                                        <li className="text-muted">
                                                                            ... và {rawList.length - 3} nguyên liệu khác
                                                                        </li>
                                                                    );
                                                                }
                                                                return null;
                                                            })()}
                                                        </ul>
                                                    </div>

                                                    {dish.recipe && (
                                                        <div className="mb-3 recipe-box">
                                                            <p className="section-label mb-1">
                                                                <strong>Công thức:</strong>
                                                            </p>
                                                            <p className="recipe-text">
                                                                {dish.recipe.length > 80
                                                                    ? `${dish.recipe.substring(0, 80)}...`
                                                                    : dish.recipe
                                                                }
                                                            </p>
                                                        </div>
                                                    )}

                                                    <div className="dish-footer">
                                                        <span className="dish-price">
                                                            {dish.price.toLocaleString()}đ
                                                        </span>
                                                        <div className="dish-actions">
                                                            <button
                                                                className="btn-action btn-view"
                                                                onClick={() => handleViewDish(dish)}
                                                                title="Xem chi tiết"
                                                            >
                                                                <img src="/xem.png" alt="Xem" />
                                                            </button>
                                                            <button
                                                                className="btn-action btn-edit"
                                                                onClick={() => handleEditDish(dish)}
                                                                title="Chỉnh sửa"
                                                            >
                                                                <img src="/sua.png" alt="Sửa" />
                                                            </button>
                                                            <button
                                                                className="btn-action btn-delete"
                                                                onClick={() => handleDeleteClick(dish)}
                                                                title="Xóa"
                                                            >
                                                                <img src="/xoa.png" alt="Xóa" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Col>
                                    );
                                })}
                            </Row>

                            <Pagination
                                currentPage={currentPage}
                                totalItems={filteredDishes.length}
                                pageSize={itemsPerPage}
                                onPageChange={handlePageChange}
                            />
                        </>
                    )}
                </div>

                <DishBuilder
                    key={selectedDish ? selectedDish.id : 'new'}
                    isOpen={modalOpen}
                    toggle={toggleModal}
                    dish={selectedDish}
                    onSave={handleSaveDish}
                />

                <Modal isOpen={viewModalOpen} toggle={toggleViewModal} size="lg">
                    <ModalHeader toggle={toggleViewModal} className="bg-info text-white">
                        <i className="fas fa-eye me-2"></i>
                        Chi tiết món ăn
                    </ModalHeader>
                    <ModalBody>
                        {viewDish && (
                            <div className="dish-detail">
                                <Row>
                                    <Col md={6}>
                                        <div className="mb-3">
                                            <strong>Tên món:</strong>
                                            <div className="mt-1">{viewDish.name}</div>
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="mb-3">
                                            <strong>Loại:</strong>
                                            <div className="mt-1">
                                                {viewDish.type === 'SPECIAL' ? (
                                                    <span className="badge bg-primary">Đặc biệt</span>
                                                ) : (
                                                    <span className="badge bg-secondary">Thường</span>
                                                )}
                                            </div>
                                        </div>
                                    </Col>
                                    <Col md={3}>
                                        <div className="mb-3">
                                            <strong>Danh mục:</strong>
                                            <div className="mt-1">{viewDish.category}</div>
                                        </div>
                                    </Col>
                                </Row>

                                {viewDish.description && (
                                    <div className="mb-3">
                                        <strong>Mô tả:</strong>
                                        <div className="mt-1">{viewDish.description}</div>
                                    </div>
                                )}

                                <div className="mb-3">
                                    <strong>Nguyên liệu:</strong>
                                    <ul className="mt-2">
                                        {(() => {
                                            const list = viewDish.ingredients || viewDish.items || viewDish.dish_recipes || [];
                                            return list.map((ing, idx) => {
                                                let name = ing.ingredientName || ing.name || ing.ingredient?.name;
                                                let foundIng = null;
                                                let price = ing.price || 0;

                                                if ((!name || !price) && (ing.ingredient_id || ing.ingredientId)) {
                                                    foundIng = allIngredients.find(i => i.id === (ing.ingredient_id || ing.ingredientId));
                                                    if (foundIng) {
                                                        if (!name) name = foundIng.name;
                                                        if (!price) price = foundIng.price || 0;
                                                    }
                                                }

                                                const unit = getIngredientUnit(ing, foundIng);

                                                name = name || 'Nguyên liệu';
                                                const qty = ing.quantity || ing.amount || 0;
                                                const total = price * qty;

                                                return (
                                                    <li key={idx}>
                                                        {name}: {qty} {unit} - {total.toLocaleString()}đ
                                                    </li>
                                                );
                                            });
                                        })()}
                                    </ul>
                                    <div className="alert alert-info">
                                        <strong>Tổng chi phí nguyên liệu:</strong>{' '}
                                        {calculateTotalIngredientCost(
                                            viewDish.ingredients || viewDish.items || viewDish.dish_recipes || []
                                        ).toLocaleString()}đ
                                    </div>
                                </div>

                                {viewDish.instruction && (
                                    <div className="mb-3">
                                        <strong>Các bước thực hiện:</strong>
                                        <div className="mt-1 p-3 bg-light rounded" style={{ whiteSpace: 'pre-wrap' }}>
                                            {viewDish.instruction}
                                        </div>
                                    </div>
                                )}

                                <div className="alert alert-success">
                                    <strong>Giá bán:</strong> <span className="fs-4">{viewDish.price.toLocaleString()}đ</span>
                                </div>

                                {viewDish.notes && (
                                    <div className="mb-3">
                                        <strong>Ghi chú:</strong>
                                        <div className="mt-1">{viewDish.notes}</div>
                                    </div>
                                )}
                            </div>
                        )}
                    </ModalBody>
                    <ModalFooter>
                        <Button color="secondary" onClick={toggleViewModal}>
                            Đóng
                        </Button>
                    </ModalFooter>
                </Modal>

                <ConfirmModal
                    isOpen={deleteModalOpen}
                    toggle={toggleDeleteModal}
                    title="Xác nhận xóa"
                    message={`Bạn có chắc chắn muốn xóa món ăn ${dishToDelete?.name}?`}
                    onConfirm={handleDeleteConfirm}
                    confirmText="Xóa món ăn"
                    cancelText="Hủy"
                    variant="danger"
                />
            </Container>
        </div>
    );
};

export default CanteenDishes;