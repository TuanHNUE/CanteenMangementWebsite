let mockWarehouses = [
    {
        id: 1,
        warehouse_code: "WH_MAIN",
        warehouse_name: "Kho Tổng (Bếp chính)",
        description: "Kho chứa gạo, gia vị, đồ khô",
        location: "Bếp Trung Tâm, Tầng 1",
        area: 150.5,
        capacity: 10000,
        manager: "Phạm Văn Quân",
        phone: "0909123471",
        status: "active",
        departmentId: 10,
    },
    {
        id: 2,
        warehouse_code: "WH_COLD",
        warehouse_name: "Kho Lạnh",
        description: "Kho chứa rau củ, thịt cá",
        location: "Khu B, Cạnh bãi xe tải",
        area: 50.0,
        capacity: 2000,
        manager: "Phạm Văn Quân",
        phone: "0909123471",
        status: "active",
        departmentId: 10,
    },
    {
        id: 3,
        warehouse_code: "WH_FROZEN_01",
        warehouse_name: "Kho Đông Lạnh 1",
        description: "Kho bảo quản thực phẩm đông lạnh sâu (-18 độ C)",
        location: "Khu B, Cạnh Kho Lạnh",
        area: 30.0,
        capacity: 1500,
        manager: "Nguyễn Văn A",
        phone: "0909123456",
        status: "active",
        departmentId: 10,
    },
    {
        id: 4,
        warehouse_code: "WH_NONFOOD",
        warehouse_name: "Kho Vật Tư Tiêu Hao",
        description: "Lưu trữ bao bì, dụng cụ vệ sinh, đồ dùng 1 lần",
        location: "Tầng hầm B1",
        area: 45.0,
        capacity: 500,
        manager: "Trần Thị B",
        phone: "0909123789",
        status: "inactive",
        departmentId: 10,
    },
    {
        id: 5,
        warehouse_code: "WH_MAINTENANCE",
        warehouse_name: "Kho Bảo Trì",
        description: "Đang sửa chữa nâng cấp",
        location: "Khu Kỹ Thuật",
        area: 25.0,
        capacity: 0,
        manager: "Lê Văn C",
        phone: "0909123111",
        status: "maintenance"
    }
];

const mockWarehouseService = {
    getAll: async () => {
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log("Fetching mock warehouses:", mockWarehouses);
                resolve([...mockWarehouses]);
            }, 500);
        });
    },

    create: async (warehouseData) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const newId = mockWarehouses.length > 0 ? Math.max(...mockWarehouses.map(w => w.id)) + 1 : 1;
                const newWarehouse = {
                    ...warehouseData,
                    id: newId
                };
                mockWarehouses.push(newWarehouse);
                resolve(newWarehouse);
            }, 500);
        });
    },

    update: async (id, warehouseData) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockWarehouses.findIndex(w => w.id === id);
                if (index !== -1) {
                    mockWarehouses[index] = {
                        ...mockWarehouses[index],
                        ...warehouseData
                    };
                    resolve(mockWarehouses[index]);
                } else {
                    reject(new Error("Warehouse not found"));
                }
            }, 500);
        });
    },

    delete: async (id) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = mockWarehouses.findIndex(w => w.id === id);
                if (index !== -1) {
                    mockWarehouses.splice(index, 1);
                    resolve({ success: true });
                } else {
                    reject(new Error("Warehouse not found"));
                }
            }, 500);
        });
    }
};

export default mockWarehouseService;
