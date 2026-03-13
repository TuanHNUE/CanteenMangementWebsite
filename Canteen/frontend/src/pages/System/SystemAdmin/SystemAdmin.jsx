import React, { useState, useEffect, useMemo } from 'react';
import { Container, Button, Input, Dropdown, DropdownToggle, DropdownMenu, DropdownItem, Modal, ModalHeader, ModalBody, ModalFooter, Label } from 'reactstrap';
import './SystemAdmin.scss';
import { useToast } from '../../../components/Common/ToastNotification';
import ConfirmModal from '../../../components/Common/ConfirmModal';


import departmentService from '../../../services/departmentService';
import userService from '../../../services/userService';


import TreeView from '../../../components/SystemAdmin/TreeView/TreeView';
import MemberTable from '../../../components/SystemAdmin/MemberTable/MemberTable';
import SidebarView from '../../../components/SystemAdmin/SidebarView/SidebarView';
import UserDetailDrawer from '../../../components/SystemAdmin/UserDetailDrawer/UserDetailDrawer';
import AddUserModal from '../../../components/SystemAdmin/AddUserModal/AddUserModal';
import { exportMembersToCSV, downloadSampleCSV, parseImportFile } from '../../../components/SystemAdmin/Excel/ExcelHelper.jsx';
import ExcelPreviewTable from '../../../components/SystemAdmin/Excel/ExcelPreviewTable.jsx';

const SystemAdmin = () => {
    const { toast } = useToast();


    const [treeData, setTreeData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isTableLoading, setIsTableLoading] = useState(false);
    const [selectedNode, setSelectedNode] = useState(null);
    const [members, setMembers] = useState([]);

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);


    const [menuConfigModalOpen, setMenuConfigModalOpen] = useState(false);
    const [selectedMenuItems, setSelectedMenuItems] = useState([]);


    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [titles, setTitles] = useState([]);

    const [treeSearchTerm, setTreeSearchTerm] = useState('');
    const [memberSearchTerm, setMemberSearchTerm] = useState('');


    const [userDetailOpen, setUserDetailOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);


    const [addUserModalOpen, setAddUserModalOpen] = useState(false);
    const toggleAddUserModal = () => setAddUserModalOpen(!addUserModalOpen);


    const [importModalOpen, setImportModalOpen] = useState(false);
    const [importPreviewData, setImportPreviewData] = useState([]);


    const [selectedMemberIds, setSelectedMemberIds] = useState([]);


    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        title: '',
        message: '',
        confirmText: 'Xác nhận',
        cancelText: 'Hủy',
        variant: 'danger',
        onConfirm: () => { }
    });

    const toggleConfirmDialog = () => {
        setConfirmDialog(prev => ({ ...prev, isOpen: !prev.isOpen }));
    };

    const [dropdownOpen, setDropdownOpen] = useState({
        title: false,
        status: false,
        reload: false,
        import: false,
        export: false,
        batch: false,
        admin: false
    });

    const toggleDropdown = (name) => {
        setDropdownOpen(prev => ({ ...prev, [name]: !prev[name] }));
    };

    const onMouseEnter = (name) => {
        setDropdownOpen(prev => ({ ...prev, [name]: true }));
    };

    const onMouseLeave = (name) => {
        setDropdownOpen(prev => ({ ...prev, [name]: false }));
    };



    const fetchTreeData = async () => {
        setIsLoading(true);
        try {
            const data = await departmentService.getTree();
            setTreeData(data);

            if (data.length > 0 && !selectedNode) {
                setTimeout(() => handleNodeSelect(data[0]), 0);
            }
        } catch (error) {
            console.error(error);
            toast.error("Không thể tải cấu trúc phòng ban");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTreeData();
    }, []);

    const handleNodeSelect = async (node) => {
        setSelectedNode(node);
        setIsTableLoading(true);

        try {
            if (node.type?.toLowerCase() === 'account') {

                const memberData = await departmentService.getMembers(node.id);

                if (memberData && memberData.length > 0) {
                    const u = memberData[0];
                    const formattedMember = [{
                        ...u,
                        id: u.id,
                        username: u.username,
                        employeeCode: u.employeeCode,
                        name: u.fullName,
                        email: u.email,
                        gender: u.gender,
                        title: u.jobTitle || 'N/A',
                        position: u.role?.name || 'N/A',
                        department: u.department?.name || 'N/A',
                        phone: u.phoneNumber,
                        address: u.address,
                        avatar: u.avatarUrl,
                        status: u.isActive ? 'active' : 'locked',
                        passwordHash: u.passwordHash || u.password_hash,

                        roleId: u.roleId,
                        departmentId: u.departmentId
                    }];
                    setMembers(formattedMember);
                }
            } else {
                const membersData = await departmentService.getMembers(node.id);
                if (membersData && Array.isArray(membersData)) {
                    const formattedMembers = membersData.map(u => ({
                        ...u,
                        id: u.id,
                        username: u.username,
                        employeeCode: u.employeeCode,
                        name: u.fullName,
                        email: u.email,
                        gender: u.gender,
                        title: u.jobTitle || 'N/A',
                        position: u.role?.name || 'N/A',
                        department: u.department?.name || node.label,
                        phone: u.phoneNumber,
                        address: u.address,
                        avatar: u.avatarUrl,
                        status: u.isActive ? 'active' : 'locked',
                        passwordHash: u.passwordHash || u.password_hash,

                        roleId: u.roleId,
                        departmentId: u.departmentId
                    }));
                    setMembers(formattedMembers);
                } else {
                    setMembers([]);
                }
            }
        } catch (error) {
            console.error("Fetch members error:", error);
            toast.error("Lỗi tải thông tin nhân viên");
            setMembers([]);
        } finally {
            setIsTableLoading(false);
        }
    };



    const handleMoveNode = async (draggedId, targetParentId) => {
        try {
            const findNodeById = (nodes, id) => {
                for (let node of nodes) {
                    if (node.id === id) return node;
                    if (node.children) {
                        const found = findNodeById(node.children, id);
                        if (found) return found;
                    }
                }
                return null;
            };

            const draggedNode = findNodeById(treeData, draggedId);

            const newParentId = targetParentId === 'all' ? null : Number(targetParentId);

            if (!draggedNode) return;

            if (draggedNode.type === 'account') {
                await departmentService.moveUser(draggedId, newParentId);
                toast.success(`Đã điều chuyển nhân sự ${draggedNode.label}`);
            } else {
                await departmentService.move(draggedId, targetParentId);
                toast.success(`Đã di chuyển đơn vị ${draggedNode.label}`);
            }

            fetchTreeData();

        } catch (error) {
            console.error("Lỗi kéo thả:", error);
            toast.error(error.response?.data?.message || "Di chuyển bằng tay thất bại");
        }
    };

    const [highlightedIds, setHighlightedIds] = useState([]);
    const [autoExpandedIds, setAutoExpandedIds] = useState([]);

    useEffect(() => {
        if (!treeData.length) return;

        const term = treeSearchTerm || memberSearchTerm;
        const isMemberSearch = !!memberSearchTerm;

        const searchTree = (nodes, searchTerm, parentIds = []) => {
            let matches = [];
            let expansions = new Set();
            const lowerTerm = searchTerm.toLowerCase();

            nodes.forEach(node => {
                let isMatch = false;


                const matchLabel = node.label && node.label.toLowerCase().includes(lowerTerm);
                let matchExtra = false;
                if (node.type === 'account') {
                    if (node.employeeCode && node.employeeCode.toLowerCase().includes(lowerTerm)) matchExtra = true;
                    if (node.email && node.email.toLowerCase().includes(lowerTerm)) matchExtra = true;
                }

                if (isMemberSearch) {

                    if (node.type === 'account' && (matchLabel || matchExtra)) {
                        isMatch = true;
                    }
                } else {

                    if (matchLabel || matchExtra) {
                        isMatch = true;
                    }
                }

                if (isMatch) {
                    matches.push(node.id);
                    parentIds.forEach(id => expansions.add(id));
                }

                if (node.children) {
                    const { matches: childMatches, expansions: childExpansions } = searchTree(node.children, searchTerm, [...parentIds, node.id]);
                    childMatches.forEach(id => matches.push(id));
                    childExpansions.forEach(id => expansions.add(id));

                    if (childMatches.length > 0) {
                        expansions.add(node.id);
                    }
                }
            });

            return { matches, expansions };
        };

        let newHighlighted = [];
        let newExpanded = new Set();

        if (term) {
            const { matches, expansions } = searchTree(treeData, term);
            newHighlighted = [...newHighlighted, ...matches];
            expansions.forEach(id => newExpanded.add(id));
        }

        if (!term) {
            newExpanded.add('all');
        }

        setHighlightedIds(newHighlighted);
        setAutoExpandedIds(Array.from(newExpanded));

    }, [treeData, treeSearchTerm, memberSearchTerm]);



    useEffect(() => {
        if (members.length > 0) {
            const uniqueTitles = [...new Set(members.map(m => m.title).filter(t => t && t !== 'N/A'))];
            setTitles(uniqueTitles);
        } else {
            setTitles([]);
        }
    }, [members]);

    const filteredMembers = useMemo(() => {
        return members.filter(m => {
            const term = memberSearchTerm.toLowerCase();
            const matchesSearch = (m.name && m.name.toLowerCase().includes(term)) ||
                (m.employeeCode && m.employeeCode.toLowerCase().includes(term)) ||
                (m.email && m.email.toLowerCase().includes(term));

            const matchesRole = roleFilter === 'all' || m.title === roleFilter;

            let matchesStatus = true;
            if (statusFilter === 'active') matchesStatus = m.status === 'active';
            else if (statusFilter === 'locked') matchesStatus = m.status === 'locked';

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [members, memberSearchTerm, roleFilter, statusFilter]);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            const allIds = filteredMembers.map(m => m.id);
            setSelectedMemberIds(allIds);
        } else {
            setSelectedMemberIds([]);
        }
    };

    const isAllSelected = filteredMembers.length > 0 && selectedMemberIds.length === filteredMembers.length && filteredMembers.every(m => selectedMemberIds.includes(m.id));



    const handleExportCSV = () => {
        const result = exportMembersToCSV(members, selectedNode ? selectedNode.label : 'Danh_sach');
        if (result.success) {
            toast.success(result.message);
        } else {
            toast.warning(result.message);
        }
    };

    const handleDownloadSampleCSV = () => {
        downloadSampleCSV();
    };

    const handleImportCSV_Trigger = () => {
        setImportPreviewData([]);
        setImportModalOpen(true);
    };

    const handleImportFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        let allSystemMembers = [];
        const result = await parseImportFile(file, allSystemMembers);

        if (result.success) {
            setImportPreviewData(result.data);
        } else {
            toast.error(result.message);
        }
        e.target.value = null;
    };

    const handleConfirmImport = async () => {
        const validMembers = importPreviewData.filter(m => m.isValid);
        if (validMembers.length === 0) {
            toast.warning('Không có dữ liệu hợp lệ để nhập!');
            return;
        }

        try {
            const res = await userService.importUsers(validMembers);
            if (res.success) {
                toast.success(res.message);
                if (res.errors && res.errors.length > 0) {
                    const errorMsg = res.errors.map(e => `${e.email} (${e.message})`).join('\n');
                    toast.warning(`Có ${res.errors.length} lỗi:\n${errorMsg}`, { autoClose: 10000 });
                }
                setImportModalOpen(false);
                fetchTreeData();
            } else {
                toast.error(res.message || "Lỗi nhập dữ liệu");
            }
        } catch (error) {
            console.error(error);
            toast.error("Lỗi hệ thống khi nhập dữ liệu");
        }
    };

    const executeBatchAction = async (actionType) => {
        try {
            const res = await userService.bulkAction(selectedMemberIds, actionType);
            if (res.success) {
                toast.success(res.message);

                if (actionType === 'DELETE') {
                    setMembers(prev => prev.filter(m => !selectedMemberIds.includes(m.id)));
                    fetchTreeData();
                } else if (actionType === 'LOCK') {
                    setMembers(prev => prev.map(m => selectedMemberIds.includes(m.id) ? { ...m, status: 'warning' } : m));
                } else if (actionType === 'UNLOCK') {
                    setMembers(prev => prev.map(m => selectedMemberIds.includes(m.id) ? { ...m, status: 'active' } : m));
                }
                setSelectedMemberIds([]);
            } else {
                toast.error(res.message || "Thực hiện tác vụ thất bại");
            }
        } catch (error) {
            console.error("Batch action error:", error);
            toast.error("Lỗi hệ thống khi thực hiện tác vụ");
        }
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
    };

    const handleBatchAction = (actionType) => {
        if (selectedMemberIds.length === 0) {
            toast.warning('Vui lòng chọn ít nhất một tài khoản!');
            return;
        }

        let title = '';
        let message = '';
        let variant = 'danger';

        switch (actionType) {
            case 'DELETE':
                title = 'Xóa tài khoản';
                message = `Bạn có chắc chắn muốn xóa ${selectedMemberIds.length} tài khoản đã chọn?`;
                break;
            case 'LOCK':
                title = 'Khóa tài khoản';
                message = `Bạn có chắc chắn muốn khóa ${selectedMemberIds.length} tài khoản đã chọn?`;
                variant = 'warning';
                break;
            case 'UNLOCK':
                title = 'Mở khóa tài khoản';
                message = `Bạn có chắc chắn muốn mở khóa ${selectedMemberIds.length} tài khoản đã chọn?`;
                variant = 'success';
                break;
            default: return;
        }

        setConfirmDialog({
            isOpen: true,
            title,
            message,
            confirmText: 'Xác nhận',
            cancelText: 'Hủy',
            variant,
            onConfirm: () => executeBatchAction(actionType)
        });
    };

    const handleMenuConfigClick = () => {
        if (selectedMemberIds.length === 0) {
            toast.warning('Vui lòng chọn tài khoản để áp dụng cấu hình!');
            return;
        }
        setMenuConfigModalOpen(true);
    };

    const handleSaveMenuConfig = async () => {
        if (selectedMemberIds.length === 0) return;

        setIsLoading(true);
        try {

            const cleanPermissionIds = selectedMenuItems
                .filter(id => !isNaN(Number(id)))
                .map(id => Number(id));

            await Promise.all(selectedMemberIds.map(userId =>
                userService.updateUserPermissions(userId, { permissionIds: cleanPermissionIds })
            ));
            toast.success(`Đã lưu cấu hình menu cho ${selectedMemberIds.length} tài khoản thành công.`);
            setMenuConfigModalOpen(false);

            if (userDetailOpen && selectedUser && selectedMemberIds.includes(selectedUser.id)) {
                // This will trigger a re-fetch of permissions in the drawer next time the tab is opened
            }
        } catch (error) {
            console.error("Bulk save menu error:", error);
            toast.error("Gặp lỗi khi lưu cấu hình menu hàng loạt.");
        } finally {
            setIsLoading(false);
        }
    };



    const handleUserRowClick = (user) => {
        setSelectedUser(user);
        setUserDetailOpen(true);
    };

    const handleUserUpdate = (updatedUser) => {
        if (!updatedUser) return;


        setMembers(prev => prev.map(m => m.id === updatedUser.id ? { ...m, ...updatedUser } : m));


        setSelectedUser(prev => prev && prev.id === updatedUser.id ? { ...prev, ...updatedUser } : prev);
    };

    const handleRefreshData = () => {
        fetchTreeData();
        if (selectedNode) {
            handleNodeSelect(selectedNode);
        }
        toast.success("Đã làm mới dữ liệu");
    };

    return (
        <div className="system-admin-page">
            <Modal isOpen={menuConfigModalOpen} toggle={() => setMenuConfigModalOpen(false)}>
                <ModalHeader toggle={() => setMenuConfigModalOpen(false)}>Cài đặt menu hiển thị</ModalHeader>
                <ModalBody>
                    <div className="mb-3">
                        <p className="text-muted">
                            Chọn các mục menu được phép truy cập cho
                            <span className="fw-bold text-primary mx-1">
                                {selectedMemberIds.length > 0 ? `${selectedMemberIds.length} tài khoản đang chọn` : 'các tài khoản'}
                            </span>.
                        </p>
                        <SidebarView
                            initialSelected={selectedMenuItems}
                            onChange={setSelectedMenuItems}
                        />
                    </div>
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={() => setMenuConfigModalOpen(false)}>Hủy</Button>
                    <Button color="primary" onClick={handleSaveMenuConfig}>Lưu cấu hình</Button>
                </ModalFooter>
            </Modal>

            <Modal isOpen={importModalOpen} toggle={() => setImportModalOpen(false)} size="xl">
                <ModalHeader toggle={() => setImportModalOpen(false)}>Nhập dữ liệu từ Excel (CSV)</ModalHeader>
                <ModalBody>
                    <div className="mb-3">
                        <Label className="form-label">Chọn file CSV</Label>
                        <Input type="file" accept=".csv" onChange={handleImportFileChange} />
                        <div className="form-text text-muted">Vui lòng sử dụng <span className="text-primary cursor-pointer" onClick={handleDownloadSampleCSV} style={{ textDecoration: 'underline' }}>file mẫu</span> để đảm bảo định dạng đúng.</div>
                    </div>

                    <ExcelPreviewTable data={importPreviewData} />
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={() => setImportModalOpen(false)}>Hủy</Button>
                    <Button
                        color="primary"
                        onClick={handleConfirmImport}
                        disabled={importPreviewData.filter(x => x.isValid).length === 0}
                    >
                        Xác nhận nhập
                    </Button>
                </ModalFooter>
            </Modal>

            <Container fluid className="p-0">
                <div className="page-content">
                    <div className="mb-4">
                        <h4 className="card-title text-uppercase font-size-18 text-primary mb-1">Quản Lý Tổ Chức</h4>
                        <p className="text-muted mb-0 font-size-13">Quản lý cấu trúc tổ chức và nhân sự</p>
                    </div>
                </div>
                <div className="admin-split-layout">
                    {isSidebarOpen && (
                        <div className="left-sidebar">
                            <div className="sidebar-search">
                                <Input
                                    type="text"
                                    placeholder="Tìm kiếm nhân viên"
                                    className="mb-2"
                                    value={memberSearchTerm}
                                    onChange={(e) => setMemberSearchTerm(e.target.value)}
                                />
                                <Input
                                    type="text"
                                    placeholder="Tìm kiếm trên cây"
                                    value={treeSearchTerm}
                                    onChange={(e) => setTreeSearchTerm(e.target.value)}
                                />
                            </div>

                            <TreeView
                                data={treeData}
                                onSelectNode={handleNodeSelect}
                                highlightedIds={highlightedIds}
                                autoExpandedIds={autoExpandedIds}
                                onMoveNode={handleMoveNode}
                                onRefresh={fetchTreeData}
                            />
                        </div>
                    )}

                    <div className="right-content">
                        <div className="content-toolbar">
                            <Button
                                color="success"
                                size="sm"
                                className="d-flex align-items-center"
                                onClick={toggleAddUserModal}
                            >
                                <i className="ri-add-line me-1"></i> Thêm mới
                            </Button>

                            <Dropdown
                                isOpen={dropdownOpen.title}
                                toggle={() => toggleDropdown('title')}
                                onMouseEnter={() => onMouseEnter('title')}
                                onMouseLeave={() => onMouseLeave('title')}
                                direction="down"
                            >
                                <DropdownToggle caret color={roleFilter !== 'all' ? 'success' : 'light'} size="sm">
                                    <i className="ri-filter-line me-1"></i> Chức danh {roleFilter !== 'all' && `(${roleFilter})`}
                                </DropdownToggle>
                                <DropdownMenu className="scrollable-menu">
                                    <DropdownItem
                                        active={roleFilter === 'all'}
                                        onClick={() => setRoleFilter('all')}
                                    >
                                        Tất cả
                                    </DropdownItem>
                                    {titles.map((title, index) => (
                                        <DropdownItem
                                            key={index}
                                            active={roleFilter === title}
                                            onClick={() => setRoleFilter(title)}
                                        >
                                            {title}
                                        </DropdownItem>
                                    ))}
                                </DropdownMenu>
                            </Dropdown>

                            <Dropdown
                                isOpen={dropdownOpen.status}
                                toggle={() => toggleDropdown('status')}
                                onMouseEnter={() => onMouseEnter('status')}
                                onMouseLeave={() => onMouseLeave('status')}
                                direction="down"
                            >
                                <DropdownToggle caret color={statusFilter !== 'all' ? 'success' : 'light'} size="sm">
                                    <i className="ri-flag-line me-1"></i> Trạng thái
                                </DropdownToggle>
                                <DropdownMenu className="scrollable-menu">
                                    <DropdownItem
                                        active={statusFilter === 'all'}
                                        onClick={() => setStatusFilter('all')}
                                    >
                                        Tất cả
                                    </DropdownItem>
                                    <DropdownItem
                                        active={statusFilter === 'active'}
                                        onClick={() => setStatusFilter('active')}
                                    >
                                        Đang hoạt động
                                    </DropdownItem>

                                    <DropdownItem
                                        active={statusFilter === 'locked'}
                                        onClick={() => setStatusFilter('locked')}
                                    >
                                        Đã khóa
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>

                            <Dropdown
                                isOpen={dropdownOpen.reload}
                                toggle={() => toggleDropdown('reload')}
                                onMouseEnter={() => onMouseEnter('reload')}
                                onMouseLeave={() => onMouseLeave('reload')}
                                direction="down"
                            >
                                <DropdownToggle caret color="light" size="sm" onClick={handleRefreshData}>
                                    <i className="ri-refresh-line me-1 text-success"></i> Tải lại
                                </DropdownToggle>
                                <DropdownMenu>
                                    <DropdownItem onClick={handleRefreshData}>Tải lại dữ liệu</DropdownItem>
                                </DropdownMenu>
                            </Dropdown>

                            <Dropdown
                                isOpen={dropdownOpen.import}
                                toggle={() => toggleDropdown('import')}
                                onMouseEnter={() => onMouseEnter('import')}
                                onMouseLeave={() => onMouseLeave('import')}
                                direction="down"
                            >
                                <DropdownToggle caret color="light" size="sm">
                                    <i className="ri-upload-2-line me-1 text-success"></i> Nhập
                                </DropdownToggle>
                                <DropdownMenu>
                                    <DropdownItem onClick={handleImportCSV_Trigger}>Nhập từ Excel (CSV)</DropdownItem>
                                </DropdownMenu>
                            </Dropdown>

                            <Dropdown
                                isOpen={dropdownOpen.export}
                                toggle={() => toggleDropdown('export')}
                                onMouseEnter={() => onMouseEnter('export')}
                                onMouseLeave={() => onMouseLeave('export')}
                                direction="down"
                            >
                                <DropdownToggle caret color="light" size="sm">
                                    <i className="ri-download-2-line me-1 text-success"></i> Xuất
                                </DropdownToggle>
                                <DropdownMenu>
                                    <DropdownItem onClick={handleExportCSV}>Xuất ra CSV (.csv)</DropdownItem>
                                </DropdownMenu>
                            </Dropdown>

                            <Dropdown
                                isOpen={dropdownOpen.batch}
                                toggle={() => toggleDropdown('batch')}
                                onMouseEnter={() => onMouseEnter('batch')}
                                onMouseLeave={() => onMouseLeave('batch')}
                                direction="down"
                            >
                                <DropdownToggle caret color="light" size="sm">
                                    <i className="ri-grid-fill me-1 text-success"></i> Tác vụ
                                </DropdownToggle>
                                <DropdownMenu>
                                    <DropdownItem onClick={() => handleBatchAction('DELETE')}>
                                        <i className="ri-user-unfollow-line me-2 text-danger"></i>
                                        Xóa tài khoản
                                    </DropdownItem>
                                    <DropdownItem onClick={() => handleBatchAction('LOCK')}>
                                        <i className="ri-lock-2-line me-2 text-danger"></i>
                                        Khóa tài khoản
                                    </DropdownItem>
                                    <DropdownItem onClick={() => handleBatchAction('UNLOCK')}>
                                        <i className="ri-lock-unlock-line me-2 text-success"></i>
                                        Mở khóa tài khoản
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                            <Dropdown
                                isOpen={dropdownOpen.admin}
                                toggle={() => toggleDropdown('admin')}
                                onMouseEnter={() => onMouseEnter('admin')}
                                onMouseLeave={() => onMouseLeave('admin')}
                                direction="down"
                            >
                                <DropdownToggle caret color="light" size="sm">
                                    <i className="ri-lock-line me-1 text-success"></i> Quản trị
                                </DropdownToggle>
                                <DropdownMenu>
                                    <DropdownItem>Thông tin tổ chức</DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        </div>

                        <div className="p-2 border-bottom d-flex align-items-center bg-white">
                            <Button
                                color="light"
                                size="sm"
                                className="me-2 text-success"
                                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                title={isSidebarOpen ? "Thu gọn sidebar" : "Mở rộng sidebar"}
                            >
                                <i className={isSidebarOpen ? "ri-menu-fold-line fs-5" : "ri-menu-unfold-line fs-5"}></i>
                            </Button>
                            <div className="fw-bold">
                                {selectedNode ? `Cây đơn vị (${selectedNode.label})` : 'Cây đơn vị'}
                            </div>
                            {selectedNode && selectedNode.type !== 'account' && !isTableLoading && (
                                <div className="ms-2 text-muted">
                                    ({members.length} thành viên)
                                </div>
                            )}
                            {isTableLoading && <div className="ms-2 spinner-border spinner-border-sm text-primary"></div>}
                        </div>

                        <MemberTable
                            members={filteredMembers}
                            loading={isTableLoading}
                            selectedIds={selectedMemberIds}
                            onSelectionChange={setSelectedMemberIds}
                            onRowClick={handleUserRowClick}
                            isAllSelected={isAllSelected}
                            onSelectAll={handleSelectAll}
                        />
                    </div>
                </div>
            </Container>

            <ConfirmModal
                isOpen={confirmDialog.isOpen}
                toggle={toggleConfirmDialog}
                onConfirm={confirmDialog.onConfirm}
                title={confirmDialog.title}
                message={confirmDialog.message}
                confirmText={confirmDialog.confirmText}
                cancelText={confirmDialog.cancelText}
                variant={confirmDialog.variant}
            />

            <UserDetailDrawer
                open={userDetailOpen}
                toggle={() => setUserDetailOpen(!userDetailOpen)}
                user={selectedUser}
                onUserUpdate={handleUserUpdate}
            />

            <AddUserModal
                isOpen={addUserModalOpen}
                toggle={toggleAddUserModal}
                onSuccess={handleRefreshData}
            />
        </div >
    );
};

export default SystemAdmin;