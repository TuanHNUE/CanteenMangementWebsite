import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, FormGroup, Label, Input, FormFeedback } from 'reactstrap';
import { FACILITIES, BUILDINGS, FLOORS } from '../../services/mockRoomsService';
import './RoomFormModal.scss';

const INIT_FORM = {
    name: '',
    building: '',
    floor: '',
    capacity: '',
    facilities: [],
    description: '',
};

const validate = (form) => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Tên phòng không được để trống';
    if (!form.building) errors.building = 'Vui lòng chọn tòa nhà';
    if (!form.floor) errors.floor = 'Vui lòng chọn tầng';
    if (!form.capacity || isNaN(form.capacity) || Number(form.capacity) < 1)
        errors.capacity = 'Sức chứa phải là số nguyên dương';
    if (Number(form.capacity) > 500)
        errors.capacity = 'Sức chứa tối đa 500 người';
    return errors;
};

const RoomFormModal = ({ isOpen, toggle, onSave, room }) => {
    const isEdit = !!room;
    const [form, setForm] = useState(INIT_FORM);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (isEdit) {
                setForm({
                    name: room.name || '',
                    building: room.building || '',
                    floor: room.floor || '',
                    capacity: String(room.capacity || ''),
                    facilities: room.facilities || [],
                    description: room.description || '',
                });
            } else {
                setForm(INIT_FORM);
            }
            setErrors({});
        }
    }, [isOpen, isEdit, room]);

    const handleChange = (field, value) => {
        setForm(prev => ({ ...prev, [field]: value }));
        setErrors(prev => ({ ...prev, [field]: undefined }));
    };

    const toggleFacility = (id) => {
        setForm(prev => ({
            ...prev,
            facilities: prev.facilities.includes(id)
                ? prev.facilities.filter(f => f !== id)
                : [...prev.facilities, id],
        }));
    };

    const handleSubmit = async () => {
        const errs = validate(form);
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }
        setSaving(true);
        const payload = {
            ...form,
            capacity: Number(form.capacity),
            location: `${form.floor}, ${form.building}`,
        };
        const ok = await onSave(payload);
        setSaving(false);
        if (ok) toggle();
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} centered size="lg" className="room-form-modal">
            <ModalHeader toggle={toggle} className="room-form-modal__header">
                <i className={isEdit ? 'ri-edit-line me-2' : 'ri-add-circle-line me-2'} />
                {isEdit ? 'Chỉnh sửa phòng họp' : 'Thêm phòng họp mới'}
            </ModalHeader>

            <ModalBody className="room-form-modal__body">
                <div className="room-form-grid">
                    <FormGroup className="room-form-group col-full">
                        <Label>
                            <i className="ri-door-open-line" /> Tên phòng họp <span className="text-danger">*</span>
                        </Label>
                        <Input
                            placeholder="VD: Phòng họp A - Sao Sáng"
                            value={form.name}
                            onChange={e => handleChange('name', e.target.value)}
                            invalid={!!errors.name}
                        />
                        <FormFeedback>{errors.name}</FormFeedback>
                    </FormGroup>

                    <FormGroup className="room-form-group">
                        <Label>
                            <i className="ri-building-line" /> Tòa nhà <span className="text-danger">*</span>
                        </Label>
                        <Input
                            type="select"
                            value={form.building}
                            onChange={e => handleChange('building', e.target.value)}
                            invalid={!!errors.building}
                        >
                            <option value="">-- Chọn tòa nhà --</option>
                            {BUILDINGS.map(b => <option key={b} value={b}>{b}</option>)}
                        </Input>
                        <FormFeedback>{errors.building}</FormFeedback>
                    </FormGroup>

                    <FormGroup className="room-form-group">
                        <Label>
                            <i className="ri-hotel-line" /> Tầng <span className="text-danger">*</span>
                        </Label>
                        <Input
                            type="select"
                            value={form.floor}
                            onChange={e => handleChange('floor', e.target.value)}
                            invalid={!!errors.floor}
                        >
                            <option value="">-- Chọn tầng --</option>
                            {FLOORS.map(f => <option key={f} value={f}>{f}</option>)}
                        </Input>
                        <FormFeedback>{errors.floor}</FormFeedback>
                    </FormGroup>

                    <FormGroup className="room-form-group">
                        <Label>
                            <i className="ri-group-line" /> Sức chứa (người) <span className="text-danger">*</span>
                        </Label>
                        <Input
                            type="number"
                            min="1"
                            max="500"
                            placeholder="VD: 20"
                            value={form.capacity}
                            onChange={e => handleChange('capacity', e.target.value)}
                            invalid={!!errors.capacity}
                        />
                        <FormFeedback>{errors.capacity}</FormFeedback>
                    </FormGroup>

                    <FormGroup className="room-form-group col-full">
                        <Label>
                            <i className="ri-settings-3-line" /> Tiện nghi
                        </Label>
                        <div className="room-facilities-grid">
                            {FACILITIES.map(f => (
                                <label
                                    key={f.id}
                                    className={`room-facility-item${form.facilities.includes(f.id) ? ' room-facility-item--selected' : ''}`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={form.facilities.includes(f.id)}
                                        onChange={() => toggleFacility(f.id)}
                                    />
                                    <i className={f.icon} />
                                    <span>{f.name}</span>
                                </label>
                            ))}
                        </div>
                    </FormGroup>

                    <FormGroup className="room-form-group col-full">
                        <Label>
                            <i className="ri-file-text-line" /> Mô tả
                        </Label>
                        <Input
                            type="textarea"
                            rows={3}
                            placeholder="Mô tả chi tiết về phòng họp..."
                            value={form.description}
                            onChange={e => handleChange('description', e.target.value)}
                        />
                    </FormGroup>
                </div>
            </ModalBody>

            <ModalFooter className="room-form-modal__footer">
                <Button color="secondary" outline onClick={toggle} disabled={saving}>
                    Hủy
                </Button>
                <Button
                    className="room-form-modal__btn-save"
                    onClick={handleSubmit}
                    disabled={saving}
                >
                    {saving ? (
                        <><span className="spinner-border spinner-border-sm me-2" /> Đang lưu...</>
                    ) : (
                        <><i className={`${isEdit ? 'ri-save-line' : 'ri-add-circle-line'} me-2`} />
                            {isEdit ? 'Cập nhật' : 'Thêm phòng'}</>
                    )}
                </Button>
            </ModalFooter>
        </Modal>
    );
};

RoomFormModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    onSave: PropTypes.func.isRequired,
    room: PropTypes.object,
};

export default RoomFormModal;
