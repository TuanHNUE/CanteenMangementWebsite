import axios from './axiosClient';

const API_URL = '/departments';

const transformNode = (node) => {
    let type = 'unit'; // Mặc định là đơn vị

    if (node.type === 'GROUP') type = 'group';

    if (node.id === 'DEP_UNASSIGNED' || node.id === 'UNASSIGNED') type = 'root';

    // Nhận diện User
    if (node.type === 'ACCOUNT') type = 'account';

    return {
        id: node.id,
        label: node.name,
        code: node.code,
        type: type,
        count: node.memberCount || 0,
        parentId: node.parentId,

        status: node.status || (node.isActive === false ? 'inactive' : 'active'),


        email: node.email || '',
        employeeCode: node.employeeCode || node.code || '',
        phone: node.phone || node.phoneNumber || '',
        address: node.address || '',
        jobTitle: node.jobTitle || '',
        gender: node.gender || 'Male',
        position: node.position || '',

        roleId: node.roleId,
        departmentId: node.departmentId,

        isCostCenter: node.isCostCenter,
        bank: node.bankName,
        accountNumber: node.bankAccount,
        passwordHash: node.passwordHash,
        password_hash: node.password_hash,
        children: node.children ? node.children.map(transformNode) : [],
    };
};

const departmentService = {
    getTree: async () => {
        try {
            const res = await axios.get(`${API_URL}/tree`);

            let finalData = [];

            if (res.success && Array.isArray(res.data)) {
                finalData = res.data;
            }
            else if (res.data && res.data.success && Array.isArray(res.data.data)) {
                finalData = res.data.data;
            }

            if (finalData.length > 0 || (res.success && finalData.length === 0)) {
                const mappedData = finalData.map(transformNode);

                const totalCount = mappedData.reduce((sum, node) => sum + (node.count || 0), 0);

                const rootNode = {
                    id: 'all',
                    label: 'Tất cả (Công ty)',
                    type: 'root',
                    children: mappedData,
                    count: totalCount,
                    isExpanded: true
                };

                return [rootNode];
            }

            return [];
        } catch (error) {
            console.error("Lỗi lấy cây phòng ban:", error);
            return [];
        }
    },

    getMembers: async (id) => {
        try {
            let url = `${API_URL}/${id}/members`;
            if (id === 'all') url = '/users';

            const res = await axios.get(url);

            if (res.success) return res.data;
            if (res.data && res.data.success) return res.data.data;

            return [];
        } catch (error) {
            console.error("Lỗi lấy danh sách thành viên:", error);
            return [];
        }
    },

    create: async (data) => {
        const payload = {
            code: data.code,
            name: data.name,
            parentId: (data.parentId === 'all' || !data.parentId) ? null : Number(data.parentId),
            type: data.type === 'group' ? 'GROUP' : 'UNIT',
            isCostCenter: data.isCostCenter,
            bankName: data.bank,
            bankAccount: data.accountNumber,
            orgId: 1,
        };
        return axios.post(API_URL, payload);
    },

    update: async (id, data) => {
        const payload = {
            code: data.code,
            name: data.name,
            isCostCenter: data.isCostCenter,
            bankName: data.bank,
            bankAccount: data.accountNumber,
        };
        return axios.put(`${API_URL}/${id}`, payload);
    },

    delete: async (id) => {
        return axios.delete(`${API_URL}/${id}`);
    },

    move: async (id, newParentId) => {
        const pid = newParentId === 'all' ? null : Number(newParentId);
        return axios.put(`${API_URL}/${id}`, { parentId: pid });
    },

    moveUser: async (userId, newDeptId) => {
        const pid = newDeptId === 'all' ? null : Number(newDeptId);
        return axios.put(`/users/${userId}`, {
            department_id: pid
        });
    }
};

export default departmentService;