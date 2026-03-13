import React, { useState, useEffect } from "react";
import { Modal, ModalHeader, ModalBody, ModalFooter, Row, Col, Form, FormGroup, Label, Input, Button } from "reactstrap";
import userService from "../../services/userService";
import { useToast } from "../Common/ToastNotification";

const DriverAddModal = ({ onClose, onSave, existingDriverUserIds = [] }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [fetchingUsers, setFetchingUsers] = useState(false);

    const [data, setData] = useState({
        userId: "",
        licenseNumber: "",
        licenseClass: "",
        licenseExpiry: "",
        yearsOfExperience: "",
        status: "AVAILABLE"
    });

    useEffect(() => {
        const fetchUsers = async () => {
            setFetchingUsers(true);
            try {
                const response = await userService.getAll();
                const userList = Array.isArray(response) ? response : (response.data || []);
                const nonDrivers = userList.filter(u => {
                    const isAlreadyDriver = existingDriverUserIds.includes(u.id);
                    const isDriverPosition = (
                        (u.jobTitle && (u.jobTitle.toLowerCase().includes('tài xế') || u.jobTitle.toLowerCase().includes('lái xe'))) ||
                        (u.role && u.role.name && u.role.name.toLowerCase().includes('driver'))
                    );
                    return !isAlreadyDriver && isDriverPosition;
                });
                setUsers(nonDrivers);
            } catch (error) {
                console.error("Error fetching users:", error);
                toast.error("Không thể tải danh sách nhân viên");
            } finally {
                setFetchingUsers(false);
            }
        };
        fetchUsers();
    }, [existingDriverUserIds, toast]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData(prev => ({
            ...prev,
            [name]: name === "yearsOfExperience" ? (value === "" ? "" : parseInt(value)) : value
        }));
    };

    const handleSave = async () => {
        if (!data.userId) return toast.warning("Vui lòng chọn nhân viên");
        if (!data.licenseNumber) return toast.warning("Vui lòng nhập số GPLX");
        if (!data.licenseClass) return toast.warning("Vui lòng nhập hạng GPLX");
        if (!data.licenseExpiry) return toast.warning("Vui lòng chọn ngày hết hạn GPLX");
        if (data.yearsOfExperience === "") return toast.warning("Vui lòng nhập số năm kinh nghiệm");

        setLoading(true);
        try {
            if (onSave) {
                const success = await onSave(data);
                if (success) onClose();
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={true} toggle={onClose} size="lg" centered scrollable className="add-user-modal">
            <ModalHeader toggle={onClose} className="border-bottom">
                <i className="ri-user-add-line me-2 align-middle text-primary"></i>
                Thêm mới lái xe vào hệ thống
            </ModalHeader>

            <ModalBody className="p-4">
                <Form className="general-info-form p-0">
                    <Row>
                        <Col md={12}>
                            <FormGroup>
                                <Label for="userId">
                                    <i className="ri-user-search-line me-1"></i>
                                    Chọn nhân viên <span className="text-danger">*</span>
                                </Label>
                                <Input
                                    type="select"
                                    name="userId"
                                    id="userId"
                                    value={data.userId}
                                    onChange={handleChange}
                                    disabled={loading || fetchingUsers}
                                >
                                    <option value="">-- Chọn nhân viên từ danh sách --</option>
                                    {users.map(u => (
                                        <option key={u.id} value={u.id}>
                                            {u.fullName || u.username} ({u.employeeCode || "N/A"}) - {u.jobTitle || u.role?.name || "Không có chức danh"}
                                        </option>
                                    ))}
                                </Input>
                                {fetchingUsers && <small className="text-muted"><i className="bx bx-loader bx-spin me-1"></i>Đang tải danh sách...</small>}
                            </FormGroup>
                        </Col>
                    </Row>

                    <Row className="mt-3">
                        <Col md={6}>
                            <FormGroup>
                                <Label for="licenseNumber">
                                    <i className="ri-id-card-line me-1"></i>
                                    Số GPLX <span className="text-danger">*</span>
                                </Label>
                                <Input
                                    name="licenseNumber"
                                    id="licenseNumber"
                                    placeholder="Ví dụ: 085012345678"
                                    value={data.licenseNumber}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <FormGroup>
                                <Label for="licenseClass">
                                    <i className="ri-steering-2-line me-1"></i>
                                    Hạng GPLX <span className="text-danger">*</span>
                                </Label>
                                <Input
                                    name="licenseClass"
                                    id="licenseClass"
                                    placeholder="Ví dụ: B2, C, D..."
                                    value={data.licenseClass}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                            </FormGroup>
                        </Col>
                    </Row>

                    <Row className="mt-3">
                        <Col md={6}>
                            <FormGroup>
                                <Label for="licenseExpiry">
                                    <i className="ri-calendar-event-line me-1"></i>
                                    Ngày hết hạn <span className="text-danger">*</span>
                                </Label>
                                <Input
                                    type="date"
                                    name="licenseExpiry"
                                    id="licenseExpiry"
                                    value={data.licenseExpiry}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <FormGroup>
                                <Label for="yearsOfExperience">
                                    <i className="ri-medal-line me-1"></i>
                                    Kinh nghiệm (năm)
                                </Label>
                                <Input
                                    type="number"
                                    name="yearsOfExperience"
                                    id="yearsOfExperience"
                                    min="0"
                                    value={data.yearsOfExperience}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                            </FormGroup>
                        </Col>
                    </Row>


                </Form>
            </ModalBody>

            <ModalFooter className="border-top bg-light">
                <Button color="light" onClick={onClose} disabled={loading}>
                    Hủy bỏ
                </Button>
                <Button color="primary" onClick={handleSave} disabled={loading} className="px-4">
                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-1"></span>
                            Đang xử lý...
                        </>
                    ) : (
                        <>
                            <i className="ri-save-line me-1 align-bottom"></i>
                            Tạo mới hồ sơ
                        </>
                    )}
                </Button>
            </ModalFooter>
        </Modal>
    );
};

export default DriverAddModal;
