import React, { useState } from 'react';
import { Row, Col, Form, FormGroup, Label, Input } from 'reactstrap';

const GeneralInfoForm = ({ roles = [], departments = [], formData, onChange }) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <Form className="general-info-form">
            <Row>
                <Col md={3}>
                    <FormGroup>
                        <Label for="username">Tên đăng nhập <span className="text-danger">*</span></Label>
                        <Input
                            type="text"
                            name="username"
                            id="username"
                            placeholder="Nhập tên đăng nhập"
                            value={formData.username}
                            onChange={onChange}
                        />
                    </FormGroup>
                </Col>
                <Col md={3}>
                    <FormGroup>
                        <Label for="employeeCode">Mã nhân viên <span className="text-danger">*</span></Label>
                        <Input
                            type="text"
                            name="employeeCode"
                            id="employeeCode"
                            placeholder="Nhập mã nhân viên"
                            value={formData.employeeCode}
                            onChange={onChange}
                        />
                    </FormGroup>
                </Col>
                <Col md={3}>
                    <FormGroup>
                        <Label for="fullName">Họ tên <span className="text-danger">*</span></Label>
                        <Input
                            type="text"
                            name="fullName"
                            id="fullName"
                            placeholder="Nhập họ tên"
                            value={formData.fullName}
                            onChange={onChange}
                        />
                    </FormGroup>
                </Col>
                <Col md={3}>
                    <FormGroup>
                        <Label for="password">Mật khẩu <span className="text-danger">*</span></Label>
                        <div className="position-relative">
                            <Input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                id="password"
                                placeholder="Nhập mật khẩu"
                                value={formData.password}
                                onChange={onChange}
                            />
                            <button
                                type="button"
                                className="btn border-0 position-absolute end-0 top-50 translate-middle-y"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                <i className={showPassword ? "ri-eye-off-line" : "ri-eye-line"}></i>
                            </button>
                        </div>
                    </FormGroup>
                </Col>
            </Row>

            <Row>
                <Col md={4}>
                    <FormGroup>
                        <Label for="roleId">Vai trò / Chức vụ <span className="text-danger">*</span></Label>
                        <Input
                            type="select"
                            name="roleId"
                            id="roleId"
                            value={formData.roleId}
                            onChange={onChange}
                        >
                            <option value="">-- Chọn vai trò --</option>
                            {roles.map(role => (
                                <option key={role.id} value={role.id}>{role.name}</option>
                            ))}
                        </Input>
                    </FormGroup>
                </Col>
                <Col md={4}>
                    <FormGroup>
                        <Label for="departmentId">Bộ phận <span className="text-danger">*</span></Label>
                        <Input
                            type="select"
                            name="departmentId"
                            id="departmentId"
                            value={formData.departmentId}
                            onChange={onChange}
                        >
                            <option value="">-- Chọn bộ phận --</option>
                            {departments.map(dept => (
                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                            ))}
                        </Input>
                    </FormGroup>
                </Col>
                <Col md={4}>
                    <FormGroup className="pt-4">
                        <div className="form-check form-switch mt-2">
                            <Input
                                type="checkbox"
                                name="isActive"
                                className="form-check-input"
                                id="isActive"
                                checked={formData.isActive}
                                onChange={onChange}
                            />
                            <Label className="form-check-label" for="isActive">Trạng thái Hoạt động</Label>
                        </div>
                    </FormGroup>
                </Col>
            </Row>

            <Row>
                <Col md={4}>
                    <FormGroup>
                        <Label>Giới tính</Label>
                        <div className="d-flex gap-3 mt-1">
                            <div className="form-check">
                                <Input
                                    type="radio"
                                    name="gender"
                                    id="genderMale"
                                    value="MALE"
                                    checked={formData.gender === 'MALE'}
                                    onChange={onChange}
                                />
                                <Label check for="genderMale">Nam</Label>
                            </div>
                            <div className="form-check">
                                <Input
                                    type="radio"
                                    name="gender"
                                    id="genderFemale"
                                    value="FEMALE"
                                    checked={formData.gender === 'FEMALE'}
                                    onChange={onChange}
                                />
                                <Label check for="genderFemale">Nữ</Label>
                            </div>
                            <div className="form-check">
                                <Input
                                    type="radio"
                                    name="gender"
                                    id="genderOther"
                                    value="OTHER"
                                    checked={formData.gender === 'OTHER'}
                                    onChange={onChange}
                                />
                                <Label check for="genderOther">Khác</Label>
                            </div>
                        </div>
                    </FormGroup>
                </Col>
                <Col md={4}>
                    <FormGroup>
                        <Label for="phoneNumber">Số điện thoại</Label>
                        <Input
                            type="text"
                            name="phoneNumber"
                            id="phoneNumber"
                            placeholder="Nhập số điện thoại"
                            value={formData.phoneNumber}
                            onChange={onChange}
                        />
                    </FormGroup>
                </Col>
                <Col md={4}>
                    <FormGroup>
                        <Label for="position">Chức danh</Label>
                        <Input
                            type="text"
                            name="position"
                            id="position"
                            placeholder="Nhập chức danh"
                            value={formData.position}
                            onChange={onChange}
                        />
                    </FormGroup>
                </Col>
            </Row>



            <Row>
                <Col md={4}>
                    <FormGroup>
                        <Label for="email">Email <span className="text-danger">*</span></Label>
                        <Input
                            type="email"
                            name="email"
                            id="email"
                            placeholder="example@company.com"
                            value={formData.email}
                            onChange={onChange}
                        />
                    </FormGroup>
                </Col>
                <Col md={8}>
                    <FormGroup>
                        <Label for="address">Địa chỉ</Label>
                        <Input
                            type="text"
                            name="address"
                            id="address"
                            placeholder="Nhập địa chỉ"
                            value={formData.address}
                            onChange={onChange}
                        />
                    </FormGroup>
                </Col>
            </Row>
        </Form>
    );
};

export default GeneralInfoForm;
