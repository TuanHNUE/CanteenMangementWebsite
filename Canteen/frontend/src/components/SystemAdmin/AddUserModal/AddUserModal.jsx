import React, { useState, useEffect } from 'react';
import {
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Nav,
    NavItem,
    NavLink,
    Button,
    TabContent,
    TabPane
} from 'reactstrap';
import classnames from 'classnames';
import GeneralInfoForm from './GeneralInfoForm';
import MenuPermissionTab from '../UserDetailDrawer/MenuPermissionTab';
import userService from '../../../services/userService';
import { useToast } from '../../Common/ToastNotification';
import './AddUserModal.scss';

const AddUserModal = ({ isOpen, toggle, onSuccess }) => {
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('info');
    const [menuIds, setMenuIds] = useState([]);
    const [readonlyPermissionIds, setReadonlyPermissionIds] = useState([]);
    const [roles, setRoles] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [isSaving, setIsSaving] = useState(false);

    const initialFormData = {
        username: '',
        employeeCode: '',
        fullName: '',
        password: '',
        email: '',
        roleId: '',
        departmentId: '',
        isActive: true,
        phoneNumber: '',
        position: '',
        address: '',
        gender: 'OTHER'
    };

    const [formData, setFormData] = useState(initialFormData);

    useEffect(() => {
        if (isOpen) {
            fetchInitialData();
            setFormData(initialFormData);
            setMenuIds([]);
            setReadonlyPermissionIds([]);
            setActiveTab('info');
        }
    }, [isOpen]);

    const handleChange = async (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (name === 'roleId') {
            if (value) {
                try {
                    const res = await userService.getRolePermissions(value);
                    if (res.success) {
                        setMenuIds(res.data);
                        setReadonlyPermissionIds(res.data);
                    }
                } catch (error) {
                    console.error("Error fetching role permissions:", error);
                }
            } else {
                setMenuIds([]);
                setReadonlyPermissionIds([]);
            }
        }
    };

    const fetchInitialData = async () => {
        try {
            const [rolesRes, departmentsRes] = await Promise.all([
                userService.getRoles(),
                userService.getDepartments()
            ]);

            if (rolesRes.success) setRoles(rolesRes.data);
            if (departmentsRes.success) setDepartments(departmentsRes.data);
        } catch (error) {
            console.error("Error fetching initial data:", error);
            toast.error("Không thể tải danh mục vai trò hoặc bộ phận");
        }
    };

    const handleSubmit = async () => {
        const requiredFields = ['username', 'fullName', 'email', 'password', 'roleId', 'departmentId', 'employeeCode'];
        const missingFields = requiredFields.filter(f => !formData[f]);

        if (missingFields.length > 0) {
            toast.warning(`Vui lòng điền đầy đủ các trường bắt buộc!`);
            return;
        }

        if (menuIds.length === 0) {
            toast.warning("Vui lòng chọn ít nhất một quyền trong Menu phân quyền!");
            setActiveTab('menu');
            return;
        }

        setIsSaving(true);
        try {
            const payload = {
                username: formData.username,
                full_name: formData.fullName,
                email: formData.email,
                password: formData.password,
                employee_code: formData.employeeCode,
                role_id: Number(formData.roleId),
                department_id: formData.departmentId ? Number(formData.departmentId) : null,

                phone_number: formData.phoneNumber,
                address: formData.address,
                gender: formData.gender,
                is_active: formData.isActive
            };

            const res = await userService.create(payload);

            if (res.success) {
                const newUserId = res.data.id;

                try {
                    const cleanPermissionIds = menuIds
                        .filter(id => !isNaN(Number(id)))
                        .map(id => Number(id));

                    const permRes = await userService.updateUserPermissions(newUserId, { permissionIds: cleanPermissionIds });
                    if (!permRes.success) {
                        toast.warning("Người dùng đã được tạo nhưng lỗi phân quyền: " + permRes.message);
                    }
                } catch (permError) {
                    console.error("Error saving permissions:", permError);
                    toast.warning("Người dùng đã được tạo nhưng gặp lỗi khi lưu quyền hạn.");
                }

                toast.success("Thêm mới người dùng thành công!");
                if (onSuccess) onSuccess();
                toggle();
            } else {
                toast.error(res.message || "Lỗi khi tạo người dùng");
            }
        } catch (error) {
            console.error("Create user error:", error);
            const errorMsg = error.response?.data?.message || "Lỗi hệ thống khi tạo người dùng";
            toast.error(errorMsg);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="xl" centered scrollable className="add-user-modal">
            <ModalHeader toggle={toggle} className="border-bottom">
                <i className="ri-user-add-line me-2 align-middle text-success"></i>
                Thêm mới người dùng
            </ModalHeader>

            <ModalBody className="p-0">
                <div className="p-3">
                    <Nav tabs className="nav-tabs-custom">
                        <NavItem>
                            <NavLink
                                className={classnames({ active: activeTab === 'info' }, "cursor-pointer")}
                                onClick={() => setActiveTab('info')}
                            >
                                <span className="d-none d-sm-block">Thông tin chung <span className="text-danger">*</span></span>
                                <span className="d-block d-sm-none"><i className="ri-information-line"></i></span>
                            </NavLink>
                        </NavItem>
                        <NavItem>
                            <NavLink
                                className={classnames({ active: activeTab === 'menu' }, "cursor-pointer")}
                                onClick={() => setActiveTab('menu')}
                            >
                                <span className="d-none d-sm-block">Menu phân quyền <span className="text-danger">*</span></span>
                                <span className="d-block d-sm-none"><i className="ri-list-settings-line"></i></span>
                            </NavLink>
                        </NavItem>
                    </Nav>

                    <TabContent activeTab={activeTab} className="p-1">
                        <TabPane tabId="info">
                            <GeneralInfoForm
                                roles={roles}
                                departments={departments}
                                formData={formData}
                                onChange={handleChange}
                            />
                        </TabPane>
                        <TabPane tabId="menu">
                            <MenuPermissionTab
                                value={menuIds}
                                onChange={setMenuIds}
                                readonlyPermissionIds={readonlyPermissionIds}
                            />
                        </TabPane>
                    </TabContent>
                </div>
            </ModalBody>

            <ModalFooter className="border-top">
                <Button color="light" onClick={toggle} disabled={isSaving}>
                    Hủy bỏ
                </Button>
                <Button color="success" onClick={handleSubmit} disabled={isSaving}>
                    {isSaving ? (
                        <span className="spinner-border spinner-border-sm me-1"></span>
                    ) : (
                        <i className="ri-save-line me-1 align-bottom"></i>
                    )}
                    Lưu thông tin
                </Button>
            </ModalFooter>
        </Modal>
    );
};

export default AddUserModal;
