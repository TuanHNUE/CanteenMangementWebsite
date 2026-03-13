import React, { useState } from 'react';
import { 
    Modal, 
    ModalHeader, 
    ModalBody, 
    ModalFooter, 
    Button, 
    Form, 
    FormGroup, 
    Label, 
    Input 
} from 'reactstrap';
import './ClickNode.scss';

const ClickNode = ({ node, onClose, onAddUnit, onAddGroup, onEdit, onDelete, onMoveNode, allNodes = [] }) => {
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState(''); 
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        isCostCenter: false
    });
    const [selectedParentId, setSelectedParentId] = useState('');
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

    const isRoot = node.id === 'all' || node.type === 'root';
    const isUnit = node.type === 'unit';
    const isGroup = node.type === 'group';
    const isAccount = node.type === 'account';

    const resetForm = () => {
        setFormData({ code: '', name: '', isCostCenter: false });
        setSelectedParentId('');
    };

    const handleAddUnit = () => {
        setModalType('addUnit');
        resetForm();
        setModalOpen(true);
        onClose?.();
    };

    const handleAddGroup = () => {
        setModalType('addGroup');
        resetForm();
        setModalOpen(true);
        onClose?.();
    };

    const handleEdit = () => {
        setModalType('edit');
        setFormData({
            code: node.code || '',
            name: node.label || node.name || '',
            isCostCenter: node.isCostCenter || false
        });
        setModalOpen(true);
        onClose?.();
    };

    const handleMoveClick = () => {
        setModalType('move');
        setSelectedParentId('');
        setModalOpen(true);
        onClose?.();
    };

    const handleDeleteClick = () => {
        setDeleteConfirmOpen(true);
        onClose?.();
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = () => {
        const payload = {
            ...formData,
            parentId: node.id
        };

        if (modalType === 'addUnit') {
            onAddUnit?.({ ...payload, type: 'unit' });
        } else if (modalType === 'addGroup') {
            onAddGroup?.({ ...payload, type: 'group' });
        } else if (modalType === 'edit') {
            onEdit?.(node.id, formData);
        } else if (modalType === 'move') {
            onMoveNode?.(node.id, selectedParentId);
        }
        setModalOpen(false);
        resetForm();
    };

    const handleDelete = () => {
        onDelete?.(node.id);
        setDeleteConfirmOpen(false);
    };

    const getModalTitle = () => {
        switch (modalType) {
            case 'addUnit': return 'Thêm đơn vị mới';
            case 'addGroup': return 'Thêm nhóm mới';
            case 'edit': return `Sửa ${isUnit ? 'đơn vị' : 'nhóm'}`;
            case 'move': return 'Di chuyển đến';
            default: return '';
        }
    };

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

    const availableParents = flattenTree(allNodes, [], node.id);

    const renderMenuItems = () => {
        if (isRoot) {
            return (
                <>
                    <div className="context-menu-item" onClick={handleAddUnit}>
                        <i className="ri-building-line text-success me-2"></i>
                        Thêm đơn vị
                    </div>
                    <div className="context-menu-item" onClick={handleAddGroup}>
                        <i className="ri-group-line text-warning me-2"></i>
                        Thêm nhóm
                    </div>
                    <div className="context-menu-divider"></div>
                    <div className="context-menu-item">
                        <i className="ri-settings-3-line text-primary me-2"></i>
                        Thông tin tổ chức
                    </div>
                </>
            );
        }

        if (isUnit) {
            return (
                <>
                    <div className="context-menu-item" onClick={handleAddUnit}>
                        <i className="ri-building-line text-success me-2"></i>
                        Thêm đơn vị con
                    </div>
                    <div className="context-menu-item" onClick={handleAddGroup}>
                        <i className="ri-group-line text-warning me-2"></i>
                        Thêm nhóm con
                    </div>
                    <div className="context-menu-divider"></div>
                    <div className="context-menu-item" onClick={handleEdit}>
                        <i className="ri-edit-box-line text-primary me-2"></i>
                        Sửa đơn vị
                    </div>
                    <div className="context-menu-item" onClick={handleMoveClick}>
                        <i className="ri-drag-move-line text-info me-2"></i>
                        Di chuyển
                    </div>
                    <div className="context-menu-item text-danger" onClick={handleDeleteClick}>
                        <i className="ri-delete-bin-line me-2"></i>
                        Xóa đơn vị
                    </div>
                    <div className="context-menu-divider"></div>
                    <div className="context-menu-item">
                        <i className="ri-user-add-line text-warning me-2"></i>
                        Thêm quản lý
                    </div>
                    <div className="context-menu-item">
                        <i className="ri-user-add-line text-danger me-2"></i>
                        Thêm kế toán
                    </div>
                </>
            );
        }

        if (isGroup) {
            return (
                <>
                    <div className="context-menu-item" onClick={handleAddGroup}>
                        <i className="ri-group-line text-warning me-2"></i>
                        Thêm nhóm con
                    </div>
                    <div className="context-menu-divider"></div>
                    <div className="context-menu-item" onClick={handleEdit}>
                        <i className="ri-edit-box-line text-primary me-2"></i>
                        Sửa nhóm
                    </div>
                    <div className="context-menu-item" onClick={handleMoveClick}>
                        <i className="ri-drag-move-line text-info me-2"></i>
                        Di chuyển
                    </div>
                    <div className="context-menu-item text-danger" onClick={handleDeleteClick}>
                        <i className="ri-delete-bin-line me-2"></i>
                        Xóa nhóm
                    </div>
                    <div className="context-menu-divider"></div>
                    <div className="context-menu-item">
                        <i className="ri-user-add-line text-warning me-2"></i>
                        Thêm quản lý
                    </div>
                    <div className="context-menu-item">
                        <i className="ri-user-add-line text-danger me-2"></i>
                        Thêm kế toán
                    </div>
                    <div className="context-menu-item">
                        <i className="ri-user-add-line text-info me-2"></i>
                        Thêm nhân viên
                    </div>
                </>
            );
        }

        if (isAccount) {
const isLocked = node.status === 'inactive';
            return (
                <>
                    <div className="context-menu-item">
                        <i className="ri-edit-box-line text-info me-2"></i>
                        Sửa thông tin
                    </div>
                    <div className="context-menu-item" onClick={handleMoveClick}>
                        <i className="ri-drag-move-line text-warning me-2"></i>
                        Di chuyển
                    </div>
                    <div className="context-menu-item text-danger" onClick={() => onAction('removeAccount')}>
                        <i className="ri-delete-bin-line me-2"></i>
                        Xóa khỏi đơn vị
                    </div>
                    <div className="context-menu-divider"></div>
                    <div className="context-menu-item" onClick={() => onAction(isLocked ? 'unlockAccount' : 'lockAccount')}>
                        <i className={isLocked ? "ri-lock-unlock-line text-success me-2" : "ri-lock-2-line text-danger me-2"}></i>
                        {isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                    </div>
                </>
            );
        }

        return null;
    };

    return (
        <>
            <div className="context-menu-content">
                {renderMenuItems()}
            </div>

            <Modal isOpen={modalOpen} toggle={() => setModalOpen(false)} centered>
                <ModalHeader toggle={() => setModalOpen(false)}>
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
                    ) : (
                        <Form>
                            <FormGroup>
                                <Label for="code">Mã <span className="text-danger">*</span></Label>
                                <Input
                                    type="text"
                                    name="code"
                                    id="code"
                                    placeholder="Nhập mã..."
                                    value={formData.code}
                                    onChange={handleInputChange}
                                />
                            </FormGroup>
                            <FormGroup>
                                <Label for="name">Tên <span className="text-danger">*</span></Label>
                                <Input
                                    type="text"
                                    name="name"
                                    id="name"
                                    placeholder="Nhập tên..."
                                    value={formData.name}
                                    onChange={handleInputChange}
                                />
                            </FormGroup>
                            <FormGroup check>
                                <Label check>
                                    <Input
                                        type="checkbox"
                                        name="isCostCenter"
                                        checked={formData.isCostCenter}
                                        onChange={handleInputChange}
                                    />
                                    {' '}Là trung tâm chi phí
                                </Label>
                            </FormGroup>
                        </Form>
                    )}
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" outline onClick={() => setModalOpen(false)}>
                        Hủy
                    </Button>
                    <Button 
                        color="primary" 
                        onClick={handleSubmit}
                        disabled={
                            modalType === 'move' 
                                ? !selectedParentId 
                                : !formData.code || !formData.name
                        }
                    >
                        {modalType === 'move' ? 'Di chuyển' : 'Lưu'}
                    </Button>
                </ModalFooter>
            </Modal>

            <Modal isOpen={deleteConfirmOpen} toggle={() => setDeleteConfirmOpen(false)} centered size="sm">
                <ModalHeader toggle={() => setDeleteConfirmOpen(false)}>
                    Xác nhận xóa
                </ModalHeader>
                <ModalBody>
                    <div className="text-center">
                        <i className="ri-error-warning-line text-warning" style={{ fontSize: '48px' }}></i>
                        <p className="mt-3 mb-1">
                            Bạn có chắc chắn muốn xóa
                        </p>
                        <p className="fw-bold">{node.label}?</p>
                        {node.children && node.children.length > 0 && (
                            <p className="text-danger small mb-0">
                                <i className="ri-alert-line me-1"></i>
                                Tất cả phần tử con cũng sẽ bị xóa!
                            </p>
                        )}
                    </div>
                </ModalBody>
                <ModalFooter className="justify-content-center">
                    <Button color="secondary" outline onClick={() => setDeleteConfirmOpen(false)}>
                        Hủy
                    </Button>
                    <Button color="danger" onClick={handleDelete}>
                        Xóa
                    </Button>
                </ModalFooter>
            </Modal>
        </>
    );
};

export default ClickNode;