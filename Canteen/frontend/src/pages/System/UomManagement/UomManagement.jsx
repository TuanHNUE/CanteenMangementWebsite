import React, { useState, useEffect } from 'react';
import uomService from '../../../services/uomService';
import ingredientService from '../../../services/ingredientService';
import { useToast } from '../../../components/Common/ToastNotification';
import { validateUomCode, validateUomName } from '../../../utils/validators';
import ConfirmModal from '../../../components/Common/ConfirmModal';
import './UomManagement.scss';

const UomManagement = () => {
    const { toast } = useToast();
    const [uoms, setUoms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [code, setCode] = useState('');
    const [name, setName] = useState('');
    const [creating, setCreating] = useState(false);
    const [formErrors, setFormErrors] = useState({});

    const [editingUom, setEditingUom] = useState(null);

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [uomToDelete, setUomToDelete] = useState(null);

    useEffect(() => {
        loadUoms();
    }, []);

    const loadUoms = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await uomService.getAll();
            setUoms(data);
        } catch (err) {
            setError(err.message);
            toast.error('Không thể tải đơn vị tính');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setCode('');
        setName('');
        setEditingUom(null);
        setFormErrors({});
    };

    const handleCreate = async (e) => {
        e.preventDefault();

        const errors = {};
        const codeError = validateUomCode(code, uoms, editingUom?.id);
        const nameError = validateUomName(name);

        if (codeError) errors.code = codeError;
        if (nameError) errors.name = nameError;

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        try {
            setCreating(true);
            setFormErrors({});
            if (editingUom) {
                const updatedUom = await uomService.update(editingUom.id, { code, name });
                setUoms(prev => prev.map(u => u.id === updatedUom.id ? updatedUom : u));
                toast.success('Cập nhật đơn vị tính thành công');
            } else {
                const newUom = await uomService.create({ code, name });
                setUoms(prev => [...prev, newUom]);
                toast.success('Tạo đơn vị tính thành công');
            }
            resetForm();
        } catch (err) {
            const errorMsg = err?.response?.data?.message || err.message;
            toast.error(errorMsg);
            setFormErrors({ submit: errorMsg });
        } finally {
            setCreating(false);
        }
    };

    const handleEdit = (uom) => {
        setEditingUom(uom);
        setCode(uom.code);
        setName(uom.name);
        setFormErrors({});
    };

    const handleCancelEdit = () => {
        resetForm();
    };

    const handleDelete = (uom) => {
        setUomToDelete(uom);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        if (!uomToDelete) return;

        try {
            const allIngredients = await ingredientService.getAll();
            const ingredients = Array.isArray(allIngredients) ? allIngredients : (allIngredients.data || []);
            const isUsed = ingredients.some(ing => ing.uomId === uomToDelete.id);

            if (isUsed) {
                toast.error('Không thể xóa đơn vị tính vì đang được sử dụng bởi nguyên liệu');
                setShowDeleteConfirm(false);
                setUomToDelete(null);
                return;
            }

            await uomService.remove(uomToDelete.id);
            setUoms(prev => prev.filter(u => u.id !== uomToDelete.id));
            toast.success('Xóa đơn vị tính thành công');
            setShowDeleteConfirm(false);
            setUomToDelete(null);
        } catch (err) {
            const errorMsg = err?.response?.data?.message || err.message;
            toast.error('Lỗi khi xóa đơn vị tính: ' + errorMsg);
        }
    };

    if (loading) {
        return (
            <div className="uom-management">
                <div className="uom-management__loading">
                    <i className="ri-loader-4-line ri-spin"></i>
                    <span>Đang tải đơn vị tính...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="uom-management">
                <div className="uom-management__error">
                    <i className="ri-error-warning-line"></i>
                    <h3>Không thể tải đơn vị tính</h3>
                    <p>{error}</p>
                    <button onClick={loadUoms} className="btn btn--primary">
                        Thử lại
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="uom-management">
            <div className="uom-management__header">
                <div className="uom-management__title">
                    <h1>
                        <i className="ri-ruler-line"></i>
                        Quản lý Đơn vị tính
                    </h1>
                    <p>Quản lý đơn vị tính sử dụng cho nguyên liệu</p>
                </div>
            </div>

            <div className="uom-management__create">
                <h3 className="uom-management__create-title">
                    <i className={editingUom ? "ri-edit-line" : "ri-add-circle-line"}></i>
                    {editingUom ? 'Sửa đơn vị tính' : 'Tạo nhanh ĐVT'}
                </h3>

                <form onSubmit={handleCreate} className="uom-management__form">
                    <div className="uom-management__form-row">
                        <div className="form-field">
                            <label htmlFor="uom-code">Mã *</label>
                            <input
                                id="uom-code"
                                type="text"
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value);
                                    setFormErrors({ ...formErrors, code: null });
                                }}
                                placeholder="ví dụ: KG, L, CAI"
                                disabled={creating}
                                className={formErrors.code ? 'error' : ''}
                            />
                            {formErrors.code && (
                                <span className="form-field__error">{formErrors.code}</span>
                            )}
                        </div>

                        <div className="form-field">
                            <label htmlFor="uom-name">Tên *</label>
                            <input
                                id="uom-name"
                                type="text"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setFormErrors({ ...formErrors, name: null });
                                }}
                                placeholder="ví dụ: Kilogram, Lít, Cái"
                                disabled={creating}
                                className={formErrors.name ? 'error' : ''}
                            />
                            {formErrors.name && (
                                <span className="form-field__error">{formErrors.name}</span>
                            )}
                        </div>

                        {editingUom && (
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="btn btn--secondary"
                                disabled={creating}
                            >
                                <i className="ri-close-line"></i>
                                Hủy
                            </button>
                        )}

                        <button
                            type="submit"
                            className="btn btn--primary"
                            disabled={creating}
                        >
                            {creating ? (
                                <>
                                    <i className="ri-loader-4-line ri-spin"></i>
                                    {editingUom ? 'Đang lưu...' : 'Đang tạo...'}
                                </>
                            ) : (
                                <>
                                    <i className={editingUom ? "ri-save-line" : "ri-add-line"}></i>
                                    {editingUom ? 'Lưu' : 'Tạo'}
                                </>
                            )}
                        </button>
                    </div>

                    {formErrors.submit && (
                        <div className="form-error-message">
                            <i className="ri-error-warning-line"></i>
                            {formErrors.submit}
                        </div>
                    )}
                </form>
            </div>

            <div className="uom-management__list">
                <h3 className="uom-management__list-title">
                    Đơn vị tính ({uoms.length})
                </h3>

                {uoms.length === 0 ? (
                    <div className="uom-management__empty">
                        <i className="ri-inbox-line"></i>
                        <p>Không tìm thấy đơn vị tính. Tạo mới ở trên để bắt đầu.</p>
                    </div>
                ) : (
                    <div className="uoms-grid">
                        {uoms.map((uom) => (
                            <div key={uom.id} className="uom-card">
                                <div className="uom-card__content">
                                    <div className="uom-card__code">{uom.code}</div>
                                    <div className="uom-card__name">{uom.name}</div>
                                </div>
                                <div className="uom-card__actions">
                                    <button
                                        className="uom-action-btn uom-action-btn--edit"
                                        onClick={() => handleEdit(uom)}
                                        title="Sửa"
                                    >
                                        <i className="ri-edit-line"></i>
                                    </button>
                                    <button
                                        className="uom-action-btn uom-action-btn--delete"
                                        onClick={() => handleDelete(uom)}
                                        title="Xóa"
                                    >
                                        <i className="ri-delete-bin-line"></i>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={showDeleteConfirm}
                toggle={() => {
                    setShowDeleteConfirm(false);
                    setUomToDelete(null);
                }}
                onConfirm={confirmDelete}
                title="Xóa đơn vị tính"
                message={`Bạn có chắc chắn muốn xóa đơn vị tính "${uomToDelete?.name}"? Hành động này không thể hoàn tác.`}
                confirmText="Xóa"
                cancelText="Hủy"
                isDestructive={true}
            />
        </div>
    );
};

export default UomManagement;
