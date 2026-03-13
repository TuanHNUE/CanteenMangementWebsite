import React from "react";

const getLayoutMenuData = () => {

    const authUser = JSON.parse(localStorage.getItem('authUser') || '{}');
    const userPermissions = authUser.permissions || [];
    const userRole = authUser.role;

    const allMenuItems = [
        { label: "MAIN MENU", isHeader: true },
        {
            id: "dashboard",
            label: "Dashboard",
            icon: "ri-home-4-line",
            link: "/dashboard",

        },
        { label: "CANTEEN MODULE", isHeader: true, permissionCode: "CANTEEN" },
        {
            id: "canteen-config",
            label: "Cấu hình hệ thống",
            icon: "ri-settings-3-line",
            link: "/canteen/config",
            permissionCode: "CONFIG",
        },
        {
            id: "canteen-ingredients",
            label: "Quản lý nguyên liệu",
            icon: "ri-plant-line",
            link: "/canteen/ingredients",
            permissionCode: "INGREDIENTS",
        },
        {
            id: "canteen-dishes",
            label: "Quản lý món ăn",
            icon: "ri-restaurant-line",
            link: "/canteen/dishes",
            permissionCode: "DISHES",
        },
        {
            id: "canteen-menu",
            label: "Quản lý thực đơn",
            icon: "ri-file-list-3-line",
            link: "/canteen/menu",
            permissionCode: "MENU",
        },
        {
            id: "canteen-inventory",
            label: "Quản lý kho",
            icon: "ri-archive-line",
            link: "/canteen/inventory",
            permissionCode: "INVENTORY",
        },
        {
            id: "canteen-purchasing",
            label: "Quản lý mua hàng",
            icon: "ri-shopping-cart-line",
            link: "/canteen/purchasing",
            permissionCode: "PURCHASING",
        },
        {
            id: "canteen-registration",
            label: "Đăng ký suất ăn",
            icon: "ri-file-edit-line",
            link: "/canteen/registration",
            permissionCode: "REGISTRATION",
        },
        {
            id: "canteen-rating",
            label: "Đánh giá chất lượng",
            icon: "ri-star-line",
            link: "/canteen/rating",
            permissionCode: "RATING",
        },
        {
            id: "canteen-payment",
            label: "Thanh toán",
            icon: "ri-bank-card-line",
            link: "/canteen/payment",
            permissionCode: "PAYMENT",
        },
        { label: "BOOKING MODULE", isHeader: true, permissionCode: "BOOKING" },
        {
            id: "booking-rooms",
            label: "Quản lý phòng họp",
            icon: "ri-building-line",
            link: "/booking/rooms",
            permissionCode: "BOOKING_ROOM",
        },
        {
            id: "booking-vehicles",
            label: "Quản lý xe",
            icon: "ri-car-line",
            link: "/booking/vehicles",
            permissionCode: "BOOKING_CAR",
        },
        {
            id: "booking-dispatch",
            label: "Điều phối xe",
            icon: "ri-roadster-line",
            link: "/booking/dispatch",
            permissionCode: "DISPATCH",
        },
        {
            id: "booking-drivers",
            label: "Quản lý tài xế",
            icon: "ri-user-line",
            link: "/booking/drivers",
            permissionCode: "DRIVER",
        },
        { label: "SYSTEM", isHeader: true, permissionCode: "SYSTEM" },
        {
            id: "system-reports",
            label: "Báo cáo & Thống kê",
            icon: "ri-bar-chart-line",
            link: "/system/reports",
            permissionCode: "REPORT",
        },
        {
            id: "system-admin",
            label: "Quản trị hệ thống",
            icon: "ri-admin-line",
            permissionCode: "SYSTEM_ADMIN",
            children: [
                {
                    id: "catalog-org",
                    label: "Quản lý tổ chức",
                    icon: "ri-building-4-line",
                    link: "/system/admin",
                    permissionCode: "SYSTEM_ADMIN",
                },
                {
                    id: "catalog-payment",
                    label: "Quản lý thanh toán",
                    icon: "ri-money-dollar-circle-line",
                    link: "/system/payment-management",
                    permissionCode: "PAYMENT_ADMIN",
                },
                {
                    id: "catalog-menu",
                    label: "Quản lý danh mục",
                    icon: "ri-list-settings-line",
                    permissionCode: "CATALOG",
                    children: [
                        {
                            id: "catalog-warehouse",
                            label: "Kho hàng",
                            icon: "ri-archive-line",
                            link: "/canteen/inventory",
                            permissionCode: "INVENTORY",
                        },
                        {
                            id: "catalog-supplier",
                            label: "Nhà cung cấp",
                            icon: "ri-truck-line",
                            link: "/canteen/purchasing",
                            permissionCode: "PURCHASING",
                        },
                        // {
                        //     id: "catalog-product",
                        //     label: "Sản phẩm",
                        //     icon: "ri-box-3-line",
                        //     link: "/canteen/dishes",
                        //     permissionCode: "DISHES",
                        // },
                        {
                            id: "catalog-unit",
                            label: "Đơn vị tính",
                            icon: "ri-ruler-line",
                            link: "/system/admin/uom",
                            permissionCode: "SYSTEM_ADMIN",
                        },
                        // {
                        //     id: "catalog-dish-type",
                        //     label: "Loại món ăn",
                        //     icon: "ri-restaurant-2-line",
                        //     link: "/canteen/dishes",
                        //     permissionCode: "DISHES",
                        // },
                        // {
                        //     id: "catalog-menu-type",
                        //     label: "Loại thực đơn",
                        //     icon: "ri-file-list-2-line",
                        //     link: "/canteen/menu",
                        //     permissionCode: "MENU",
                        // },
                    ],
                },
            ],
        },
    ];


    // Recursive permission filter
    const filterMenuByPermissions = (items) => {
        return items.map(item => {
            // Headers pass through as-is
            if (item.isHeader) return item;

            // If item has children, filter them recursively first
            if (item.children && item.children.length > 0) {
                const filteredChildren = filterMenuByPermissions(item.children);

                // Keep parent if:
                // 1. User is ADMIN, OR
                // 2. Parent has no permission code (always visible), OR
                // 3. User has parent's permission, OR
                // 4. At least one child passed the filter
                if (userRole === 'ADMIN' ||
                    !item.permissionCode ||
                    userPermissions.includes(item.permissionCode) ||
                    filteredChildren.length > 0) {
                    return { ...item, children: filteredChildren };
                }
                return null; // Parent filtered out
            }

            // Leaf items: apply permission check
            if (userRole === 'ADMIN') return item;
            if (!item.permissionCode) return item;
            return userPermissions.includes(item.permissionCode) ? item : null;
        }).filter(item => item !== null);
    };

    const filteredMenu = filterMenuByPermissions(allMenuItems);

    // Remove empty headers (headers followed by another header or end of list)
    return filteredMenu.filter((item, index, arr) => {
        if (item.isHeader) {
            const nextItem = arr[index + 1];
            return nextItem && !nextItem.isHeader;
        }
        return true;
    });
};

const LayoutMenuData = () => {
    const menuItems = getLayoutMenuData();
    return <React.Fragment>{menuItems}</React.Fragment>;
};

export { getLayoutMenuData };
export default LayoutMenuData;