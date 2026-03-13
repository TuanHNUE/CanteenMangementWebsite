
export const MOCK_UNITS = [
    { id: 'DEP_IT', label: 'Phòng Công Nghệ', parentId: 'all', type: 'unit' },
    { id: 'DEP_HR', label: 'Phòng Nhân Sự', parentId: 'all', type: 'unit' },
    { id: 'DEP_OPS', label: 'Phòng Vận Hành', parentId: 'all', type: 'unit' },
    { id: 'DEP_UNASSIGNED', label: 'Chưa thuộc phòng/nhóm', parentId: 'all', type: 'unit' }
];

export const MOCK_GROUPS = [
    { id: 'GRP_AI', label: 'Team AI & Data', parentId: 'DEP_IT', type: 'group' },
    { id: 'GRP_WEB', label: 'Team Web Frontend', parentId: 'DEP_IT', type: 'group' },
    { id: 'GRP_MOBILE', label: 'Team Mobile App', parentId: 'DEP_IT', type: 'group' },
    { id: 'GRP_SYS', label: 'Team System & DevOps', parentId: 'DEP_IT', type: 'group' },

    { id: 'GRP_REC', label: 'Tuyển dụng (Recruitment)', parentId: 'DEP_HR', type: 'group' },
    { id: 'GRP_CB', label: 'Lương thưởng (C&B)', parentId: 'DEP_HR', type: 'group' },

    { id: 'GRP_WH', label: 'Kho & Vật tư', parentId: 'DEP_OPS', type: 'group' },
    { id: 'GRP_LOG', label: 'Vận chuyển & Điều phối', parentId: 'DEP_OPS', type: 'group' },
    { id: 'GRP_KIT', label: 'Bếp trung tâm', parentId: 'DEP_OPS', type: 'group' }
];

export const MOCK_MEMBERS = [
    { id: 'usr_ADM01', name: 'Nguyễn Văn An', parentId: 'DEP_IT', email: 'an.nguyen@demo.com', code: 'ADM01', title: 'IT Manager', status: 'active', gender: 'Male', phone: '0909123456', address: 'Ba Đình, Hà Nội' },
    { id: 'usr_ITM01', name: 'Trần Thị Bình', parentId: 'GRP_WEB', email: 'binh.tran@demo.com', code: 'ITM01', title: 'Tech Lead', status: 'active', gender: 'Female', phone: '0909123457', address: 'Cầu Giấy, Hà Nội' },


    { id: 'usr_WEB01', name: 'Lê Văn Cường', parentId: 'GRP_WEB', email: 'cuong.le@demo.com', code: 'WEB01', title: 'Frontend Developer', status: 'active', gender: 'Male', phone: '0909123458', address: 'Thanh Xuân, Hà Nội' },
    { id: 'usr_WEB02', name: 'Phạm Thị Dung', parentId: 'GRP_WEB', email: 'dung.pham@demo.com', code: 'WEB02', title: 'Frontend Developer', status: 'active', gender: 'Female', phone: '0909123459', address: 'Đống Đa, Hà Nội' },
    { id: 'usr_WEB03', name: 'Hoàng Văn Em', parentId: 'GRP_WEB', email: 'em.hoang@demo.com', code: 'WEB03', title: 'Backend Developer', status: 'active', gender: 'Male', phone: '0909123460', address: 'Hà Đông, Hà Nội' },


    { id: 'usr_MOB01', name: 'Ngô Thị Giang', parentId: 'GRP_MOBILE', email: 'giang.ngo@demo.com', code: 'MOB01', title: 'Mobile Developer', status: 'active', gender: 'Female', phone: '0909123461', address: 'Hoàng Mai, Hà Nội' },
    { id: 'usr_MOB02', name: 'Đặng Văn Hải', parentId: 'GRP_MOBILE', email: 'hai.dang@demo.com', code: 'MOB02', title: 'iOS Developer', status: 'inactive', gender: 'Male', phone: '0909123462', address: 'Long Biên, Hà Nội' },


    { id: 'usr_AI01', name: 'Bùi Thị Hoa', parentId: 'GRP_AI', email: 'hoa.bui@demo.com', code: 'AI01', title: 'Data Scientist', status: 'active', gender: 'Female', phone: '0909123463', address: 'Hai Bà Trưng, Hà Nội' },
    { id: 'usr_AI02', name: 'Đỗ Văn Hùng', parentId: 'GRP_AI', email: 'hung.do@demo.com', code: 'AI02', title: 'AI Engineer', status: 'active', gender: 'Male', phone: '0909123464', address: 'Tây Hồ, Hà Nội' },


    { id: 'usr_SYS01', name: 'Hồ Văn Khanh', parentId: 'GRP_SYS', email: 'khanh.ho@demo.com', code: 'SYS01', title: 'DevOps Engineer', status: 'active', gender: 'Male', phone: '0909123465', address: 'Nam Từ Liêm, Hà Nội' },


    { id: 'usr_HR01', name: 'Lý Thị Lan', parentId: 'DEP_HR', email: 'lan.ly@demo.com', code: 'HR01', title: 'HR Director', status: 'active', gender: 'Female', phone: '0909123466', address: 'Bắc Từ Liêm, Hà Nội' },

    { id: 'usr_REC01', name: 'Mai Văn Minh', parentId: 'GRP_REC', email: 'minh.mai@demo.com', code: 'REC01', title: 'Recruiter', status: 'active', gender: 'Male', phone: '0909123467', address: 'Hoàn Kiếm, Hà Nội' },
    { id: 'usr_REC02', name: 'Nguyễn Thị Nga', parentId: 'GRP_REC', email: 'nga.nguyen@demo.com', code: 'REC02', title: 'Recruiter', status: 'active', gender: 'Female', phone: '0909123468', address: 'Sóc Sơn, Hà Nội' },

    { id: 'usr_CB01', name: 'Trần Văn Oanh', parentId: 'GRP_CB', email: 'oanh.tran@demo.com', code: 'CB01', title: 'C&B Specialist', status: 'warning', gender: 'Male', phone: '0909123469', address: 'Đông Anh, Hà Nội' },


    { id: 'usr_OPS01', name: 'Lê Thị Phương', parentId: 'DEP_OPS', email: 'phuong.le@demo.com', code: 'OPS01', title: 'Operations Manager', status: 'active', gender: 'Female', phone: '0909123470', address: 'Gia Lâm, Hà Nội' },

    { id: 'usr_WH01', name: 'Phạm Văn Quân', parentId: 'GRP_WH', email: 'quan.pham@demo.com', code: 'WH01', title: 'Warehouse Keeper', status: 'active', gender: 'Male', phone: '0909123471', address: 'Thanh Trì, Hà Nội' },
    { id: 'usr_WH02', name: 'Hoàng Thị Quỳnh', parentId: 'GRP_WH', email: 'quynh.hoang@demo.com', code: 'WH02', title: 'Stock Clerk', status: 'active', gender: 'Female', phone: '0909123472', address: 'Mê Linh, Hà Nội' },

    { id: 'usr_LOG01', name: 'Vũ Văn Sơn', parentId: 'GRP_LOG', email: 'son.vu@demo.com', code: 'LOG01', title: 'Logistics Coordinator', status: 'active', gender: 'Male', phone: '0909123473', address: 'Thường Tín, Hà Nội' },

    { id: 'usr_KIT01', name: 'Đặng Thị Thảo', parentId: 'GRP_KIT', email: 'thao.dang@demo.com', code: 'KIT01', title: 'Head Chef', status: 'active', gender: 'Female', phone: '0909123474', address: 'Phú Xuyên, Hà Nội' },
    { id: 'usr_KIT02', name: 'Bùi Văn Tuấn', parentId: 'GRP_KIT', email: 'tuan.bui@demo.com', code: 'KIT02', title: 'Chef', status: 'active', gender: 'Male', phone: '0909123475', address: 'Hoài Đức, Hà Nội' },


    { id: 'usr_UNK01', name: 'Đỗ Thị Uyên', parentId: 'DEP_UNASSIGNED', email: 'uyen.do@demo.com', code: 'UNK01', title: 'Intern', status: 'warning', gender: 'Female', phone: '0909123476', address: 'Đan Phượng, Hà Nội' },
    { id: 'usr_UNK02', name: 'Hồ Văn Vinh', parentId: 'DEP_UNASSIGNED', email: 'vinh.ho@demo.com', code: 'UNK02', title: 'Intern', status: 'inactive', gender: 'Male', phone: '0909123477', address: 'Thạch Thất, Hà Nội' },
];

export const MOCK_TREE_DATA = buildTree(MOCK_UNITS, MOCK_GROUPS, MOCK_MEMBERS);


function buildTree(units, groups, members) {
    const nodeMap = {};


    const root = {
        id: 'all',
        label: 'Tất cả',
        type: 'root',
        children: [],
        count: 0
    };
    nodeMap['all'] = root;


    units.forEach(u => {
        nodeMap[u.id] = { ...u, type: 'unit', children: [], count: 0 };
    });
    groups.forEach(g => {
        nodeMap[g.id] = { ...g, type: 'group', children: [], count: 0 };
    });
    members.forEach(m => {
        nodeMap[m.id] = {
            ...m,
            label: m.name, 
            type: 'account',
            data: m
        };
    });


    members.forEach(m => {
        const parent = nodeMap[m.parentId];
        if (parent) {
            parent.children.push(nodeMap[m.id]);
        } else {
            console.warn(`Parent ${m.parentId} not found for user ${m.id}`);
        }
    });


    groups.forEach(g => {
        const parent = nodeMap[g.parentId];
        if (parent) {
            parent.children.push(nodeMap[g.id]);
        }
    });


    units.forEach(u => {
        const parent = nodeMap[u.parentId];
        if (parent) {
            parent.children.push(nodeMap[u.id]);
        }
    });


    const calculateCount = (node) => {
        if (node.type === 'account') {
            return 1;
        }
        let total = 0;
        if (node.children && node.children.length > 0) {
            node.children.forEach(child => {
                total += calculateCount(child);
            });
        }
        node.count = total;
        return total;
    };

    calculateCount(root);
    return [root]; 
};


export const getMembersFromNode = (node, parentLabel = '') => {
    let members = [];
    if (node.type === 'account') {
        members.push({
            id: node.id,
            ...node.data,
            department: parentLabel || 'N/A'
        });
    }
    const currentLabel = node.type === 'root' ? '' : node.label;
    if (node.children) {
        node.children.forEach(child => {
            members = [...members, ...getMembersFromNode(child, currentLabel)];
        });
    }
    return members;
};

export const getUniqueTitles = () => {
    const titles = new Set(MOCK_MEMBERS.map(m => m.title));
    return Array.from(titles).sort();
};
