import React from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Form, FormGroup, Label, Input, Row, Col } from 'reactstrap';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const WarehouseModal = ({ isOpen, toggle, warehouse, onSubmit }) => {
    const isEdit = !!warehouse;

    const validationSchema = Yup.object({
        warehouse_code: Yup.string().required('Mã kho là bắt buộc'),
        warehouse_name: Yup.string().required('Tên kho là bắt buộc'),
        location: Yup.string().required('Địa điểm là bắt buộc'),
        area: Yup.number().required('Diện tích là bắt buộc').min(0, 'Diện tích phải lớn hơn 0'),
        capacity: Yup.number().required('Sức chứa là bắt buộc').min(0, 'Sức chứa phải lớn hơn 0'),
        manager: Yup.string().required('Người quản lý là bắt buộc'),
        phone: Yup.string().required('Số điện thoại là bắt buộc'),
        status: Yup.string().required('Trạng thái là bắt buộc'),
    });

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            warehouse_code: warehouse?.code || '',
            warehouse_name: warehouse?.name || '',
            location: warehouse?.location || '',
            area: warehouse?.area || '',
            capacity: warehouse?.capacity || '',
            manager: warehouse?.managerName || '',
            phone: warehouse?.phone || '',
            status: warehouse?.status || 'active',
            description: warehouse?.description || '',
        },
        enableReinitialize: true,
        validationSchema,
        onSubmit: (values) => {
            // Ensure numbers are numbers
            const payload = {
                ...values,
                area: parseFloat(values.area),
                capacity: parseFloat(values.capacity)
            };
            onSubmit(payload);
        },
    });

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg" centered>
            <ModalHeader toggle={toggle} className="bg-light">
                {isEdit ? 'Chỉnh sửa kho' : 'Thêm kho mới'}
            </ModalHeader>
            <Form onSubmit={formik.handleSubmit}>
                <ModalBody className="p-4">
                    <Row>
                        <Col md={6}>
                            <FormGroup>
                                <Label for="warehouse_code" className="fw-bold">Mã kho <span className="text-danger">*</span></Label>
                                <Input
                                    id="warehouse_code"
                                    name="warehouse_code"
                                    placeholder="VD: WH001"
                                    value={formik.values.warehouse_code}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    invalid={formik.touched.warehouse_code && formik.errors.warehouse_code}
                                    disabled={isEdit}
                                />
                                {formik.touched.warehouse_code && formik.errors.warehouse_code && <div className="text-danger small mt-1">{formik.errors.warehouse_code}</div>}
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <FormGroup>
                                <Label for="warehouse_name" className="fw-bold">Tên kho <span className="text-danger">*</span></Label>
                                <Input
                                    id="warehouse_name"
                                    name="warehouse_name"
                                    placeholder="VD: Kho Nguyên Liệu Chính"
                                    value={formik.values.warehouse_name}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    invalid={formik.touched.warehouse_name && formik.errors.warehouse_name}
                                />
                                {formik.touched.warehouse_name && formik.errors.warehouse_name && <div className="text-danger small mt-1">{formik.errors.warehouse_name}</div>}
                            </FormGroup>
                        </Col>
                    </Row>

                    <FormGroup>
                        <Label for="location" className="fw-bold">Địa điểm <span className="text-danger">*</span></Label>
                        <Input
                            id="location"
                            name="location"
                            placeholder="VD: 123 Đường ABC, Quận 1, TP.HCM"
                            value={formik.values.location}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            invalid={formik.touched.location && formik.errors.location}
                        />
                        {formik.touched.location && formik.errors.location && <div className="text-danger small mt-1">{formik.errors.location}</div>}
                    </FormGroup>

                    <Row>
                        <Col md={6}>
                            <FormGroup>
                                <Label for="area" className="fw-bold">Diện tích (m²) <span className="text-danger">*</span></Label>
                                <Input
                                    id="area"
                                    name="area"
                                    type="number"
                                    placeholder="VD: 500"
                                    value={formik.values.area}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    invalid={formik.touched.area && formik.errors.area}
                                />
                                {formik.touched.area && formik.errors.area && <div className="text-danger small mt-1">{formik.errors.area}</div>}
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <FormGroup>
                                <Label for="capacity" className="fw-bold">Sức chứa (kg)<span className="text-danger">*</span></Label>
                                <Input
                                    id="capacity"
                                    name="capacity"
                                    type="number"
                                    placeholder="VD: 1000"
                                    value={formik.values.capacity}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    invalid={formik.touched.capacity && formik.errors.capacity}
                                />
                                {formik.touched.capacity && formik.errors.capacity && <div className="text-danger small mt-1">{formik.errors.capacity}</div>}
                            </FormGroup>
                        </Col>
                    </Row>

                    <Row>
                        <Col md={6}>
                            <FormGroup>
                                <Label for="manager" className="fw-bold">Người quản lý <span className="text-danger">*</span></Label>
                                <Input
                                    id="manager"
                                    name="manager"
                                    placeholder="VD: Nguyễn Văn A"
                                    value={formik.values.manager}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    invalid={formik.touched.manager && formik.errors.manager}
                                />
                                {formik.touched.manager && formik.errors.manager && <div className="text-danger small mt-1">{formik.errors.manager}</div>}
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <FormGroup>
                                <Label for="phone" className="fw-bold">Số điện thoại <span className="text-danger">*</span></Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    placeholder="VD: 0901234567"
                                    value={formik.values.phone}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    invalid={formik.touched.phone && formik.errors.phone}
                                />
                                {formik.touched.phone && formik.errors.phone && <div className="text-danger small mt-1">{formik.errors.phone}</div>}
                            </FormGroup>
                        </Col>
                    </Row>

                    <FormGroup>
                        <Label for="status" className="fw-bold">Trạng thái <span className="text-danger">*</span></Label>
                        <Input
                            id="status"
                            name="status"
                            type="select"
                            value={formik.values.status}
                            onChange={formik.handleChange}
                            invalid={formik.touched.status && formik.errors.status}
                        >
                            <option value="active">Đang hoạt động</option>
                            <option value="inactive">Ngừng hoạt động</option>
                            <option value="maintenance">Đang bảo trì</option>
                        </Input>
                        {formik.touched.status && formik.errors.status && <div className="text-danger small mt-1">{formik.errors.status}</div>}
                    </FormGroup>

                    <FormGroup>
                        <Label for="description" className="fw-bold">Mô tả</Label>
                        <Input
                            id="description"
                            name="description"
                            type="textarea"
                            rows="3"
                            placeholder="Thêm mô tả chi tiết về kho..."
                            value={formik.values.description}
                            onChange={formik.handleChange}
                        />
                    </FormGroup>
                </ModalBody>
                <ModalFooter className="bg-light">
                    <Button color="light" onClick={toggle}>Hủy</Button>
                    <Button color="primary" type="submit" disabled={formik.isSubmitting}>
                        {formik.isSubmitting ? 'Đang xử lý...' : (isEdit ? 'Lưu thay đổi' : 'Thêm kho')}
                    </Button>
                </ModalFooter>
            </Form>
        </Modal>
    );
};

export default WarehouseModal;
