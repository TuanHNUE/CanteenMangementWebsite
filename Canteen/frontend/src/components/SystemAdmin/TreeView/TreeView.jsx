import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
    Collapse,
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Form,
    FormGroup,
    Label,
    Input,
    FormFeedback,
    InputGroup,
    InputGroupText
} from 'reactstrap';
import ConfirmModal from '../../Common/ConfirmModal';
import { useToast } from '../../Common/ToastNotification';
import './TreeView.scss';
import departmentService from '../../../services/departmentService';
import userService from '../../../services/userService';


const sortChildren = (children) => {
    if (!children) return [];
    return [...children].sort((a, b) => {
        if (a.id === 'DEP_UNASSIGNED') return 1;
        if (b.id === 'DEP_UNASSIGNED') return -1;

        const orderA = a.type === 'account' ? 0 : 1;
        const orderB = b.type === 'account' ? 0 : 1;
        return orderA - orderB;
    });
};

const findNodeById = (nodes, id) => {
    for (const node of nodes) {
        if (node.id === id) return node;
        if (node.children) {
            const found = findNodeById(node.children, id);
            if (found) return found;
        }
    }
    return null;
};

const addChildToNode = (nodes, parentId, newChild) => {
    return nodes.map(node => {
        if (node.id === parentId) {
            const newChildren = [...(node.children || []), newChild];
            return {
                ...node,
                children: newChildren,
                count: newChildren.filter(c => c.type !== 'account').length
            };
        }
        if (node.children) {
            return {
                ...node,
                children: addChildToNode(node.children, parentId, newChild)
            };
        }
        return node;
    });
};

const updateNodeInTree = (nodes, nodeId, updates) => {
    return nodes.map(node => {
        if (node.id === nodeId) {
            return { ...node, ...updates };
        }
        if (node.children) {
            return {
                ...node,
                children: updateNodeInTree(node.children, nodeId, updates)
            };
        }
        return node;
    });
};

const removeNodeFromTree = (nodes, nodeId) => {
    return nodes
        .filter(node => node.id !== nodeId)
        .map(node => {
            if (node.children) {
                const newChildren = removeNodeFromTree(node.children, nodeId);
                return {
                    ...node,
                    children: newChildren,
                    count: newChildren.filter(c => c.type !== 'account').length
                };
            }
            return node;
        });
};

const moveNodeInTree = (nodes, nodeId, newParentId) => {
    const nodeToMove = findNodeById(nodes, nodeId);
    if (!nodeToMove) return nodes;

    let newTree = removeNodeFromTree(nodes, nodeId);

    newTree = addChildToNode(newTree, newParentId, nodeToMove);

    return newTree;
};


const MemberSelectionModal = ({ isOpen, toggle, onConfirm, title, availableMembers }) => {
    const [selectedId, setSelectedId] = useState(null);

    return (
        <Modal isOpen={isOpen} toggle={toggle} centered size="md">
            <ModalHeader toggle={toggle}>{title}</ModalHeader>
            <ModalBody>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <Table hover size="sm">
                        <thead>
                            <tr>
                                <th>Chọn</th>
                                <th>Họ tên</th>
                                <th>Mã NV</th>
                            </tr>
                        </thead>
                        <tbody>
                            {availableMembers.map(m => (
                                <tr key={m.id} onClick={() => setSelectedId(m.id)} style={{ cursor: 'pointer' }}>
                                    <td><Input type="radio" checked={selectedId === m.id} readOnly /></td>
                                    <td>{m.name || m.fullName}</td>
                                    <td>{m.employeeCode}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>
            </ModalBody>
            <ModalFooter>
                <Button color="primary" disabled={!selectedId} onClick={() => onConfirm(selectedId)}>Xác nhận</Button>
                <Button color="secondary" onClick={toggle}>Hủy</Button>
            </ModalFooter>
        </Modal>
    );
};
const recalculateCounts = (nodes) => {
    if (!nodes || !Array.isArray(nodes)) return [];

    return nodes.map((node) => {
        const updatedChildren = node.children ? recalculateCounts(node.children) : [];

        const directAccounts = updatedChildren.filter(
            c => c.type?.toLowerCase() === 'account'
        ).length;

        const descendantAccounts = updatedChildren.reduce((acc, child) => {
            return acc + (child.type?.toLowerCase() !== 'account' ? (child.count || 0) : 0);
        }, 0);

        return {
            ...node,
            label: node.label || node.name,
            children: updatedChildren,
            count: directAccounts + descendantAccounts,
        };
    });
};

const TreeNode = ({
    node,
    level,
    selectedId,
    onSelect,
    onToggle,
    expandedNodes,
    highlightedIds,
    onMoveNode,
    setContextMenu
}) => {
    const isExpanded = expandedNodes[node.id];
    const isSelected = selectedId === node.id;
    const hasChildren = node.children && node.children.length > 0;
    const isHighlighted = highlightedIds.includes(node.id);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isDragging, setIsDragging] = useState(false);


    const nodeType = node.type?.toLowerCase();

    let iconClass = 'ri-folder-line';
    if (node.id === 'DEP_UNASSIGNED') {
        iconClass = 'ri-question-fill text-warning';
    } else if (nodeType === 'account') {
        iconClass = 'ri-user-line text-primary';
    } else if (nodeType === 'unit') {
        iconClass = 'ri-building-line text-success';
    } else if (nodeType === 'group') {
        iconClass = 'ri-group-line text-warning';
    }

    const paddingLeft = `${level * 20}px`;

    const handleToggle = (e) => {
        e.stopPropagation();
        onToggle(node.id);
    };

    const handleClick = (e) => {
        e.stopPropagation();
        onSelect(node);
        if (node.type !== 'account' && !isExpanded) {
            onToggle(node.id);
        }
    };

    const handleContextMenu = (e) => {
        e.preventDefault();
        e.stopPropagation();

        onSelect(node);

        const clickX = e.clientX;
        const clickY = e.clientY;
        const windowHeight = window.innerHeight;
        const windowWidth = window.innerWidth;
        const MENU_HEIGHT_ESTIMATE = 250;
        const MENU_WIDTH_ESTIMATE = 200;

        let menuStyle = {};

        if (windowHeight - clickY < MENU_HEIGHT_ESTIMATE) {
            menuStyle.bottom = `${windowHeight - clickY}px`;
            menuStyle.top = 'auto';
        } else {
            menuStyle.top = `${clickY}px`;
            menuStyle.bottom = 'auto';
        }

        if (windowWidth - clickX < MENU_WIDTH_ESTIMATE) {
            menuStyle.right = `${windowWidth - clickX}px`;
            menuStyle.left = 'auto';
        } else {
            menuStyle.left = `${clickX}px`;
            menuStyle.right = 'auto';
        }

        setContextMenu({
            visible: true,
            node: node,
            style: menuStyle
        });
    };

    const handleDragStart = (e) => {
        e.stopPropagation();
        setIsDragging(true);
        e.dataTransfer.setData('text/plain', node.id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragEnd = () => {
        setIsDragging(false);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (canDrop && !isDragOver) {
            setIsDragOver(true);
        }
    };

    const handleDragLeave = (e) => {
        e.stopPropagation();
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const draggedId = e.dataTransfer.getData('text/plain');

        if (draggedId && draggedId !== node.id && node.type !== 'account') {
            onMoveNode?.(draggedId, node.id);
        }
    };

    const canDrop = node.type !== 'account';
    const canDrag = node.type !== 'root';
    const commonClasses = `tree-node ${isSelected ? 'selected' : ''} ${isHighlighted ? 'fw-bold text-dark' : ''} ${isDragOver && canDrop ? 'drag-over' : ''} ${isDragging ? 'dragging' : ''}`;


    return (
        <div className="tree-node-wrapper">
            <div
                className={commonClasses}
                style={{ paddingLeft }}
                onClick={handleClick}
                onContextMenu={handleContextMenu}
                draggable={canDrag}
                onDragStart={canDrag ? handleDragStart : undefined}
                onDragEnd={canDrag ? handleDragEnd : undefined}
                onDragOver={canDrop ? handleDragOver : undefined}
                onDragLeave={canDrop ? handleDragLeave : undefined}
                onDrop={canDrop ? handleDrop : undefined}
            >
                <div className="tree-node-expander" onClick={handleToggle}>
                    {hasChildren && (
                        <i className={isExpanded ? 'ri-arrow-down-s-fill' : 'ri-arrow-right-s-fill'}></i>
                    )}
                </div>

                <div className="tree-node-checkbox">
                    <input type="checkbox" readOnly checked={isSelected} />
                </div>

                <div className="tree-node-content d-flex align-items-center cursor-pointer">
                    <i className={`${iconClass} me-1 ...`}></i>
                    <span className={`node-label ...`}>{node.label}</span>

                    {node.type !== 'account' && (
                        <span className="node-count ms-1">({node.count || 0})</span>
                    )}
                </div>
            </div>

            <Collapse isOpen={isExpanded}>
                {hasChildren && sortChildren(node.children).map(child => (
                    <TreeNode
                        key={child.id}
                        node={child}
                        level={level + 1}
                        selectedId={selectedId}
                        onSelect={onSelect}
                        onToggle={onToggle}
                        expandedNodes={expandedNodes}
                        highlightedIds={highlightedIds}
                        onMoveNode={onMoveNode}
                        setContextMenu={setContextMenu}
                    />
                ))}
            </Collapse>
        </div>
    );
};

const ContextMenu = ({ node, onAction }) => {
    const isRoot = node.id === 'all' || node.type === 'root';
    const isUnit = node.type === 'unit';
    const isGroup = node.type === 'group';
    const isAccount = node.type === 'account';

    if (isRoot) {
        return (
            <div className="context-menu-content">
                <div className="context-menu-item" onClick={() => onAction('addUnit')}>
                    <i className="ri-building-line text-success me-2"></i>
                    Thêm đơn vị
                </div>
                <div className="context-menu-item" onClick={() => onAction('addGroup')}>
                    <i className="ri-group-line text-warning me-2"></i>
                    Thêm nhóm
                </div>
            </div>
        );
    }

    if (isUnit) {
        return (
            <div className="context-menu-content">
                <div className="context-menu-item" onClick={() => onAction('addUnit')}>
                    <i className="ri-building-line text-success me-2"></i>
                    Thêm đơn vị con
                </div>
                <div className="context-menu-item" onClick={() => onAction('addGroup')}>
                    <i className="ri-group-line text-warning me-2"></i>
                    Thêm nhóm con
                </div>
                <div className="context-menu-divider"></div>
                <div className="context-menu-item" onClick={() => onAction('edit')}>
                    <i className="ri-edit-box-line text-primary me-2"></i>
                    Sửa đơn vị
                </div>
                <div className="context-menu-item" onClick={() => onAction('move')}>
                    <i className="ri-drag-move-line text-info me-2"></i>
                    Di chuyển
                </div>
                <div className="context-menu-item text-danger" onClick={() => onAction('delete')}>
                    <i className="ri-delete-bin-line me-2"></i>
                    Xóa đơn vị
                </div>

            </div>
        );
    }

    if (isGroup) {
        return (
            <div className="context-menu-content">
                <div className="context-menu-item" onClick={() => onAction('addGroup')}>
                    <i className="ri-group-line text-warning me-2"></i>
                    Thêm nhóm con
                </div>
                <div className="context-menu-divider"></div>
                <div className="context-menu-item" onClick={() => onAction('edit')}>
                    <i className="ri-edit-box-line text-primary me-2"></i>
                    Sửa nhóm
                </div>
                <div className="context-menu-item" onClick={() => onAction('move')}>
                    <i className="ri-drag-move-line text-info me-2"></i>
                    Di chuyển
                </div>
                <div className="context-menu-item text-danger" onClick={() => onAction('delete')}>
                    <i className="ri-delete-bin-line me-2"></i>
                    Xóa nhóm
                </div>

            </div>
        );
    }

    if (isAccount) {
        const isLocked = node.status === 'inactive';
        return (
            <div className="context-menu-content">
                <div className="context-menu-item" onClick={() => onAction('editAccount')}>
                    <i className="ri-edit-box-line text-info me-2"></i>
                    Sửa thông tin
                </div>
                <div className="context-menu-item" onClick={() => onAction(isLocked ? 'unlockAccount' : 'lockAccount')}>
                    <i className={`${isLocked ? 'ri-lock-unlock-line text-success' : 'ri-lock-2-line text-danger'} me-2`}></i>
                    {isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                </div>
                <div className="context-menu-divider"></div>
                <div className="context-menu-item" onClick={() => onAction('move')}>
                    <i className="ri-drag-move-line text-warning me-2"></i>
                    Di chuyển
                </div>
                <div className="context-menu-item text-danger" onClick={() => onAction('removeAccount')}>
                    <i className="ri-close-fill me-2"></i>
                    Xóa khỏi đơn vị
                </div>
            </div>
        );
    }

    return null;
};

const TreeView = ({
    data,
    onSelectNode,
    onDataChange,
    onRefresh,
    highlightedIds = [],
    autoExpandedIds = []
}) => {

    const [permissionsTree, setPermissionsTree] = useState([]); 
const [selectedPermissionIds, setSelectedPermissionIds] = useState([]); 

const fetchPermissionsData = async (userId) => {
    try {
        const [treeRes, userPermsRes] = await Promise.all([
            userService.getPermissionsTree(),
            userService.getUserPermissions(userId)
        ]);
        
        if (treeRes.success) setPermissionsTree(treeRes.data);
        if (userPermsRes.success) {
            const perms = userPermsRes.data?.allAssignedPermissionIds || userPermsRes.allAssignedPermissionIds || [];
            setSelectedPermissionIds(perms);
        }
    } catch (error) {
        console.error("Lỗi lấy dữ liệu quyền:", error);
    }
};
    const [treeData, setTreeData] = useState(data || []);
    const [selectedId, setSelectedId] = useState(null);
    const [selectedNode, setSelectedNode] = useState(null);
    const [expandedNodes, setExpandedNodes] = useState({ 'all': true });
    const [contextMenu, setContextMenu] = useState({
        visible: false,
        node: null,
        style: {}
    });

    const [roles, setRoles] = useState([]);
    const [allDepts, setAllDepts] = useState([]);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const [rRes, dRes] = await Promise.all([
                    userService.getRoles(),
                    userService.getDepartments()
                ]);

                console.log("Roles Raw:", rRes);
                console.log("Depts Raw:", dRes);

                const rolesData = rRes.data || rRes || [];
                const deptsData = dRes.data || dRes || [];

                setRoles(Array.isArray(rolesData) ? rolesData : []);
                setAllDepts(Array.isArray(deptsData) ? deptsData : []);
            } catch (error) {
                console.error("Chi tiết lỗi API:", error);
                toast.error("Không thể tải danh sách phòng ban/chức vụ");
            }
        };
        loadCategories();
    }, []);

    useEffect(() => {
        if (data) {

            setTreeData(recalculateCounts(data));
        }
    }, [data]);

    const { toast } = useToast();

    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState('');

    const [formData, setFormData] = useState({
        code: '',
        name: '',
        isCostCenter: true,
        bank: '',
        accountNumber: '',
        accountName: ''
    });

    const [accountFormData, setAccountFormData] = useState({
        avatar: '',
        employeeCode: '',
        fullName: '',
        email: '',
        gender: 'Male',
        jobTitle: '',
        position: '',
        department: '',
        phone: '',
        address: '',
        roleId: '',
        departmentId: ''
    });
    const [selectedParentId, setSelectedParentId] = useState('');
    const [formErrors, setFormErrors] = useState({});

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        variant: 'danger',
        onConfirm: () => { }
    });

    const menuRef = useRef(null);

    useEffect(() => {
        if (autoExpandedIds.length > 0) {
            const nextState = {};
            autoExpandedIds.forEach(id => {
                nextState[id] = true;
            });
            setExpandedNodes(nextState);
        }
    }, [autoExpandedIds]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setContextMenu(prev => ({ ...prev, visible: false }));
            }
        };

        const handleScroll = () => {
            setContextMenu(prev => ({ ...prev, visible: false }));
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setContextMenu(prev => ({ ...prev, visible: false }));
            }
        };

        if (contextMenu.visible) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('scroll', handleScroll, true);
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('scroll', handleScroll, true);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [contextMenu.visible]);

    const handleSelect = (node) => {
        setSelectedId(node.id);
        setSelectedNode(node);
        onSelectNode?.(node);
    };

    const handleToggle = (id) => {
        setExpandedNodes(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const resetForm = () => {
        setFormData({
            code: '',
            name: '',
            isCostCenter: true,
            bank: '',
            accountNumber: '',
            accountName: ''
        });
        setAccountFormData({
            avatar: '',
            employeeCode: '',
            fullName: '',
            email: '',
            gender: 'Male',
            jobTitle: '',
            position: '',
            department: '',
            phone: '',
            address: ''
        });
        setSelectedParentId('');
        setFormErrors({});
    };


    const handleAddUnit = (parentId, payload) => {
        const newUnit = {
            id: `unit_${Date.now()}`,
            type: 'unit',
            code: payload.code,
            label: payload.name,
            name: payload.name,
            isCostCenter: payload.isCostCenter,
            children: [],
            count: 0
        };

        const newTree = addChildToNode(treeData, parentId, newUnit);
        setTreeData(recalculateCounts(newTree));
        onDataChange?.(newTree);
        toast.success('Thêm đơn vị thành công!');
    };

    const handleAddGroup = (parentId, payload) => {
        const newGroup = {
            id: `group_${Date.now()}`,
            type: 'group',
            code: payload.code,
            label: payload.name,
            name: payload.name,
            isCostCenter: payload.isCostCenter,
            bank: payload.bank,
            accountNumber: payload.accountNumber,
            accountName: payload.accountName,
            children: [],
            count: 0
        };

        const newTree = addChildToNode(treeData, parentId, newGroup);
        setTreeData(recalculateCounts(newTree));
        onDataChange?.(newTree);
        toast.success('Thêm nhóm thành công!');
    };

    const handleEditUnitGroup = (nodeId, payload) => {
        const newTree = updateNodeInTree(treeData, nodeId, {
            code: payload.code,
            label: payload.name,
            name: payload.name,
            isCostCenter: payload.isCostCenter,
            bank: payload.bank,
            accountNumber: payload.accountNumber,
            accountName: payload.accountName,
        });
        setTreeData(newTree);
        onDataChange?.(newTree);
        const node = findNodeById(treeData, nodeId);
        toast.success(`Cập nhật ${node?.type === 'unit' ? 'đơn vị' : 'nhóm'} thành công!`);
    };

    const handleDeleteUnitGroup = (nodeId) => {
        departmentService.delete(nodeId)
            .then(() => {
                toast.success('Xóa thành công!');
                onRefresh?.();
            })
            .catch(error => {
                console.error("Delete error:", error);
                toast.error('Xóa thất bại!');
            });
    };



    const handleEditAccount = (nodeId, payload) => {
        toast.info("Chức năng đang cập nhật");
    };

    const handleRemoveAccount = (nodeId) => {

        toast.info("Chức năng đang cập nhật");
    };

    const handleLockUnlockAccount = (nodeId, shouldLock) => {
        toast.info("Chức năng đang cập nhật");
    };

    const handleMoveNode = async (nodeId, newParentId) => {
        if (nodeId === newParentId) return;

        try {
            const draggedNode = findNodeById(treeData, nodeId);
            const targetDeptId = newParentId === 'all' ? null : Number(newParentId);

            if (draggedNode && draggedNode.type?.toLowerCase() === 'account') {
                await departmentService.moveUser(nodeId, targetDeptId);
                toast.success('Đã chuyển nhân sự thành công!');
            } else {
                await departmentService.move(nodeId, newParentId);
                toast.success('Di chuyển đơn vị thành công!');
            }

            onRefresh?.();
        } catch (error) {
            console.error("Move error:", error);
            toast.error(error.response?.data?.message || 'Di chuyển thất bại!');
        }
    };
    const [memberModalOpen, setMemberModalOpen] = useState(false);
    const [unassignedList, setUnassignedList] = useState([]);
    const handleMenuAction = (action) => {
        const node = findNodeById(treeData, contextMenu.node.id) || contextMenu.node;
        setContextMenu(prev => ({ ...prev, visible: false }));

        switch (action) {
            case 'addUnit':
                setModalType('addUnit');
                resetForm();
                setModalOpen(true);
                break;
            case 'addGroup':
                setModalType('addGroup');
                resetForm();
                setModalOpen(true);
                break;
            case 'edit':
                const freshNode = findNodeById(treeData, node.id) || node;

                setModalType(freshNode.type === 'unit' ? 'editUnit' : 'editGroup');
                setFormData({
                    code: freshNode.code || '',
                    name: freshNode.label || freshNode.name || '',
                    isCostCenter: freshNode.isCostCenter !== undefined ? freshNode.isCostCenter : true,


                    bank: freshNode.bank || freshNode.bankName || freshNode.bank_name || '',
                    accountNumber: freshNode.accountNumber || freshNode.bankAccount || freshNode.bank_account || '',
                    accountName: freshNode.accountName || freshNode.bankAccountName || ''
                });
                setModalOpen(true);
                break;
            case 'move':
                setModalType('move');
                setSelectedParentId('');
                setModalOpen(true);
                break;
            case 'delete':
                setConfirmModal({
                    isOpen: true,
                    title: `Xóa ${node.type === 'unit' ? 'đơn vị' : 'nhóm'}`,
                    message: `Bạn có chắc chắn muốn xóa "${node.label}"?${node.children?.length > 0 ? ' Tất cả phần tử con cũng sẽ bị xóa!' : ''}`,
                    variant: 'danger',
                    onConfirm: () => handleDeleteUnitGroup(node.id)
                });
                break;
            case 'addManager':
                setModalType('addManager');
                resetForm();
                setModalOpen(true);
                break;
            case 'addAccountant':
                setModalType('addAccountant');
                resetForm();
                setModalOpen(true);
                break;
            case 'editAccount':
                const freshAccountNode = findNodeById(treeData, node.id) || node;
                console.log("Dữ liệu nhân viên để sửa:", freshAccountNode);
                fetchPermissionsData(freshAccountNode.id);

                setModalType('editAccount');
                setAccountFormData({
                    id: freshAccountNode.id,
                    employeeCode: freshAccountNode.employeeCode || freshAccountNode.code || '',
                    fullName: freshAccountNode.fullName || freshAccountNode.label || '',
                    email: freshAccountNode.email || '',
                    gender: freshAccountNode.gender || 'MALE',


                    jobTitle: freshAccountNode.jobTitle || freshAccountNode.job_title || '',

                    phone: freshAccountNode.phoneNumber || freshAccountNode.phone || freshAccountNode.phone_number || '',

                    address: freshAccountNode.address || '',
                    roleId: freshAccountNode.roleId || '',
                    departmentId: freshAccountNode.departmentId || ''
                });
                fetchPermissionsData(freshAccountNode.id);
                setModalOpen(true);
                break;
            case 'lockAccount':
            case 'unlockAccount':
                const locking = action === 'lockAccount';
                setConfirmModal({
                    isOpen: true,
                    title: locking ? 'Khóa tài khoản' : 'Mở khóa tài khoản',
                    message: `Bạn có chắc chắn muốn ${locking ? 'khóa' : 'mở khóa'} tài khoản "${node.label}"?`,
                    variant: locking ? 'danger' : 'success',
                    onConfirm: async () => {
                        try {
                            await userService.toggleLock(node.id);
                            toast.success("Cập nhật trạng thái thành công");
                            onRefresh?.();
                        } catch (error) {
                            toast.error("Thao tác thất bại");
                        }
                    }
                });
                break;

            case 'removeAccount':
                setConfirmModal({
                    isOpen: true,
                    title: 'Xác nhận xóa',
                    message: `Bạn có chắc chắn muốn xóa nhân viên "${node.label}"?`,
                    variant: 'danger',
                    onConfirm: async () => {
                        console.log("Đã xác nhận xóa ID:", node.id);
                        try {
                            const res = await userService.delete(node.id);


                            const msg = res.data?.message || res.message || "Thao tác thành công";

                            toast.success(msg);
                            onRefresh?.();
                        } catch (error) {
                            console.error("Lỗi bắn ra từ Catch:", error);
                            console.error("Chi tiết lỗi:", error.response?.data || error.message);
                            toast.error(error.response?.data?.message || "Không thể thực hiện thao tác xóa");
                        }
                    }
                });
                break;
            default:
                break;
        }
    };

    // Form handlers
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' || type === 'radio' ? (value === 'true' || checked) : value
        }));
        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleAccountInputChange = (e) => {
        const { name, value } = e.target;
        setAccountFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    // Validate form
    const validateForm = () => {
        const errors = {};
        if (!formData.code?.trim()) {
            errors.code = 'Vui lòng nhập mã';
        }
        if (!formData.name?.trim()) {
            errors.name = 'Vui lòng nhập tên';
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Submit form
    const handleSubmit = async () => {
        const node = contextMenu.node || selectedNode;
        if (!node) return;

        if (modalType === 'move') {
            if (!selectedParentId) return;

            try {
                const targetDeptId = selectedParentId === 'all' ? null : Number(selectedParentId);

                if (node.type?.toLowerCase() === 'account') {

                    await departmentService.moveUser(node.id, targetDeptId);
                    toast.success(`Đã chuyển nhân sự ${node.label} thành công!`);
                } else {
                    await departmentService.move(node.id, selectedParentId);
                    toast.success(`Đã di chuyển đơn vị ${node.label} thành công!`);
                }

                setModalOpen(false);
                onRefresh?.();
            } catch (error) {
                console.error("Move Error:", error);
                toast.error(error.response?.data?.message || "Di chuyển thất bại");
            }
            return;
        }


        if (modalType === 'editAccount') {
            try {
                const payload = {
                    full_name: accountFormData.fullName,
                    employee_code: accountFormData.employeeCode,
                    email: accountFormData.email,
                    gender: accountFormData.gender,
                    address: accountFormData.address,
                    job_title: accountFormData.jobTitle,
                    phone_number: accountFormData.phone,
                    role_id: Number(accountFormData.roleId),
                    department_id: accountFormData.departmentId ? Number(accountFormData.departmentId) : null
                };


                const res = await userService.update(accountFormData.id, payload);
                await userService.updateUserPermissions(accountFormData.id, { 
                    permissionIds: selectedPermissionIds 
                });
                if (res.success) {
                    toast.success('Cập nhật thông tin thành công!');
                    setModalOpen(false);
                    onRefresh?.();
                }
            } catch (error) {
                console.error("Lỗi cập nhật:", error);
                toast.error('Không thể lưu thông tin nhân viên');
            }
            return;
        }

        if (!validateForm()) return;

        const targetNode = contextMenu.node || selectedNode;
        const parentId = targetNode ? targetNode.id : 'all';

        switch (modalType) {
            case 'addUnit':
                const unitData = {
                    ...formData,
                    parentId: parentId,
                    type: 'unit'
                };
                departmentService.create(unitData)
                    .then(() => {
                        toast.success('Thêm đơn vị thành công!');
                        setModalOpen(false);
                        resetForm();
                        onRefresh?.();
                    })
                    .catch(error => {
                        console.error("Add unit error:", error);
                        toast.error('Thêm đơn vị thất bại!');
                    });
                break;

            case 'addGroup':
                const groupData = {
                    ...formData,
                    parentId: parentId,
                    type: 'group'
                };
                departmentService.create(groupData)
                    .then(() => {
                        toast.success('Thêm nhóm thành công!');
                        setModalOpen(false);
                        resetForm();
                        onRefresh?.();
                    })
                    .catch(error => {
                        console.error("Add group error:", error);
                        toast.error('Thêm nhóm thất bại!');
                    });
                break;

            case 'editUnit':
            case 'editGroup':
                const nodeId = targetNode.id;
                const updateData = {
                    code: formData.code,
                    name: formData.name,
                    isCostCenter: formData.isCostCenter,
                    bank: formData.bank,
                    accountNumber: formData.accountNumber,
                    accountName: formData.accountName
                };
                departmentService.update(nodeId, updateData)
                    .then(() => {
                        toast.success('Cập nhật thành công!');
                        setModalOpen(false);
                        resetForm();
                        onRefresh?.();
                    })
                    .catch(error => {
                        console.error("Update error:", error);
                        toast.error('Cập nhật thất bại!');
                    });
                break;

            default:
                break;
        }
    };


    // Get modal title
    const getModalTitle = () => {
        switch (modalType) {
            case 'addUnit': return 'Thêm mới đơn vị';
            case 'addGroup': return 'Thêm mới nhóm bán hàng';
            case 'editUnit': return 'Sửa đơn vị';
            case 'editGroup': return 'Sửa nhóm';
            case 'editAccount': return 'Sửa thông tin nhân viên';
            case 'move': return 'Di chuyển đến';
            default: return '';
        }
    };

    // Flatten tree for move dropdown
    const flattenTree = (nodes, result = [], excludeId = null, level = 0) => {
        nodes?.forEach(n => {
            if (n.id !== excludeId && n.type !== 'account') {
                result.push({
                    id: n.id,
                    label: n.label,
                    type: n.type,
                    level
                });
            }
            if (n.children && n.id !== excludeId) {
                flattenTree(n.children, result, excludeId, level + 1);
            }
        });
        return result;
    };

    const currentNode = contextMenu.node || selectedNode;
    const availableParents = flattenTree(treeData, [], currentNode?.id);
    const parentsForMove = useMemo(() => {
        return flattenTree(
            treeData,
            [],
            currentNode?.type === 'account' ? null : currentNode?.id 
        );
    }, [treeData, currentNode]);
    return (
        <div className="custom-tree-view">
            {treeData.map(node => (
                <TreeNode
                    key={node.id}
                    node={node}
                    level={0}
                    selectedId={selectedId}
                    onSelect={handleSelect}
                    onToggle={handleToggle}
                    expandedNodes={expandedNodes}
                    highlightedIds={highlightedIds}
                    onMoveNode={handleMoveNode}
                    setContextMenu={setContextMenu}
                />
            ))}

            {/* Context Menu */}
            {contextMenu.visible && contextMenu.node && (
                <div
                    ref={menuRef}
                    className="tree-context-menu"
                    style={{
                        position: 'fixed',
                        ...contextMenu.style,
                        zIndex: 9999
                    }}
                >
                    <ContextMenu
                        node={contextMenu.node}
                        onAction={handleMenuAction}
                    />
                </div>
            )}

            {/* Form Modal */}
            <Modal isOpen={modalOpen} toggle={() => setModalOpen(false)} centered size={modalType === 'editAccount' ? 'lg' : 'md'}>
                <ModalHeader toggle={() => setModalOpen(false)} className="bg-light">
                    {getModalTitle()}
                </ModalHeader>
                <ModalBody>
                    {modalType === 'move' ? (
                        <FormGroup>
                            <Label>Chọn vị trí mới</Label>
                            <Input
                                type="select"
                                value={selectedParentId}
                                onChange={(e) => setSelectedParentId(e.target.value)}
                            >
                                <option value="">-- Chọn đơn vị/nhóm cha --</option>
                                {availableParents.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {'　'.repeat(p.level)}
                                        {p.type === 'root' ? '📁' : p.type === 'unit' ? '🏢' : '👥'} {p.label}
                                    </option>
                                ))}
                            </Input>
                        </FormGroup>
                    ) : modalType === 'editAccount' ? (
                        <Form>
                            {/* Avatar */}
                            <div className="text-center mb-4">
                                <div className="position-relative d-inline-block">
                                    <div
                                        className="avatar-preview rounded-circle bg-light d-flex align-items-center justify-content-center border"
                                        style={{ width: '100px', height: '100px', overflow: 'hidden' }}
                                    >
                                        {accountFormData.avatar ? (
                                            <img
                                                src={accountFormData.avatar}
                                                alt="Avatar"
                                                className="w-100 h-100 object-fit-cover"
                                            />
                                        ) : (
                                            <i className="ri-user-line text-muted" style={{ fontSize: '40px' }}></i>
                                        )}
                                    </div>
                                    <label
                                        htmlFor="avatarUpload"
                                        className="position-absolute bottom-0 end-0 bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                                        style={{ width: '32px', height: '32px', cursor: 'pointer' }}
                                    >
                                        <i className="ri-camera-line"></i>
                                    </label>
                                    <input
                                        type="file"
                                        id="avatarUpload"
                                        className="d-none"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    setAccountFormData(prev => ({
                                                        ...prev,
                                                        avatar: reader.result
                                                    }));
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                    />
                                </div>
                                <p className="text-muted small mt-2 mb-0">Click để thay đổi ảnh đại diện</p>
                            </div>

                            <div className="row">
                                <div className="col-md-6">
                                    <FormGroup>
                                        <Label for="employeeCode">Mã nhân viên <span className="text-danger">*</span></Label>
                                        <Input
                                            type="text"
                                            name="employeeCode"
                                            id="employeeCode"
                                            placeholder="Nhập mã nhân viên..."
                                            value={accountFormData.employeeCode}
                                            onChange={handleAccountInputChange}
                                        />
                                    </FormGroup>
                                </div>
                                <div className="col-md-6">
                                    <FormGroup>
                                        <Label for="fullName">Tên nhân viên <span className="text-danger">*</span></Label>
                                        <Input
                                            type="text"
                                            name="fullName"
                                            id="fullName"
                                            placeholder="Nhập tên nhân viên..."
                                            value={accountFormData.fullName}
                                            onChange={handleAccountInputChange}
                                        />
                                    </FormGroup>
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-md-6">
                                    <FormGroup>
                                        <Label for="email">Email</Label>
                                        <Input
                                            type="email"
                                            name="email"
                                            id="email"
                                            placeholder="Nhập email..."
                                            value={accountFormData.email}
                                            onChange={handleAccountInputChange}
                                        />
                                    </FormGroup>
                                </div>
                                <div className="col-md-6">
                                    <FormGroup>
                                        <Label for="phone">Điện thoại</Label>
                                        <Input
                                            type="text"
                                            name="phone"
                                            id="phone"
                                            placeholder="Nhập số điện thoại..."
                                            value={accountFormData.phone}
                                            onChange={handleAccountInputChange}
                                        />
                                    </FormGroup>
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-md-6">
                                    <FormGroup>
                                        <Label for="gender">Giới tính</Label>
                                        <Input type="select" name="gender" value={accountFormData.gender} onChange={handleAccountInputChange}>
                                            <option value="MALE">Nam</option>
                                            <option value="FEMALE">Nữ</option>
                                            <option value="OTHER">Khác</option>
                                        </Input>
                                    </FormGroup>
                                </div>
                                <div className="col-md-6">
                                    <FormGroup>
                                        <Label for="jobTitle">Chức danh</Label>
                                        <Input
                                            type="text"
                                            name="jobTitle"
                                            id="jobTitle"
                                            placeholder="Nhập chức danh..."
                                            value={accountFormData.jobTitle}
                                            onChange={handleAccountInputChange}
                                        />
                                    </FormGroup>
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-md-6">
                                    <FormGroup>
                                        <Label>Chức vụ (Vai trò)</Label>
                                        <Input
                                            type="select"
                                            name="roleId"
                                            value={accountFormData.roleId || ""}
                                            onChange={handleAccountInputChange}
                                        >
                                            <option value="">-- Chọn chức vụ --</option>
                                            {roles.map(r => (
                                                <option key={r.id} value={r.id}>{r.name}</option>
                                            ))}
                                        </Input>
                                    </FormGroup>
                                </div>
                                <div className="col-md-6">
                                    <FormGroup>
                                        <Label>Bộ phận</Label>
                                        <Input
                                            type="select"
                                            name="departmentId"
                                            value={accountFormData.departmentId || ""}
                                            onChange={handleAccountInputChange}
                                        >
                                            <option value="">-- Chọn bộ phận --</option>
                                            {allDepts.map(d => (
                                                <option key={d.id} value={d.id}>{d.name}</option>
                                            ))}
                                        </Input>
                                    </FormGroup>
                                </div>
                            </div>
                            <FormGroup>
                                <Label for="address">Địa chỉ</Label>
                                <Input
                                    type="text"
                                    name="address"
                                    id="address"
                                    placeholder="Nhập địa chỉ..."
                                    value={accountFormData.address}
                                    onChange={handleAccountInputChange}
                                />
                            </FormGroup>
                            <div className="mt-4">
        
         
    </div>
                        </Form>
                    ) : (
                        <Form>
                            <FormGroup>
                                <Label for="code">
                                    {modalType.includes('Unit') ? 'Mã đơn vị' : 'Mã nhóm'} <span className="text-danger">*</span>
                                </Label>
                                <Input
                                    type="text"
                                    name="code"
                                    id="code"
                                    placeholder="Nhập mã..."
                                    value={formData.code}
                                    onChange={handleInputChange}
                                    invalid={!!formErrors.code}
                                />
                                <FormFeedback>{formErrors.code}</FormFeedback>
                            </FormGroup>
                            <FormGroup>
                                <Label for="name">
                                    {modalType.includes('Unit') ? 'Tên đơn vị' : 'Tên nhóm'} <span className="text-danger">*</span>
                                </Label>
                                <Input
                                    type="text"
                                    name="name"
                                    id="name"
                                    placeholder="Nhập tên..."
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    invalid={!!formErrors.name}
                                />
                                <FormFeedback>{formErrors.name}</FormFeedback>
                            </FormGroup>
                            <FormGroup tag="fieldset">
                                <Label>Giám sát</Label>
                                <div className="d-flex gap-4">
                                    <FormGroup check>
                                        <Label check>
                                            <Input
                                                type="radio"
                                                name="isCostCenter"
                                                value="true"
                                                checked={formData.isCostCenter === true}
                                                onChange={handleInputChange}
                                            />
                                            {' '}Có
                                        </Label>
                                    </FormGroup>
                                    <FormGroup check>
                                        <Label check>
                                            <Input
                                                type="radio"
                                                name="isCostCenter"
                                                value="false"
                                                checked={formData.isCostCenter === false}
                                                onChange={handleInputChange}
                                            />
                                            {' '}Không
                                        </Label>
                                    </FormGroup>
                                </div>
                            </FormGroup>

                            {/* CHỈ HIỂN THỊ KHI LÀ NHÓM (Add Group hoặc Edit Group) */}
                            {(modalType === 'addGroup' || modalType === 'editGroup') && (
                                <>
                                    <div className="border-top my-3"></div>

                                    <FormGroup>
                                        <Label for="bank">Ngân hàng</Label>
                                        <Input
                                            type="text"
                                            name="bank"
                                            id="bank"
                                            value={formData.bank}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên ngân hàng..."
                                        />
                                    </FormGroup>

                                    <FormGroup>
                                        <Label for="accountNumber">Số tài khoản</Label>
                                        <InputGroup>
                                            <Input
                                                type="text"
                                                name="accountNumber"
                                                id="accountNumber"
                                                value={formData.accountNumber}
                                                onChange={handleInputChange}
                                                placeholder="Nhập số tài khoản..."
                                            />
                                            <InputGroupText className="bg-white">
                                                <i className="ri-qr-code-line cursor-pointer" title="Quét QR"></i>
                                            </InputGroupText>
                                        </InputGroup>
                                    </FormGroup>

                                    <FormGroup>
                                        <Label for="accountName">Tên tài khoản</Label>
                                        <Input
                                            type="text"
                                            name="accountName"
                                            id="accountName"
                                            value={formData.accountName}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên tài khoản..."
                                        />
                                    </FormGroup>
                                </>
                            )}

                        </Form>
                    )}
                </ModalBody>
                <ModalFooter>
                    <Button
                        color="primary"
                        onClick={handleSubmit}
                        disabled={modalType === 'move' && !selectedParentId}
                    >
                        {modalType === 'move' ? 'Di chuyển' : 'Hoàn thành'}
                    </Button>
                    <Button color="secondary" onClick={() => setModalOpen(false)}>
                        Đóng
                    </Button>
                </ModalFooter>
            </Modal>

            {/* Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                toggle={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                title={confirmModal.title}
                message={confirmModal.message}
                variant={confirmModal.variant}
                onConfirm={confirmModal.onConfirm}
                confirmText="Xác nhận"
                cancelText="Hủy"
            />
        </div>
    );
};

export default TreeView;