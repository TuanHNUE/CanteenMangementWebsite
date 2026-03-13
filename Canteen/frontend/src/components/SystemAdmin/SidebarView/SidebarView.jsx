import React, { useState, useEffect } from 'react';
import userService from '../../../services/userService';
import { useToast } from '../../Common/ToastNotification';

const SidebarView = ({ initialSelected = [], onChange, readOnly = false, readonlyPermissionIds = [] }) => {
    const { toast } = useToast();
    const [selectedIds, setSelectedIds] = useState([]);
    const [expandedIds, setExpandedIds] = useState([]);
    const [menuStructure, setMenuStructure] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMenuStructure();
    }, []);

    useEffect(() => {
        if (Array.isArray(initialSelected)) {
            setSelectedIds(initialSelected.map(id => id.toString()));
        }
    }, [initialSelected]);

    /**
     * Cấu trúc menu quyền tĩnh — nguồn chính xác cho panel phân quyền.
     * Thêm/xóa mục tại đây để cập nhật giao diện.
     */
    const STATIC_PERMISSION_GROUPS = [
        {
            id: 'canteen', label: 'CANTEEN MODULE',
            children: [
                { id: 'CONFIG', code: 'CONFIG', label: 'Cấu hình hệ thống' },
                { id: 'INGREDIENTS', code: 'INGREDIENTS', label: 'Quản lý nguyên liệu' },
                { id: 'DISHES', code: 'DISHES', label: 'Quản lý món ăn' },
                { id: 'MENU', code: 'MENU', label: 'Quản lý thực đơn' },
                { id: 'INVENTORY', code: 'INVENTORY', label: 'Quản lý kho' },
                { id: 'PURCHASING', code: 'PURCHASING', label: 'Quản lý mua hàng' },
                { id: 'REGISTRATION', code: 'REGISTRATION', label: 'Đăng ký suất ăn' },
                { id: 'RATING', code: 'RATING', label: 'Đánh giá chất lượng' },
                { id: 'PAYMENT', code: 'PAYMENT', label: 'Thanh toán' },
            ]
        },
        {
            id: 'booking', label: 'BOOKING MODULE',
            children: [
                { id: 'BOOKING_ROOM', code: 'BOOKING_ROOM', label: 'Quản lý phòng họp' },
                { id: 'BOOKING_CAR', code: 'BOOKING_CAR', label: 'Quản lý xe' },
                { id: 'DISPATCH', code: 'DISPATCH', label: 'Điều phối xe' },
                { id: 'DRIVER', code: 'DRIVER', label: 'Quản lý tài xế' },
            ]
        },
        {
            id: 'system', label: 'SYSTEM',
            children: [
                { id: 'REPORT', code: 'REPORT', label: 'Báo cáo & Thống kê' },
                { id: 'SYSTEM_ADMIN', code: 'SYSTEM_ADMIN', label: 'Quản trị hệ thống' },
                { id: 'PAYMENT_ADMIN', code: 'PAYMENT_ADMIN', label: 'Quản lý thanh toán' },
                { id: 'CATALOG', code: 'CATALOG', label: 'Quản lý danh mục' },
            ]
        },
    ];

    /**
     * Merge API data với STATIC_PERMISSION_GROUPS:
     * Ư u tiên numeric id từ API để lưu được; mục nào API chưa có thì giữ string code.
     */
    const mergeWithStaticGroups = (apiGroups) => {
        return STATIC_PERMISSION_GROUPS.map(staticGroup => {
            const apiGroup = apiGroups.find(g => g.id === staticGroup.id);
            if (!apiGroup) return staticGroup;

            const apiChildByCode = {};
            (apiGroup.children || []).forEach(c => { apiChildByCode[c.code] = c; });

            const mergedChildren = staticGroup.children.map(staticItem => {
                const apiItem = apiChildByCode[staticItem.code];
                return apiItem ? { ...staticItem, id: apiItem.id } : staticItem;
            });

            return { ...apiGroup, children: mergedChildren };
        });
    };

    const fetchMenuStructure = async () => {
        try {
            const res = await userService.getPermissionsTree();
            const merged = res.success
                ? mergeWithStaticGroups(res.data)
                : STATIC_PERMISSION_GROUPS;
            setMenuStructure(merged);
            setExpandedIds(merged.map(m => m.id.toString()));
        } catch (error) {
            console.error("Error fetching menu structure:", error);
            setMenuStructure(STATIC_PERMISSION_GROUPS);
            setExpandedIds(STATIC_PERMISSION_GROUPS.map(m => m.id.toString()));
        } finally {
            setLoading(false);
        }
    };

    const handleToggleExpand = (id) => {
        const idStr = id.toString();
        if (expandedIds.includes(idStr)) {
            setExpandedIds(expandedIds.filter(eid => eid !== idStr));
        } else {
            setExpandedIds([...expandedIds, idStr]);
        }
    };

    const handleCheck = (id, checked, children = []) => {
        if (readOnly) return;

        const idStr = id.toString();

        if (!checked) {
            const readonlyStrs = readonlyPermissionIds.map(rid => rid.toString());
            const itemsToCheck = [idStr, ...children.map(c => c.id.toString())];

            const hasReadonly = itemsToCheck.some(item => readonlyStrs.includes(item));

            if (hasReadonly) {
                toast.warning("Đây là quyền mặc định không thể xóa!");
                return;
            }
        }

        let newSelected = [...selectedIds];

        if (checked) {
            if (!newSelected.includes(idStr)) newSelected.push(idStr);
            children.forEach(child => {
                const childIdStr = child.id.toString();
                if (!newSelected.includes(childIdStr)) newSelected.push(childIdStr);
            });
        } else {
            newSelected = newSelected.filter(sid => sid !== idStr);
            const childIdsStr = children.map(c => c.id.toString());
            newSelected = newSelected.filter(sid => !childIdsStr.includes(sid));
        }

        setSelectedIds(newSelected);
        if (onChange) {
            onChange(newSelected);
        }
    };

    const isItemChecked = (id) => selectedIds.includes(id.toString());

    const isGroupChecked = (group) => {
        if (!group.children || group.children.length === 0) return selectedIds.includes(group.id.toString());
        return group.children.every(child => selectedIds.includes(child.id.toString()));
    };

    if (loading) return (
        <div className="text-center p-3">
            <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
            <span className="ms-2 small text-muted">Đang tải menu...</span>
        </div>
    );

    return (
        <div className="sidebar-view-tree border rounded p-3 bg-white" style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {menuStructure.length === 0 ? (
                <div className="text-center text-muted py-4">Không có dữ liệu menu</div>
            ) : (
                <div className="list-group list-group-flush">
                    {menuStructure.map(group => {
                        const groupIdStr = group.id.toString();
                        const isExpanded = expandedIds.includes(groupIdStr);
                        const groupChecked = isGroupChecked(group);

                        return (
                            <div key={groupIdStr} className="mb-2">
                                <div className="d-flex align-items-center bg-light p-2 rounded">
                                    <i
                                        className={`ri-arrow-${isExpanded ? 'down' : 'right'}-s-line me-2 cursor-pointer`}
                                        onClick={() => handleToggleExpand(group.id)}
                                    ></i>
                                    <div className="form-check mb-0 me-2 d-flex align-items-center">
                                        <input
                                            type="checkbox"
                                            className="form-check-input mt-0"
                                            checked={groupChecked}
                                            disabled={readOnly}
                                            onChange={(e) => handleCheck(group.id, e.target.checked, group.children)}
                                            id={`chk_${groupIdStr}`}
                                        />
                                    </div>
                                    <label className="mb-0 fw-bold cursor-pointer form-check-label" htmlFor={`chk_${groupIdStr}`} onClick={() => handleToggleExpand(group.id)}>
                                        {group.label}
                                    </label>
                                </div>

                                {isExpanded && (
                                    <div className="ms-4 mt-1 border-start ps-2">
                                        {group.children.map(item => {
                                            const itemIdStr = item.id.toString();
                                            return (
                                                <div key={itemIdStr} className="d-flex align-items-center py-1">
                                                    <div className="form-check mb-0 me-2 d-flex align-items-center">
                                                        <input
                                                            type="checkbox"
                                                            className="form-check-input mt-0"
                                                            checked={isItemChecked(item.id)}
                                                            disabled={readOnly}
                                                            onChange={(e) => handleCheck(item.id, e.target.checked)}
                                                            id={`chk_${itemIdStr}`}
                                                        />
                                                    </div>
                                                    <label className="mb-0 form-check-label" htmlFor={`chk_${itemIdStr}`}>{item.label}</label>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SidebarView;
