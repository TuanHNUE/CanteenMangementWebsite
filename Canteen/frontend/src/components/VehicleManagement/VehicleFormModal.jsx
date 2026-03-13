import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, FormGroup, Label, Input } from 'reactstrap';
import PropTypes from 'prop-types';

const FUEL_OPTIONS = ['Xăng', 'Dầu (Diesel)', 'Điện', 'Hybrid'];
const STATUS_OPTIONS = [
    { value: 'AVAILABLE', label: 'Sẵn sàng' },
    { value: 'ON_TRIP', label: 'Đang chạy' },
    { value: 'MAINTENANCE', label: 'Bảo dưỡng' },
    { value: 'UNAVAILABLE', label: 'Ngưng hoạt động' },
];
const DEFAULT_TYPES = ['Sedan 5 chỗ', 'SUV 7 chỗ', 'Minivan 9 chỗ', 'Minibus 16 chỗ'];

const emptyForm = {
    code: '',
    name: '',
    plateNumber: '',
    type: '',
    seatCapacity: '',
    yearOfManufacture: '',
    color: '',
    fuelType: '',
    status: 'AVAILABLE',
    insuranceExpiry: '',
    registrationExpiry: '',
    lastMaintenanceDate: '',
    nextMaintenanceDate: '',
    currentLocation: '',
};

const VehicleFormModal = ({ isOpen, toggle, vehicle, editMode, onSubmit, vehicleTypes }) => {
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (vehicle && editMode) {
            setFormData({
                code: vehicle.code || '',
                name: vehicle.name || '',
                plateNumber: vehicle.plateNumber || '',
                type: vehicle.type || '',
                seatCapacity: vehicle.seatCapacity || '',
                yearOfManufacture: vehicle.yearOfManufacture || '',
                color: vehicle.color || '',
                fuelType: vehicle.fuelType || '',
                status: vehicle.status || 'AVAILABLE',
                insuranceExpiry: vehicle.insuranceExpiry || '',
                registrationExpiry: vehicle.registrationExpiry || '',
                lastMaintenanceDate: vehicle.lastMaintenanceDate || '',
                nextMaintenanceDate: vehicle.nextMaintenanceDate || '',
                currentLocation: vehicle.currentLocation || '',
            });
        } else {
            setFormData(emptyForm);
        }
        setErrors({});
    }, [vehicle, editMode, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.code.trim()) newErrors.code = 'Vui lòng nhập mã xe';
        if (!formData.name.trim()) newErrors.name = 'Vui lòng nhập tên xe';
        if (!formData.plateNumber.trim()) newErrors.plateNumber = 'Vui lòng nhập biển số xe';
        if (!formData.type.trim()) newErrors.type = 'Vui lòng chọn loại xe';
        if (!formData.seatCapacity || parseInt(formData.seatCapacity) <= 0)
            newErrors.seatCapacity = 'Số chỗ ngồi phải lớn hơn 0';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;

        // Build payload — trim strings, coerce numbers, nullify empty optionals
        const payload = {
            code: formData.code.trim(),
            name: formData.name.trim(),
            plateNumber: formData.plateNumber.trim(),
            type: formData.type.trim(),
            seatCapacity: parseInt(formData.seatCapacity),
            status: formData.status || 'AVAILABLE',
            yearOfManufacture: formData.yearOfManufacture ? parseInt(formData.yearOfManufacture) : undefined,
            color: formData.color || undefined,
            fuelType: formData.fuelType || undefined,
            insuranceExpiry: formData.insuranceExpiry || undefined,
            registrationExpiry: formData.registrationExpiry || undefined,
            lastMaintenanceDate: formData.lastMaintenanceDate || undefined,
            nextMaintenanceDate: formData.nextMaintenanceDate || undefined,
            currentLocation: formData.currentLocation || undefined,
        };

        onSubmit(payload);
    };

    // Merge DB types + defaults, remove duplicates
    const allTypes = [...new Set([...DEFAULT_TYPES, ...vehicleTypes])];

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg">
            <ModalHeader toggle={toggle}>
                {editMode ? 'Sửa thông tin xe' : 'Thêm xe mới'}
            </ModalHeader>
            <form onSubmit={handleSubmit}>
                <ModalBody>
                    <div className="row">
                        {/* Mã xe */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="code">Mã xe <span className="text-danger">*</span></Label>
                                <Input type="text" name="code" id="code"
                                    value={formData.code} onChange={handleChange}
                                    placeholder="VH001" invalid={!!errors.code} />
                                {errors.code && <div className="invalid-feedback d-block">{errors.code}</div>}
                            </FormGroup>
                        </div>

                        {/* Tên xe */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="name">Tên xe <span className="text-danger">*</span></Label>
                                <Input type="text" name="name" id="name"
                                    value={formData.name} onChange={handleChange}
                                    invalid={!!errors.name} />
                                {errors.name && <div className="invalid-feedback d-block">{errors.name}</div>}
                            </FormGroup>
                        </div>

                        {/* Biển số */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="plateNumber">Biển số xe <span className="text-danger">*</span></Label>
                                <Input type="text" name="plateNumber" id="plateNumber"
                                    value={formData.plateNumber} onChange={handleChange}
                                    placeholder="51A-12345" invalid={!!errors.plateNumber} />
                                {errors.plateNumber && <div className="invalid-feedback d-block">{errors.plateNumber}</div>}
                            </FormGroup>
                        </div>

                        {/* Loại xe */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="type">Loại xe <span className="text-danger">*</span></Label>
                                <Input type="select" name="type" id="type"
                                    value={formData.type} onChange={handleChange}
                                    invalid={!!errors.type}>
                                    <option value="">-- Chọn loại xe --</option>
                                    {allTypes.map(t => <option key={t} value={t}>{t}</option>)}
                                </Input>
                                {errors.type && <div className="invalid-feedback d-block">{errors.type}</div>}
                            </FormGroup>
                        </div>

                        {/* Số chỗ */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="seatCapacity">Số chỗ ngồi <span className="text-danger">*</span></Label>
                                <Input type="number" name="seatCapacity" id="seatCapacity"
                                    value={formData.seatCapacity} onChange={handleChange}
                                    min="1" invalid={!!errors.seatCapacity} />
                                {errors.seatCapacity && <div className="invalid-feedback d-block">{errors.seatCapacity}</div>}
                            </FormGroup>
                        </div>

                        {/* Trạng thái */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="status">Trạng thái</Label>
                                <Input type="select" name="status" id="status"
                                    value={formData.status} onChange={handleChange}>
                                    {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </Input>
                            </FormGroup>
                        </div>

                        {/* Năm SX */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="yearOfManufacture">Năm sản xuất</Label>
                                <Input type="number" name="yearOfManufacture" id="yearOfManufacture"
                                    value={formData.yearOfManufacture} onChange={handleChange}
                                    min="1990" max={new Date().getFullYear() + 1} />
                            </FormGroup>
                        </div>

                        {/* Màu sắc */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="color">Màu sắc</Label>
                                <Input type="text" name="color" id="color"
                                    value={formData.color} onChange={handleChange} />
                            </FormGroup>
                        </div>

                        {/* Nhiên liệu */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="fuelType">Loại nhiên liệu</Label>
                                <Input type="select" name="fuelType" id="fuelType"
                                    value={formData.fuelType} onChange={handleChange}>
                                    <option value="">-- Chọn loại nhiên liệu --</option>
                                    {FUEL_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                                </Input>
                            </FormGroup>
                        </div>

                        {/* Vị trí */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="currentLocation">Vị trí hiện tại</Label>
                                <Input type="text" name="currentLocation" id="currentLocation"
                                    value={formData.currentLocation} onChange={handleChange} />
                            </FormGroup>
                        </div>

                        {/* Hạn bảo hiểm */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="insuranceExpiry">Hạn bảo hiểm</Label>
                                <Input type="date" name="insuranceExpiry" id="insuranceExpiry"
                                    value={formData.insuranceExpiry} onChange={handleChange} />
                            </FormGroup>
                        </div>

                        {/* Hạn đăng kiểm */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="registrationExpiry">Hạn đăng kiểm</Label>
                                <Input type="date" name="registrationExpiry" id="registrationExpiry"
                                    value={formData.registrationExpiry} onChange={handleChange} />
                            </FormGroup>
                        </div>

                        {/* Bảo dưỡng gần nhất */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="lastMaintenanceDate">Bảo dưỡng gần nhất</Label>
                                <Input type="date" name="lastMaintenanceDate" id="lastMaintenanceDate"
                                    value={formData.lastMaintenanceDate} onChange={handleChange} />
                            </FormGroup>
                        </div>

                        {/* Bảo dưỡng tiếp theo */}
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="nextMaintenanceDate">Bảo dưỡng tiếp theo</Label>
                                <Input type="date" name="nextMaintenanceDate" id="nextMaintenanceDate"
                                    value={formData.nextMaintenanceDate} onChange={handleChange} />
                            </FormGroup>
                        </div>
                    </div>
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={toggle}>Hủy</Button>
                    <Button color="primary" type="submit">
                        {editMode ? 'Cập nhật' : 'Thêm xe'}
                    </Button>
                </ModalFooter>
            </form>
        </Modal>
    );
};

VehicleFormModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    vehicle: PropTypes.object,
    editMode: PropTypes.bool.isRequired,
    onSubmit: PropTypes.func.isRequired,
    vehicleTypes: PropTypes.array.isRequired,
};

export default VehicleFormModal;
