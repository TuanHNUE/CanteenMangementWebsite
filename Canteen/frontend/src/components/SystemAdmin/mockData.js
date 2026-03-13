// Mock Data for System Administration
// This file contains all sample data for users, roles, permissions, and departments

export const mockDepartments = [
    {
        id: 'dept-1',
        code: 'IT',
        name: 'Phòng Công nghệ thông tin',
        cost_center_code: 'CC-IT-001',
        created_at: '2023-01-15T08:00:00Z'
    },
    {
        id: 'dept-2',
        code: 'HR',
        name: 'Phòng Nhân sự',
        cost_center_code: 'CC-HR-001',
        created_at: '2023-01-15T08:00:00Z'
    },
    {
        id: 'dept-3',
        code: 'FIN',
        name: 'Phòng Tài chính - Kế toán',
        cost_center_code: 'CC-FIN-001',
        created_at: '2023-01-15T08:00:00Z'
    },
    {
        id: 'dept-4',
        code: 'ADMIN',
        name: 'Phòng Hành chính',
        cost_center_code: 'CC-ADM-001',
        created_at: '2023-01-15T08:00:00Z'
    },
    {
        id: 'dept-5',
        code: 'CANTEEN',
        name: 'Bộ phận Căng tin',
        cost_center_code: 'CC-CAN-001',
        created_at: '2023-01-15T08:00:00Z'
    },
    {
        id: 'dept-6',
        code: 'RECEPTION',
        name: 'Bộ phận Lễ tân',
        cost_center_code: 'CC-REC-001',
        created_at: '2023-01-20T08:00:00Z'
    },
    {
        id: 'dept-7',
        code: 'DISPATCH',
        name: 'Bộ phận Điều phối',
        cost_center_code: 'CC-DIS-001',
        created_at: '2023-01-20T08:00:00Z'
    },
    {
        id: 'dept-8',
        code: 'SALES',
        name: 'Phòng Kinh doanh',
        cost_center_code: 'CC-SAL-001',
        created_at: '2023-02-01T08:00:00Z'
    }
];

export const mockRoles = [
    {
        id: 'role-1',
        name: 'Nhân viên bếp',
        description: 'Nhân viên làm việc trong bếp, chuẩn bị món ăn',
        is_system_role: true
    },
    {
        id: 'role-2',
        name: 'Nhân viên',
        description: 'Nhân viên văn phòng thông thường',
        is_system_role: true
    },
    {
        id: 'role-3',
        name: 'Giám sát',
        description: 'Giám sát hoạt động và quản lý nhân viên',
        is_system_role: true
    },
    {
        id: 'role-4',
        name: 'Kế toán',
        description: 'Quản lý tài chính và kế toán',
        is_system_role: true
    },
    {
        id: 'role-5',
        name: 'Nhân viên điều phối',
        description: 'Điều phối xe và lịch trình',
        is_system_role: true
    },
    {
        id: 'role-6',
        name: 'Quản trị viên',
        description: 'Quản trị hệ thống và người dùng',
        is_system_role: false
    },
    {
        id: 'role-7',
        name: 'Lễ tân',
        description: 'Quản lý đặt phòng và tiếp đón',
        is_system_role: false
    }
];

export const mockPermissions = [
    // CBNV Module
    { id: 'perm-1', code: 'CBNV_VIEW_MENU', module: 'CBNV', description: 'Xem thực đơn' },
    { id: 'perm-2', code: 'CBNV_REGISTER_MEAL', module: 'CBNV', description: 'Đăng ký suất ăn' },
    { id: 'perm-3', code: 'CBNV_CANCEL_MEAL', module: 'CBNV', description: 'Hủy đăng ký suất ăn' },
    { id: 'perm-4', code: 'CBNV_VIEW_HISTORY', module: 'CBNV', description: 'Xem lịch sử đăng ký' },
    { id: 'perm-5', code: 'CBNV_RATE_FOOD', module: 'CBNV', description: 'Đánh giá món ăn' },
    { id: 'perm-6', code: 'CBNV_BOOK_ROOM', module: 'CBNV', description: 'Đặt phòng họp' },
    { id: 'perm-7', code: 'CBNV_BOOK_VEHICLE', module: 'CBNV', description: 'Đặt xe' },

    // CANTEEN Module
    { id: 'perm-8', code: 'CANTEEN_VIEW_REGISTRATION', module: 'CANTEEN', description: 'Xem đăng ký suất ăn' },
    { id: 'perm-9', code: 'CANTEEN_MANAGE_DISHES', module: 'CANTEEN', description: 'Quản lý món ăn' },
    { id: 'perm-10', code: 'CANTEEN_MANAGE_MENU', module: 'CANTEEN', description: 'Quản lý thực đơn' },
    { id: 'perm-11', code: 'CANTEEN_MANAGE_INGREDIENTS', module: 'CANTEEN', description: 'Quản lý nguyên liệu' },
    { id: 'perm-12', code: 'CANTEEN_MANAGE_INVENTORY', module: 'CANTEEN', description: 'Quản lý kho' },
    { id: 'perm-13', code: 'CANTEEN_CREATE_PURCHASE', module: 'CANTEEN', description: 'Tạo phiếu mua hàng' },
    { id: 'perm-14', code: 'CANTEEN_VIEW_RATINGS', module: 'CANTEEN', description: 'Xem đánh giá món ăn' },

    // RECEPTION Module
    { id: 'perm-15', code: 'RECEPTION_VIEW_BOOKINGS', module: 'RECEPTION', description: 'Xem đặt chỗ' },
    { id: 'perm-16', code: 'RECEPTION_MANAGE_ROOMS', module: 'RECEPTION', description: 'Quản lý phòng' },
    { id: 'perm-17', code: 'RECEPTION_APPROVE_ROOM', module: 'RECEPTION', description: 'Duyệt đặt phòng' },
    { id: 'perm-18', code: 'RECEPTION_CANCEL_BOOKING', module: 'RECEPTION', description: 'Hủy đặt chỗ' },
    { id: 'perm-19', code: 'RECEPTION_VIEW_SCHEDULE', module: 'RECEPTION', description: 'Xem lịch đặt phòng' },

    // ADMIN Module
    { id: 'perm-20', code: 'ADMIN_MANAGE_USERS', module: 'ADMIN', description: 'Quản lý người dùng' },
    { id: 'perm-21', code: 'ADMIN_MANAGE_ROLES', module: 'ADMIN', description: 'Quản lý vai trò' },
    { id: 'perm-22', code: 'ADMIN_MANAGE_PERMISSIONS', module: 'ADMIN', description: 'Quản lý quyền' },
    { id: 'perm-23', code: 'ADMIN_MANAGE_DEPARTMENTS', module: 'ADMIN', description: 'Quản lý phòng ban' },
    { id: 'perm-24', code: 'ADMIN_VIEW_REPORTS', module: 'ADMIN', description: 'Xem báo cáo' },
    { id: 'perm-25', code: 'ADMIN_MANAGE_SYSTEM', module: 'ADMIN', description: 'Quản lý hệ thống' },
    { id: 'perm-26', code: 'ADMIN_VIEW_LOGS', module: 'ADMIN', description: 'Xem nhật ký hệ thống' },

    // FINANCE Module
    { id: 'perm-27', code: 'FINANCE_VIEW_PAYMENTS', module: 'FINANCE', description: 'Xem thanh toán' },
    { id: 'perm-28', code: 'FINANCE_APPROVE_TOPUP', module: 'FINANCE', description: 'Duyệt nạp tiền' },
    { id: 'perm-29', code: 'FINANCE_MANAGE_PRICING', module: 'FINANCE', description: 'Quản lý giá' },
    { id: 'perm-30', code: 'FINANCE_VIEW_REVENUE', module: 'FINANCE', description: 'Xem doanh thu' },
    { id: 'perm-31', code: 'FINANCE_EXPORT_REPORTS', module: 'FINANCE', description: 'Xuất báo cáo tài chính' },
    { id: 'perm-32', code: 'FINANCE_MANAGE_BUDGET', module: 'FINANCE', description: 'Quản lý ngân sách' },
    { id: 'perm-33', code: 'FINANCE_RECONCILE', module: 'FINANCE', description: 'Đối soát công nợ' },

    // DISPATCH Module
    { id: 'perm-34', code: 'DISPATCH_VIEW_REQUESTS', module: 'DISPATCH', description: 'Xem yêu cầu xe' },
    { id: 'perm-35', code: 'DISPATCH_ASSIGN_VEHICLE', module: 'DISPATCH', description: 'Phân xe' },
    { id: 'perm-36', code: 'DISPATCH_MANAGE_DRIVERS', module: 'DISPATCH', description: 'Quản lý tài xế' },
    { id: 'perm-37', code: 'DISPATCH_MANAGE_VEHICLES', module: 'DISPATCH', description: 'Quản lý xe' },
    { id: 'perm-38', code: 'DISPATCH_VIEW_SCHEDULE', module: 'DISPATCH', description: 'Xem lịch trình' },
    { id: 'perm-39', code: 'DISPATCH_APPROVE_REQUEST', module: 'DISPATCH', description: 'Duyệt yêu cầu xe' },
    { id: 'perm-40', code: 'DISPATCH_REPORT_INCIDENT', module: 'DISPATCH', description: 'Báo cáo sự cố' }
];

export const mockRolePermissions = [
    // Nhân viên bếp
    { role_id: 'role-1', permission_id: 'perm-8' },
    { role_id: 'role-1', permission_id: 'perm-9' },
    { role_id: 'role-1', permission_id: 'perm-10' },
    { role_id: 'role-1', permission_id: 'perm-11' },
    { role_id: 'role-1', permission_id: 'perm-14' },

    // Nhân viên
    { role_id: 'role-2', permission_id: 'perm-1' },
    { role_id: 'role-2', permission_id: 'perm-2' },
    { role_id: 'role-2', permission_id: 'perm-3' },
    { role_id: 'role-2', permission_id: 'perm-4' },
    { role_id: 'role-2', permission_id: 'perm-5' },
    { role_id: 'role-2', permission_id: 'perm-6' },
    { role_id: 'role-2', permission_id: 'perm-7' },

    // Giám sát
    { role_id: 'role-3', permission_id: 'perm-1' },
    { role_id: 'role-3', permission_id: 'perm-2' },
    { role_id: 'role-3', permission_id: 'perm-3' },
    { role_id: 'role-3', permission_id: 'perm-4' },
    { role_id: 'role-3', permission_id: 'perm-5' },
    { role_id: 'role-3', permission_id: 'perm-8' },
    { role_id: 'role-3', permission_id: 'perm-14' },
    { role_id: 'role-3', permission_id: 'perm-24' },

    // Kế toán
    { role_id: 'role-4', permission_id: 'perm-27' },
    { role_id: 'role-4', permission_id: 'perm-28' },
    { role_id: 'role-4', permission_id: 'perm-29' },
    { role_id: 'role-4', permission_id: 'perm-30' },
    { role_id: 'role-4', permission_id: 'perm-31' },
    { role_id: 'role-4', permission_id: 'perm-32' },
    { role_id: 'role-4', permission_id: 'perm-33' },

    // Nhân viên điều phối
    { role_id: 'role-5', permission_id: 'perm-34' },
    { role_id: 'role-5', permission_id: 'perm-35' },
    { role_id: 'role-5', permission_id: 'perm-36' },
    { role_id: 'role-5', permission_id: 'perm-37' },
    { role_id: 'role-5', permission_id: 'perm-38' },
    { role_id: 'role-5', permission_id: 'perm-39' },
    { role_id: 'role-5', permission_id: 'perm-40' },

    // Quản trị viên - all permissions
    ...mockPermissions.map(p => ({ role_id: 'role-6', permission_id: p.id })),

    // Lễ tân
    { role_id: 'role-7', permission_id: 'perm-15' },
    { role_id: 'role-7', permission_id: 'perm-16' },
    { role_id: 'role-7', permission_id: 'perm-17' },
    { role_id: 'role-7', permission_id: 'perm-18' },
    { role_id: 'role-7', permission_id: 'perm-19' }
];

export const mockUsers = [
    {
        id: 'user-1',
        username: 'admin',
        employee_code: 'EMP001',
        full_name: 'Nguyễn Văn Admin',
        email: 'admin@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-4',
        role_id: 'role-6',
        is_active: true,
        created_at: '2023-01-10T08:00:00Z'
    },
    {
        id: 'user-2',
        username: 'nguyenvana',
        employee_code: 'EMP002',
        full_name: 'Nguyễn Văn A',
        email: 'nguyenvana@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-1',
        role_id: 'role-2',
        is_active: true,
        created_at: '2023-01-15T08:00:00Z'
    },
    {
        id: 'user-3',
        username: 'tranthib',
        employee_code: 'EMP003',
        full_name: 'Trần Thị B',
        email: 'tranthib@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-2',
        role_id: 'role-3',
        is_active: true,
        created_at: '2023-01-20T08:00:00Z'
    },
    {
        id: 'user-4',
        username: 'levanc',
        employee_code: 'EMP004',
        full_name: 'Lê Văn C',
        email: 'levanc@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-3',
        role_id: 'role-4',
        is_active: true,
        created_at: '2023-02-01T08:00:00Z'
    },
    {
        id: 'user-5',
        username: 'phamthid',
        employee_code: 'EMP005',
        full_name: 'Phạm Thị D',
        email: 'phamthid@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-5',
        role_id: 'role-1',
        is_active: true,
        created_at: '2023-02-05T08:00:00Z'
    },
    {
        id: 'user-6',
        username: 'hoangvane',
        employee_code: 'EMP006',
        full_name: 'Hoàng Văn E',
        email: 'hoangvane@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-7',
        role_id: 'role-5',
        is_active: true,
        created_at: '2023-02-10T08:00:00Z'
    },
    {
        id: 'user-7',
        username: 'vuthif',
        employee_code: 'EMP007',
        full_name: 'Vũ Thị F',
        email: 'vuthif@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-6',
        role_id: 'role-7',
        is_active: true,
        created_at: '2023-02-15T08:00:00Z'
    },
    {
        id: 'user-8',
        username: 'dangvang',
        employee_code: 'EMP008',
        full_name: 'Đặng Văn G',
        email: 'dangvang@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-8',
        role_id: 'role-2',
        is_active: true,
        created_at: '2023-03-01T08:00:00Z'
    },
    {
        id: 'user-9',
        username: 'buithih',
        employee_code: 'EMP009',
        full_name: 'Bùi Thị H',
        email: 'buithih@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-1',
        role_id: 'role-2',
        is_active: false,
        created_at: '2023-03-05T08:00:00Z'
    },
    {
        id: 'user-10',
        username: 'dovani',
        employee_code: 'EMP010',
        full_name: 'Đỗ Văn I',
        email: 'dovani@company.com',
        password_hash: 'hashed_password',
        department_id: 'dept-5',
        role_id: 'role-1',
        is_active: true,
        created_at: '2023-03-10T08:00:00Z'
    }
];
