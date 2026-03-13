import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Row, Col, Button, Form, FormGroup, Label, Input, Spinner, Alert } from 'reactstrap';
import { useToast } from '../Common/ToastNotification';
import dispatchService from '../../services/dispatchService';
import './EmployeeBookingForm.scss';

const getLocalYYYYMMDD = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const EmployeeBookingForm = ({ onBookingCreated, initialData }) => {
    const { toast } = useToast();
    const [step, setStep] = useState(1);
    const [availableVehicles, setAvailableVehicles] = useState([]);
    const [availableDrivers, setAvailableDrivers] = useState([]);
    const [isLoadingResources, setIsLoadingResources] = useState(false);

    const [formData, setFormData] = useState({
        purpose: '', leader: '', departureDate: '', departureTime: '', returnDate: '', returnTime: '',
        fromLocation: 'Văn phòng chính - 123 Lê Lợi, Q1, TP.HCM', toLocation: '', stops: '',
        numPassengers: 1, notes: '', priority: 'NORMAL',
        selectedVehicleId: '', selectedDriverId: ''
    });

    useEffect(() => {
        if (initialData) {
            const toDateStr = (iso) => {
                if (!iso) return '';
                const d = new Date(iso);
                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            };
            const toTimeStr = (iso) => {
                if (!iso) return '';
                const d = new Date(iso);
                return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
            };

            setFormData({
                purpose: initialData.title || '', leader: initialData.leaderName || initialData.creator?.fullName || '',
                departureDate: toDateStr(initialData.startTime), departureTime: toTimeStr(initialData.startTime),
                returnDate: toDateStr(initialData.endTime), returnTime: toTimeStr(initialData.endTime),
                fromLocation: initialData.startLocation || '', toLocation: initialData.endLocation || '',
                stops: initialData.stops ? initialData.stops.map(s => s.address).join(', ') : '',
                numPassengers: initialData.passengerCount || 1, 
                notes: initialData.note || '', 
                priority: initialData.priority || 'NORMAL',
                selectedVehicleId: initialData.vehicleId || '', selectedDriverId: initialData.driverId || ''
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    };

    const handleNextStep = async () => {
        if (!formData.purpose || !formData.departureDate || !formData.departureTime || !formData.toLocation) {
            toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
            return;
        }

        const startTime = new Date(`${formData.departureDate}T${formData.departureTime}`);
        const endTime = new Date(`${formData.returnDate || formData.departureDate}T${formData.returnTime || '23:59'}`);
        const now = new Date();

        if (!initialData && startTime < now) {
            toast.error('Thời gian đi phải lớn hơn hoặc bằng thời điểm hiện tại!');
            return;
        }
        if (endTime <= startTime) {
            toast.error('Thời gian về phải diễn ra sau thời gian đi!');
            return;
        }

        try {
            setIsLoadingResources(true);
            const [allVehicles, allDrivers, busyData] = await Promise.all([
                dispatchService.getAllVehicles(),
                dispatchService.getAllDrivers(),
                dispatchService.getAvailableResources(startTime.toISOString(), endTime.toISOString(), initialData?.id)
            ]);

            const freeVehicles = allVehicles.filter(v => 
                !busyData.busyVehicleIds.includes(v.id) && v.status !== 'MAINTENANCE' && v.status !== 'UNAVAILABLE' && v.seatCapacity >= parseInt(formData.numPassengers)
            );

            const freeDrivers = allDrivers.filter(d => 
                !busyData.busyDriverIds.includes(d.id) && d.status !== 'OFF_DUTY'
            );

            setAvailableVehicles(freeVehicles);
            setAvailableDrivers(freeDrivers);
            setStep(2); 
        } catch (error) {
            console.error("Lỗi khi tìm xe/tài xế:", error);
            toast.error('Không thể tải danh sách xe rảnh lúc này.');
        } finally {
            setIsLoadingResources(false);
        }
    };

    const handleSubmit = async () => {
        const hasVehicle = !!formData.selectedVehicleId;
        const hasDriver = !!formData.selectedDriverId;

        if (hasVehicle !== hasDriver) {
            toast.warning('Vui lòng chọn đầy đủ cả xe và tài xế, hoặc để trống cả hai để chờ điều phối sau.');
            return; 
        }

        const startTime = new Date(`${formData.departureDate}T${formData.departureTime}`);
        const endTime = new Date(`${formData.returnDate || formData.departureDate}T${formData.returnTime || '23:59'}`);
        
        const payload = {
            title: formData.purpose, leaderName: formData.leader, passengerCount: parseInt(formData.numPassengers),
            startLocation: formData.fromLocation, endLocation: formData.toLocation,
            startTime: startTime.toISOString(), endTime: endTime.toISOString(),
            note: formData.notes, 
            priority: formData.priority,
            stops: formData.stops ? formData.stops.split(',').map(s => ({ address: s.trim() })).filter(s => s.address !== "") : [],
            vehicleId: formData.selectedVehicleId || null, 
            driverId: formData.selectedDriverId || null
        };

        try {
            if (initialData) {
                await dispatchService.updateBooking({ ...payload, id: initialData.id });
                toast.success('Cập nhật yêu cầu thành công!');
            } else {
                await dispatchService.createBooking(payload);
                toast.success('Gửi yêu cầu đặt xe thành công!');
            }
            if (onBookingCreated) onBookingCreated();
        } catch (error) {
            console.error("Submit Error:", error);
            toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi gửi yêu cầu');
        }
    };

    const todayStr = getLocalYYYYMMDD();

    return (
        <div className="employee-booking-form-wrapper">
            <div className="wizard-progress-bar">
                <div className={`step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
                    <div className="step-icon"><i className={step > 1 ? "ri-check-line" : "ri-file-edit-line"}></i></div>
                    <div className="step-label">Thông tin chuyến đi</div>
                </div>
                <div className={`step-connector ${step === 2 ? 'active' : ''}`}></div>
                <div className={`step ${step === 2 ? 'active' : ''}`}>
                    <div className="step-icon"><i className="ri-steering-2-line"></i></div>
                    <div className="step-label">Phân bổ xe</div>
                </div>
            </div>

            <div className="form-content-area">
                {step === 1 && (
                    <Form className="fade-in-section">
                        <div className="section-box">
                            <h6 className="section-title"><i className="ri-information-line me-2"></i>Thông tin chung</h6>
                            <Row>
                                <Col md={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Mục đích <span className="text-danger">*</span></Label>
                                        <Input type="text" name="purpose" value={formData.purpose} onChange={handleChange} placeholder="Vd: Công tác nhà máy..." required />
                                    </FormGroup>
                                </Col>
                                <Col md={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Trưởng đoàn <span className="text-danger">*</span></Label>
                                        <Input type="text" name="leader" value={formData.leader} onChange={handleChange} placeholder="Tên người phụ trách..." required />
                                    </FormGroup>
                                </Col>
                                <Col md={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Số người <span className="text-danger">*</span></Label>
                                        <Input type="number" name="numPassengers" value={formData.numPassengers} onChange={handleChange} min="1" required />
                                    </FormGroup>
                                </Col>
                                <Col md={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Mức độ ưu tiên <span className="text-danger">*</span></Label>
                                        <Input type="select" name="priority" value={formData.priority} onChange={handleChange} className={`priority-select ${formData.priority.toLowerCase()}`}>
                                            <option value="NORMAL">Bình thường</option>
                                            <option value="HIGH">Cao</option>
                                            <option value="URGENT">Khẩn cấp</option>
                                        </Input>
                                    </FormGroup>
                                </Col>
                            </Row>
                        </div>

                        <div className="section-box">
                            <h6 className="section-title"><i className="ri-time-line me-2"></i>Thời gian & Lịch trình</h6>
                            <Row>
                                <Col md={3} sm={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Ngày đi <span className="text-danger">*</span></Label>
                                        <Input type="date" name="departureDate" value={formData.departureDate} onChange={handleChange} min={todayStr} required />
                                    </FormGroup>
                                </Col>
                                <Col md={3} sm={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Giờ đi <span className="text-danger">*</span></Label>
                                        <Input type="time" name="departureTime" value={formData.departureTime} onChange={handleChange} required />
                                    </FormGroup>
                                </Col>
                                <Col md={3} sm={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Ngày về</Label>
                                        <Input type="date" name="returnDate" value={formData.returnDate} onChange={handleChange} min={formData.departureDate || todayStr} />
                                    </FormGroup>
                                </Col>
                                <Col md={3} sm={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Giờ về</Label>
                                        <Input type="time" name="returnTime" value={formData.returnTime} onChange={handleChange} />
                                    </FormGroup>
                                </Col>
                                <Col md={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Điểm đi <span className="text-danger">*</span></Label>
                                        <Input type="text" name="fromLocation" value={formData.fromLocation} onChange={handleChange} required />
                                    </FormGroup>
                                </Col>
                                <Col md={6} className="mb-3">
                                    <FormGroup>
                                        <Label>Điểm đến <span className="text-danger">*</span></Label>
                                        <Input type="text" name="toLocation" value={formData.toLocation} onChange={handleChange} placeholder="Nhập địa chỉ nơi đến" required />
                                    </FormGroup>
                                </Col>
                                <Col md={12} className="mb-3">
                                    <FormGroup>
                                        <Label>Điểm dừng dọc đường</Label>
                                        <Input type="text" name="stops" value={formData.stops} onChange={handleChange} placeholder="Ví dụ: Kho A, Nhà máy B... (Cách nhau bằng dấu phẩy)" />
                                    </FormGroup>
                                </Col>
                            </Row>
                        </div>

                        <div className="section-box mb-0 border-0 shadow-none bg-light">
                            <Row>
                                <Col md={12}>
                                    <FormGroup className="mb-0">
                                        <Label>Ghi chú thêm</Label>
                                        <Input type="textarea" name="notes" value={formData.notes} onChange={handleChange} rows="2" placeholder="Ghi chú cho tài xế hoặc người điều phối..." />
                                    </FormGroup>
                                </Col>
                            </Row>
                        </div>

                        <div className="form-actions-footer mt-4">
                            <Button color="light" type="button" onClick={() => onBookingCreated && onBookingCreated()} className="btn-cancel">Hủy bỏ</Button>
                            <Button color="primary" type="button" onClick={handleNextStep} disabled={isLoadingResources} className="btn-next">
                                {isLoadingResources ? <Spinner size="sm" className="me-2"/> : 'Tiếp tục chọn xe '}
                                {!isLoadingResources && <i className="ri-arrow-right-line ms-1"></i>}
                            </Button>
                        </div>
                    </Form>
                )}

                {step === 2 && (
                    <div className="fade-in-section">
                        <Alert color="info" className="modern-alert d-flex align-items-center">
                            <i className="ri-information-fill fs-4 me-3"></i>
                            <div>Hệ thống đã tự động lọc các xe trống có sức chứa từ <strong>{formData.numPassengers} người</strong> trở lên trong khoảng thời gian khởi hành.</div>
                        </Alert>

                        <Row className="mt-4">
                            <Col md={6} className="mb-4">
                                <div className="selection-card">
                                    <h6 className="fw-bold text-dark mb-3"><i className="ri-car-fill text-primary me-2"></i>Chọn xe khả dụng</h6>
                                    {availableVehicles.length === 0 ? (
                                        <div className="empty-state-small"><i className="ri-car-line"></i> Không có xe đủ chỗ trống</div>
                                    ) : (
                                        <Input type="select" name="selectedVehicleId" value={formData.selectedVehicleId} onChange={handleChange} className="form-select-lg custom-select">
                                            <option value="">Chọn xe</option>
                                            {availableVehicles.map(v => (
                                                <option key={v.id} value={v.id}>{v.plateNumber} - {v.name} ({v.seatCapacity} chỗ)</option>
                                            ))}
                                        </Input>
                                    )}
                                </div>
                            </Col>

                            <Col md={6} className="mb-4">
                                <div className="selection-card">
                                    <h6 className="fw-bold text-dark mb-3"><i className="ri-user-star-fill text-success me-2"></i>Chọn tài xế rảnh</h6>
                                    {availableDrivers.length === 0 ? (
                                        <div className="empty-state-small"><i className="ri-steering-line"></i> Không có tài xế rảnh</div>
                                    ) : (
                                        <Input type="select" name="selectedDriverId" value={formData.selectedDriverId} onChange={handleChange} className="form-select-lg custom-select">
                                            <option value="">Chọn tài xế</option>
                                            {availableDrivers.map(d => (
                                                <option key={d.id} value={d.id}>{d.user?.fullName} ({d.licenseClass || 'Bằng lái N/A'})</option>
                                            ))}
                                        </Input>
                                    )}
                                </div>
                            </Col>
                        </Row>

                        <div className="form-actions-footer mt-2 border-top pt-4">
                            <Button color="light" type="button" onClick={() => setStep(1)} className="btn-cancel">
                                <i className="ri-arrow-left-line me-2"></i> Quay lại
                            </Button>
                            
                            <Button color="success" type="button" onClick={handleSubmit} size="lg" className="btn-submit shadow-sm">
                                {formData.selectedVehicleId && formData.selectedDriverId ? (
                                    <><i className="ri-check-double-line me-2"></i> Hoàn tất & Điều phối</>
                                ) : (
                                    <><i className="ri-send-plane-line me-2"></i> Gửi yêu cầu (Chờ duyệt)</>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

EmployeeBookingForm.propTypes = { onBookingCreated: PropTypes.func, initialData: PropTypes.object };

export default EmployeeBookingForm;