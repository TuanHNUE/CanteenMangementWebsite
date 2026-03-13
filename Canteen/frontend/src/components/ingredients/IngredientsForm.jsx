import React, { useState, useEffect } from 'react';
import ingredientService from '../../services/ingredientService';
import ingredientGroupService from '../../services/ingredientGroupService';
import { useToast } from '../../components/Common/ToastNotification';
import {
    validateIngredientCode,
    validateIngredientName,
    validatePrice,
    validateUomId
} from '../../utils/validators';
import './IngredientsForm.css';

const IngredientsForm = ({ ingredient, uoms, allIngredients, onSuccess, onCancel }) => {
    const isEditMode = !!ingredient;
    const { toast } = useToast();

    const [formData, setFormData] = useState({
        code: '',
        name: '',
        uomId: '',
        price: '',

        groupId: ''
    });

    const [groups, setGroups] = useState([]);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const loadGroups = async () => {
            try {
                const data = await ingredientGroupService.getAll();
                setGroups(data);
            } catch (err) {
                console.error('Failed to load ingredient groups:', err);
            }
        };
        loadGroups();
    }, []);

    useEffect(() => {
        if (ingredient) {
            setFormData({
                code: ingredient.code || '',
                name: ingredient.name || '',
                uomId: ingredient.uomId || '',
                price: ingredient.price || '',

                groupId: ingredient.groupId || ''
            });
        }
    }, [ingredient]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: null }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        const codeError = validateIngredientCode(
            formData.code,
            allIngredients,
            ingredient?.id
        );
        if (codeError) newErrors.code = codeError;

        const nameError = validateIngredientName(formData.name);
        if (nameError) newErrors.name = nameError;

        const uomError = validateUomId(formData.uomId);
        if (uomError) newErrors.uomId = uomError;

        const priceError = validatePrice(formData.price);
        if (priceError) newErrors.price = priceError;



        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("CLICK SAVE - SUBMIT START");

        if (!validateForm()) {
            console.log("Validation failed", errors);
            toast.error("Vui lòng kiểm tra lại các trường thông tin báo lỗi");
            return;
        }

        try {
            setSubmitting(true);
            setErrors({});

            const payload = {
                code: formData.code.trim(),
                name: formData.name.trim(),
                uomId: Number(formData.uomId),
                price: parseFloat(formData.price),
                quantity: 0,
                minStockLevel: 0,
                ...(formData.groupId && { groupId: Number(formData.groupId) })
            };

            console.log("Submitting payload:", payload);

            if (isEditMode) {
                await ingredientService.update(ingredient.id, payload);
            } else {
                await ingredientService.create(payload);
            }

            onSuccess();
        } catch (err) {
            console.error("Submit error:", err);
            const errorMsg = err?.response?.data?.message
                || err?.message
                || 'Có lỗi xảy ra khi lưu nguyên liệu';
            setErrors({ submit: errorMsg });
            toast.error(errorMsg);
        } finally {
            setSubmitting(false);
        }
    };

    console.log("UOMs available:", uoms);

    return (
        <form onSubmit={handleSubmit} className="ingredients-form">
            <div className="form-field">
                <label htmlFor="ing-code">
                    Mã <span className="required">*</span>
                </label>
                <input
                    id="ing-code"
                    type="text"
                    value={formData.code}
                    onChange={(e) => handleChange('code', e.target.value)}
                    placeholder="ví dụ: ING001"
                    disabled={submitting}
                    className={errors.code ? 'error' : ''}
                />
                {errors.code && (
                    <span className="form-field__error">{errors.code}</span>
                )}
                <span className="form-field__hint">2-20 ký tự, phải là duy nhất</span>
            </div>

            <div className="form-field">
                <label htmlFor="ing-name">
                    Tên <span className="required">*</span>
                </label>
                <input
                    id="ing-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="ví dụ: Thịt heo"
                    disabled={submitting}
                    className={errors.name ? 'error' : ''}
                />
                {errors.name && (
                    <span className="form-field__error">{errors.name}</span>
                )}
            </div>

            <div className="form-field">
                <label htmlFor="ing-uom">
                    Đơn vị tính <span className="required">*</span>
                </label>
                <select
                    id="ing-uom"
                    value={formData.uomId}
                    onChange={(e) => handleChange('uomId', e.target.value)}
                    disabled={submitting}
                    className={errors.uomId ? 'error' : ''}
                >
                    <option value="">Chọn đơn vị...</option>
                    {uoms && uoms.length > 0 ? (
                        uoms.map((uom) => (
                            <option key={uom.id} value={uom.id}>
                                {uom.code} {uom.name ? `- ${uom.name}` : ''}
                            </option>
                        ))
                    ) : (
                        <option value="" disabled>Không có đơn vị</option>
                    )}
                </select>
                {errors.uomId && (
                    <span className="form-field__error">{errors.uomId}</span>
                )}
                {(!uoms || uoms.length === 0) && (
                    <span className="form-field__hint" style={{ color: 'orange' }}>
                        ⚠️ Chưa có đơn vị tính. Vui lòng tạo đơn vị tính trước.
                    </span>
                )}
            </div>

            <div className="form-field">
                <label htmlFor="ing-price">
                    Giá/đơn vị (₫) <span className="required">*</span>
                </label>
                <input
                    id="ing-price"
                    type="number"
                    min="0"
                    step="1000"
                    value={formData.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    placeholder="ví dụ: 120000"
                    disabled={submitting}
                    className={errors.price ? 'error' : ''}
                />
                {errors.price && (
                    <span className="form-field__error">{errors.price}</span>
                )}
                <span className="form-field__hint">Nhập giá bằng đồng Việt Nam</span>
            </div>



            <div className="form-field">
                <label htmlFor="ing-group">Loại</label>
                <select
                    id="ing-group"
                    value={formData.groupId}
                    onChange={(e) => handleChange('groupId', e.target.value)}
                    disabled={submitting}
                >
                    <option value="">Chọn loại...</option>
                    {groups && groups.length > 0 ? (
                        groups.map((group) => (
                            <option key={group.id} value={group.id}>
                                {group.name}
                            </option>
                        ))
                    ) : (
                        <option value="" disabled>Không có loại</option>
                    )}
                </select>
                <span className="form-field__hint">Tùy chọn: phân loại nguyên liệu</span>
            </div>

            {errors.submit && (
                <div className="form-error-message">
                    <i className="ri-error-warning-line"></i>
                    {errors.submit}
                </div>
            )}

            <div className="form-actions">
                <button
                    type="button"
                    onClick={onCancel}
                    className="btn btn--secondary"
                    disabled={submitting}
                >
                    Hủy
                </button>
                <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={submitting}
                    onClick={() => console.log("Save Button Clicked")}
                >
                    {submitting ? (
                        <>
                            <i className="ri-loader-4-line ri-spin"></i>
                            {isEditMode ? 'Đang lưu...' : 'Đang thêm...'}
                        </>
                    ) : (
                        <>
                            <i className={isEditMode ? 'ri-save-line' : 'ri-add-line'}></i>
                            {isEditMode ? 'Lưu thay đổi' : 'Thêm nguyên liệu'}
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default IngredientsForm;