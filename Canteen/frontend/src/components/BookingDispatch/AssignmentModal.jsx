import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Input, Badge, Spinner } from 'reactstrap';
import dispatchService from '../../services/dispatchService';
import './AssignmentModal.scss';

const AssignmentModal = ({ isOpen, toggle, booking, vehicles, drivers, onConfirm }) => {
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [vehicleSearch, setVehicleSearch] = useState('');
    const [driverSearch, setDriverSearch] = useState('');
    const [busyVehicleIds, setBusyVehicleIds] = useState([]);
    const [busyDriverIds, setBusyDriverIds] = useState([]);
    const [loadingAvailability, setLoadingAvailability] = useState(false);

    useEffect(() => {
        if (isOpen && booking) {
            setSelectedVehicle(null);
            setSelectedDriver(null);
            setVehicleSearch('');
            setDriverSearch('');
            setBusyVehicleIds([]);
            setBusyDriverIds([]);

            // Gọi API để biết xe/tài xế nào đang bận trong khoảng thời gian này
            if (booking.startTime && booking.endTime) {
                setLoadingAvailability(true);
                dispatchService.getAvailableResources(booking.startTime, booking.endTime, booking.id)
                    .then(({ busyVehicleIds: bvIds, busyDriverIds: bdIds }) => {
                        setBusyVehicleIds(bvIds);
                        setBusyDriverIds(bdIds);
                    })
                    .finally(() => setLoadingAvailability(false));
            }
        }
    }, [isOpen, booking]);

    const handleConfirm = () => {
        if (selectedVehicle && selectedDriver) {
            onConfirm(selectedVehicle.id, selectedDriver.id);
        }
    };

    const handleClose = () => {
        setSelectedVehicle(null);
        setSelectedDriver(null);
        setVehicleSearch('');
        setDriverSearch('');
        toggle();
    };

    const getVehicleIcon = (type = '') => {
        const t = (type || '').toLowerCase();
        if (t.includes('bus') || t.includes('minibus')) return 'ri-bus-line';
        if (t.includes('suv') || t.includes('sedan')) return 'ri-car-line';
        return 'ri-taxi-line';
    };

    const formatDateTime = (isoStr) => {
        if (!isoStr) return 'N/A';
        try {
            return new Date(isoStr).toLocaleString('vi-VN', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch {
            return isoStr;
        }
    };

    if (!booking) return null;

    // Kiểm tra xe có bị vô hiệu hóa không
    const isVehicleDisabled = (vehicle) => {
        if (vehicle.status === 'MAINTENANCE' || vehicle.status === 'UNAVAILABLE') return true;
        return busyVehicleIds.includes(vehicle.id);
    };

    // Kiểm tra tài xế có bị vô hiệu hóa không
    const isDriverDisabled = (driver) => {
        if (driver.status === 'OFF_DUTY') return true;
        return busyDriverIds.includes(driver.id);
    };

    // Lý do disable của xe
    const getVehicleDisableReason = (vehicle) => {
        if (vehicle.status === 'MAINTENANCE') return 'Đang bảo dưỡng';
        if (vehicle.status === 'UNAVAILABLE') return 'Ngừng hoạt động';
        if (busyVehicleIds.includes(vehicle.id)) return 'Đang bận chuyến khác';
        return null;
    };

    // Lý do disable của tài xế
    const getDriverDisableReason = (driver) => {
        if (driver.status === 'OFF_DUTY') return 'Đang nghỉ phép';
        if (busyDriverIds.includes(driver.id)) return 'Đang bận chuyến khác';
        return null;
    };

    // Filter xe theo search (hiển thị TẤT CẢ, không lọc theo status)
    const filteredVehicles = vehicles.filter(v => {
        const hasCapacity = (v.seatCapacity || 0) >= (booking.passengerCount || 0);
        const s = vehicleSearch.toLowerCase();
        const matchSearch = !vehicleSearch ||
            (v.name || '').toLowerCase().includes(s) ||
            (v.plateNumber || '').toLowerCase().includes(s);
        return hasCapacity && matchSearch;
    });

    // Filter tài xế theo search (hiển thị TẤT CẢ, không lọc theo status)
    const filteredDrivers = drivers.filter(d => {
        const dName = (d.user?.fullName || d.name || '').toLowerCase();
        const dPhone = d.user?.phoneNumber || d.phone || '';
        const s = driverSearch.toLowerCase();
        const matchSearch = !driverSearch ||
            dName.includes(s) ||
            dPhone.includes(driverSearch);
        return matchSearch;
    });

    const availableVehiclesCount = filteredVehicles.filter(v => !isVehicleDisabled(v)).length;
    const availableDriversCount = filteredDrivers.filter(d => !isDriverDisabled(d)).length;

    return (
        <Modal isOpen={isOpen} toggle={handleClose} size="lg" className="assignment-modal">
            <ModalHeader toggle={handleClose}>
                <i className="ri-car-line me-2"></i>
                Phân xe và tài xế
            </ModalHeader>
            <ModalBody>
                <div className="booking-info-card mb-4">
                    <h5 className="mb-2">
                        <i className="ri-information-line me-2"></i>
                        Thông tin yêu cầu
                    </h5>
                    <div className="info-item"><label>Tiêu đề:</label> <span>{booking.title}</span></div>
                    <div className="info-item"><label>Người đặt:</label> <span>{booking.creator?.fullName || booking.leaderName || 'N/A'}</span></div>
                    <div className="info-item"><label>Số người:</label> <span>{booking.passengerCount} người</span></div>
                    <div className="info-item"><label>Thời gian đi:</label> <span>{formatDateTime(booking.startTime)}</span></div>
                    <div className="info-item"><label>Thời gian về:</label> <span>{formatDateTime(booking.endTime)}</span></div>
                    <div className="info-item"><label>Tuyến đường:</label> <span>{booking.startLocation} → {booking.endLocation}</span></div>
                </div>

                {loadingAvailability && (
                    <div className="loading-availability mb-3">
                        <Spinner size="sm" className="me-2" />
                        <span className="text-muted">Đang kiểm tra lịch xe và tài xế...</span>
                    </div>
                )}

                <div className="selection-section mb-4">
                    <h5 className="section-title">
                        <i className="ri-car-line me-2"></i>
                        Chọn xe
                        {!loadingAvailability && (
                            <span className="availability-badge ms-2">
                                <span className="badge-available">{availableVehiclesCount} sẵn sàng</span>
                                {filteredVehicles.length - availableVehiclesCount > 0 && (
                                    <span className="badge-busy ms-1">
                                        {filteredVehicles.length - availableVehiclesCount} đang bận
                                    </span>
                                )}
                            </span>
                        )}
                    </h5>

                    <Input
                        type="text"
                        placeholder="Tìm kiếm xe (tên, biển số)..."
                        value={vehicleSearch}
                        onChange={(e) => setVehicleSearch(e.target.value)}
                        className="search-input mb-3"
                    />

                    <div className="selection-grid">
                        {filteredVehicles.length === 0 ? (
                            <div className="empty-message">
                                <i className="ri-car-line"></i>
                                <p>Không có xe nào đủ chỗ (cần ≥ {booking.passengerCount} chỗ)</p>
                            </div>
                        ) : filteredVehicles.map((vehicle) => {
                            const disabled = !loadingAvailability && isVehicleDisabled(vehicle);
                            const disableReason = !loadingAvailability ? getVehicleDisableReason(vehicle) : null;
                            const isSelected = selectedVehicle?.id === vehicle.id;

                            return (
                                <div
                                    key={vehicle.id}
                                    className={`selection-card ${isSelected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
                                    onClick={() => !disabled && setSelectedVehicle(vehicle)}
                                    title={disableReason || ''}
                                >
                                    {disabled && (
                                        <div className="disabled-overlay">
                                            <i className="ri-lock-line me-1"></i>
                                            {disableReason}
                                        </div>
                                    )}
                                    <div className="card-header">
                                        <i className={`${getVehicleIcon(vehicle.type)} card-icon`}></i>
                                        {isSelected && !disabled && (
                                            <i className="ri-checkbox-circle-fill check-icon"></i>
                                        )}
                                    </div>
                                    <h6 className="vehicle-name">{vehicle.name || vehicle.plateNumber}</h6>
                                    <div className="vehicle-plate">{vehicle.plateNumber}</div>
                                    <div className="vehicle-details">
                                        <Badge color="info" className="me-1">
                                            <i className="ri-group-line me-1"></i>
                                            {vehicle.seatCapacity} chỗ
                                        </Badge>
                                        {disableReason ? (
                                            <Badge color="danger">{disableReason}</Badge>
                                        ) : (
                                            <Badge color="success">Sẵn sàng</Badge>
                                        )}
                                    </div>
                                    {vehicle.currentLocation && (
                                        <small className="text-muted mt-1 d-block">
                                            <i className="ri-map-pin-2-line me-1"></i>
                                            {vehicle.currentLocation}
                                        </small>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="selection-section">
                    <h5 className="section-title">
                        <i className="ri-user-star-line me-2"></i>
                        Chọn tài xế
                        {!loadingAvailability && (
                            <span className="availability-badge ms-2">
                                <span className="badge-available">{availableDriversCount} sẵn sàng</span>
                                {filteredDrivers.length - availableDriversCount > 0 && (
                                    <span className="badge-busy ms-1">
                                        {filteredDrivers.length - availableDriversCount} đang bận
                                    </span>
                                )}
                            </span>
                        )}
                    </h5>

                    <Input
                        type="text"
                        placeholder="Tìm kiếm tài xế (tên, số điện thoại)..."
                        value={driverSearch}
                        onChange={(e) => setDriverSearch(e.target.value)}
                        className="search-input mb-3"
                    />

                    <div className="selection-grid">
                        {filteredDrivers.length === 0 ? (
                            <div className="empty-message">
                                <i className="ri-user-star-line"></i>
                                <p>Không có tài xế nào</p>
                            </div>
                        ) : filteredDrivers.map((driver) => {
                            const disabled = !loadingAvailability && isDriverDisabled(driver);
                            const disableReason = !loadingAvailability ? getDriverDisableReason(driver) : null;
                            const isSelected = selectedDriver?.id === driver.id;
                            const driverName = driver.user?.fullName || driver.name || `Tài xế #${driver.id}`;
                            const driverPhone = driver.user?.phoneNumber || driver.phone || '';
                            const rating = parseFloat(driver.rating) || 0;

                            return (
                                <div
                                    key={driver.id}
                                    className={`selection-card ${isSelected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
                                    onClick={() => !disabled && setSelectedDriver(driver)}
                                    title={disableReason || ''}
                                >
                                    {disabled && (
                                        <div className="disabled-overlay">
                                            <i className="ri-lock-line me-1"></i>
                                            {disableReason}
                                        </div>
                                    )}
                                    <div className="card-header">
                                        <i className="ri-user-star-line card-icon"></i>
                                        {isSelected && !disabled && (
                                            <i className="ri-checkbox-circle-fill check-icon"></i>
                                        )}
                                    </div>
                                    <h6 className="driver-name">{driverName}</h6>
                                    {driverPhone && (
                                        <div className="driver-phone">
                                            <i className="ri-phone-line me-1"></i>
                                            {driverPhone}
                                        </div>
                                    )}
                                    <div className="driver-stats">
                                        {rating > 0 && (
                                            <Badge color="warning" className="me-1">
                                                <i className="ri-star-fill me-1"></i>
                                                {rating.toFixed(1)}
                                            </Badge>
                                        )}
                                        <Badge color="primary" className="me-1">
                                            <i className="ri-checkbox-circle-line me-1"></i>
                                            {driver.tripCount || 0} chuyến
                                        </Badge>
                                        {disableReason ? (
                                            <Badge color="danger">{disableReason}</Badge>
                                        ) : (
                                            <Badge color="success">Sẵn sàng</Badge>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" onClick={handleClose}>
                    <i className="ri-close-line me-1"></i>
                    Hủy
                </Button>
                <Button
                    color="primary"
                    onClick={handleConfirm}
                    disabled={!selectedVehicle || !selectedDriver}
                >
                    <i className="ri-check-line me-1"></i>
                    Xác nhận phân công
                </Button>
            </ModalFooter>
        </Modal>
    );
};

AssignmentModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    booking: PropTypes.object,
    vehicles: PropTypes.array.isRequired,
    drivers: PropTypes.array.isRequired,
    onConfirm: PropTypes.func.isRequired
};

export default AssignmentModal;
