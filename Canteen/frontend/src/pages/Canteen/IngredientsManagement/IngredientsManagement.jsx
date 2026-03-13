import React, { useState, useEffect } from 'react';
import ingredientService from '../../../services/ingredientService';
import uomService from '../../../services/uomService';
import { formatCurrency } from '../../../utils/format';
import { useToast } from '../../../components/Common/ToastNotification';
import Pagination from '../../../components/Common/Pagination';
import Drawer from '../../../components/Common/Drawer';
import ConfirmModal from '../../../components/Common/ConfirmModal';
import IngredientsForm from '../../../components/ingredients/IngredientsForm';
import UsagePreview from '../../../components/ingredients/UsagePreview';
import './IngredientsManagement.scss';

const IngredientsManagement = () => {
    const { toast } = useToast();
    const [ingredients, setIngredients] = useState([]);
    const [uoms, setUoms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);

    const [searchQuery, setSearchQuery] = useState('');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [editingIngredient, setEditingIngredient] = useState(null);
    const [previewIngredient, setPreviewIngredient] = useState(null);

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [ingredientToDelete, setIngredientToDelete] = useState(null);

    useEffect(() => {
        loadUoms();
    }, []);

    useEffect(() => {
        loadIngredients();
    }, [currentPage, pageSize, searchQuery]);

    const loadUoms = async () => {
        try {
            const data = await uomService.getAll();
            setUoms(data);
        } catch (err) {
            console.error('Failed to load UOMs:', err);
        }
    };

    const loadIngredients = async () => {
        try {
            setLoading(true);
            setError(null);

            const result = await ingredientService.list({
                page: currentPage,
                limit: pageSize,
                q: searchQuery
            });

            console.log("IngredientsManagement API Response:", result);

            setIngredients(result.data || []);
            setTotalItems(result.pagination?.total || 0);
        } catch (err) {
            console.error('Failed to load ingredients:', err);
            setError(err?.response?.data?.message || err.message || 'Lỗi khi tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (e) => {
        setPageSize(Number(e.target.value));
        setCurrentPage(1);
    };

    const handleCreate = () => {
        setEditingIngredient(null);
        setIsFormOpen(true);
    };

    const handleEdit = (ingredient) => {
        setEditingIngredient(ingredient);
        setIsFormOpen(true);
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
        setEditingIngredient(null);
    };

    const handleFormSuccess = () => {
        setIsFormOpen(false);
        setEditingIngredient(null);
        loadIngredients();
        const message = editingIngredient ? 'Cập nhật nguyên liệu thành công' : 'Tạo nguyên liệu thành công';
        toast.success(message);
    };

    const handleDelete = (ingredient) => {
        setIngredientToDelete(ingredient);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        if (!ingredientToDelete) return;

        try {
            await ingredientService.delete(ingredientToDelete.id);
            toast.success('Xóa nguyên liệu thành công');
            setShowDeleteConfirm(false);
            setIngredientToDelete(null);
            loadIngredients();
        } catch (err) {
            toast.error('Lỗi khi xóa nguyên liệu: ' + err.message);
        }
    };

    const handleViewDetails = (ingredient) => {
        setPreviewIngredient(ingredient);
        setIsPreviewOpen(true);
    };

    const getUomById = (uomId) => {
        return uoms.find(u => u.id === uomId);
    };

    if (loading && ingredients.length === 0) {
        return (
            <div className="ingredients-management">
                <div className="ingredients-management__loading">
                    <i className="ri-loader-4-line ri-spin"></i>
                    <span>Đang tải nguyên liệu...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="ingredients-management">
                <div className="ingredients-management__error">
                    <i className="ri-error-warning-line"></i>
                    <h3>Không thể tải nguyên liệu</h3>
                    <p>{error}</p>
                    <button onClick={loadIngredients} className="btn btn--primary">
                        Thử lại
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="ingredients-management">
            <div className="ingredients-management__header">
                <div className="ingredients-management__title">
                    <h1>
                        <i className="ri-plant-line"></i>
                        Quản lý Nguyên liệu
                    </h1>
                    <p>Quản lý nguyên liệu sử dụng trong bếp ăn</p>
                </div>
            </div>

            <div className="ingredients-toolbar">
                <div className="ingredients-toolbar__left">
                    <div className="search-box">
                        <i className="ri-search-line"></i>
                        <input
                            type="text"
                            placeholder="Tìm theo mã hoặc tên..."
                            value={searchQuery}
                            onChange={handleSearch}
                        />
                    </div>

                    <div className="page-size-selector">
                        <label htmlFor="page-size">Hiển thị:</label>
                        <select
                            id="page-size"
                            value={pageSize}
                            onChange={handlePageSizeChange}
                        >
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="20">20</option>
                        </select>
                    </div>
                </div>

                <button className="btn btn--primary" onClick={handleCreate}>
                    <i className="ri-add-line"></i>
                    Nguyên liệu mới
                </button>
            </div>

            {ingredients.length === 0 ? (
                <div className="ingredients-management__empty">
                    <i className="ri-inbox-line"></i>
                    <h3>Không tìm thấy nguyên liệu</h3>
                    <p>
                        {searchQuery
                            ? 'Thử điều chỉnh từ khóa tìm kiếm'
                            : 'Tạo nguyên liệu đầu tiên để bắt đầu'}
                    </p>
                </div>
            ) : (
                <>
                    <div className="ingredients-table-wrapper">
                        <table className="ingredients-table">
                            <thead>
                                <tr>
                                    <th>Mã</th>
                                    <th>Tên</th>
                                    <th>Loại</th>
                                    <th>ĐVT</th>
                                    <th>Giá/đơn vị</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ingredients.map((ingredient) => {
                                    const uom = getUomById(ingredient.uomId);
                                    return (
                                        <tr key={ingredient.id}>
                                            <td className="code-cell">{ingredient.code}</td>
                                            <td className="name-cell">{ingredient.name}</td>
                                            <td className="group-cell">
                                                {ingredient.group ? ingredient.group.name : '—'}
                                            </td>
                                            <td className="uom-cell">
                                                {uom ? uom.code : 'N/A'}
                                            </td>
                                            <td className="price-cell">
                                                {formatCurrency(ingredient.price)}
                                            </td>
                                            <td className="actions-cell">
                                                <button
                                                    className="action-btn action-btn--view"
                                                    onClick={() => handleViewDetails(ingredient)}
                                                    title="Xem chi tiết"
                                                >
                                                    <i className="ri-eye-line"></i>
                                                </button>
                                                <button
                                                    className="action-btn action-btn--edit"
                                                    onClick={() => handleEdit(ingredient)}
                                                    title="Sửa"
                                                >
                                                    <i className="ri-edit-line"></i>
                                                </button>
                                                <button
                                                    className="action-btn action-btn--delete"
                                                    onClick={() => handleDelete(ingredient)}
                                                    title="Xóa"
                                                >
                                                    <i className="ri-delete-bin-line"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        currentPage={currentPage}
                        totalItems={totalItems}
                        pageSize={pageSize}
                        onPageChange={setCurrentPage}
                    />
                </>
            )}

            <Drawer
                isOpen={isFormOpen}
                onClose={handleFormClose}
                title={editingIngredient ? 'Sửa nguyên liệu' : 'Nguyên liệu mới'}
                width="550px"
            >
                <IngredientsForm
                    ingredient={editingIngredient}
                    uoms={uoms}
                    allIngredients={ingredients}
                    onSuccess={handleFormSuccess}
                    onCancel={handleFormClose}
                />
            </Drawer>

            <Drawer
                isOpen={isPreviewOpen}
                onClose={() => setIsPreviewOpen(false)}
                title="Chi tiết nguyên liệu"
                width="500px"
            >
                {previewIngredient && (
                    <UsagePreview
                        ingredient={previewIngredient}
                        uom={getUomById(previewIngredient.uomId)}
                    />
                )}
            </Drawer>

            <ConfirmModal
                isOpen={showDeleteConfirm}
                toggle={() => {
                    setShowDeleteConfirm(false);
                    setIngredientToDelete(null);
                }}
                onConfirm={confirmDelete}
                title="Xóa nguyên liệu"
                message={`Bạn có chắc chắn muốn xóa nguyên liệu "${ingredientToDelete?.name}"? Hành động này không thể hoàn tác.`}
                confirmText="Xóa"
                cancelText="Hủy"
                isDestructive={true}
            />
        </div>
    );
};

export default IngredientsManagement;
