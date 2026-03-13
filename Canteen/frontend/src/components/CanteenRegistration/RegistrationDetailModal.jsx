import React from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Badge, Row, Col } from 'reactstrap';

const RegistrationDetailModal = ({ isOpen, toggle, data, dishes = [] }) => {
    if (!data) return null;

    const formatDate = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        const dayOfWeek = date.toLocaleDateString('vi-VN', { weekday: 'long' });
        const dayMonthYear = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
        return { dayOfWeek, dayMonthYear };
    };

    const { dayOfWeek, dayMonthYear } = formatDate(data.booking_date);
    const isToday = new Date(data.booking_date).setHours(0, 0, 0, 0) === new Date().setHours(0, 0, 0, 0);

    const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg" centered contentClassName="border-0 shadow-lg rounded-4 overflow-hidden">
            <div className="px-4 py-3 bg-white border-bottom d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-bold text-dark">Chi tiết đăng ký</h5>
                <button type="button" className="btn-close" onClick={toggle}></button>
            </div>

            <ModalBody className="p-4 bg-white">
                <div className="p-4 rounded-4 border border-dashed mb-4" style={{ backgroundColor: '#f8f9fa', borderStyle: 'dashed', borderColor: '#dee2e6' }}>
                    <Row className="gy-4">
                        <Col md={3}>
                            <div className="small text-muted text-uppercase mb-2 font-size-11 fw-semibold" style={{ letterSpacing: '0.5px' }}>TRẠNG THÁI</div>
                            <div>
                                {data.status === 'CANCELLED' ? (
                                    <Badge color="danger" className="px-3 py-2 rounded-pill fw-bold">Đã hủy</Badge>
                                ) : (
                                    (() => {
                                        const bookingDate = new Date(data.booking_date).setHours(0, 0, 0, 0);
                                        const today = new Date().setHours(0, 0, 0, 0);

                                        if (isToday) {
                                            return <Badge color="warning" className="px-3 py-2 rounded-pill fw-bold">Hôm nay</Badge>;
                                        } else if (bookingDate < today) {
                                            return <Badge color="secondary" className="px-3 py-2 rounded-pill fw-bold">Đã qua</Badge>;
                                        } else {
                                            return <Badge color="success" className="px-3 py-2 rounded-pill fw-bold" style={{ backgroundColor: '#198754' }}>Sắp tới</Badge>;
                                        }
                                    })()

                                )}
                            </div>
                        </Col>

                        <Col md={3}>
                            <div className="small text-muted text-uppercase mb-2 font-size-11 fw-semibold" style={{ letterSpacing: '0.5px' }}>NGÀY ĂN</div>
                            <div className="d-flex align-items-center gap-2">
                                <i className="ri-calendar-event-line text-primary fs-5"></i>
                                <span className="fw-bold text-dark">{dayMonthYear}</span>
                            </div>
                        </Col>

                        <Col md={3}>
                            <div className="small text-muted text-uppercase mb-2 font-size-11 fw-semibold" style={{ letterSpacing: '0.5px' }}>MÃ ĐĂNG KÝ</div>
                            <div className="d-flex align-items-center gap-2">
                                <i className="ri-barcode-box-line text-primary fs-5"></i>
                                <span className="fw-bold text-dark">{data.booking_code || '---'}</span>
                            </div>
                        </Col>

                        <Col md={3}>
                            <div className="small text-muted text-uppercase mb-2 font-size-11 fw-semibold" style={{ letterSpacing: '0.5px' }}>SỐ LƯỢNG</div>
                            <div className="d-flex align-items-center gap-2">
                                <i className="ri-restaurant-line text-primary fs-5"></i>
                                <span className="fw-bold text-dark">{data.quantity || 1} suất</span>
                            </div>
                        </Col>

                        <Col md={6}>
                            <div className="small text-muted text-uppercase mb-2 font-size-11 fw-semibold" style={{ letterSpacing: '0.5px' }}>LOẠI ĐĂNG KÝ</div>
                            <div className="fw-bold text-dark">
                                {data.is_guest_booking ? (
                                    <>
                                        <span>Suất khách</span>
                                        {data.guest_name && <div className="fw-normal text-muted mt-1 small">{data.guest_name}</div>}
                                    </>
                                ) : (
                                    "Suất thường"
                                )}
                            </div>
                        </Col>

                        <Col md={6}>
                            <div className="small text-muted text-uppercase mb-2 font-size-11 fw-semibold" style={{ letterSpacing: '0.5px' }}>GHI CHÚ</div>
                            <div className="text-dark">
                                {data.note ? <span className="fw-medium">{data.note}</span> : <span className="text-muted">---</span>}
                            </div>
                        </Col>
                    </Row>
                </div>

                {data.items && data.items.length > 0 && (
                    <div className="mt-4">
                        <div className="small text-muted text-uppercase mb-3 font-size-11 fw-semibold" style={{ letterSpacing: '0.5px' }}>DANH SÁCH MÓN ĂN</div>
                        <div className="rounded-4 border overflow-hidden">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="bg-light">
                                    <tr>
                                        <th className="ps-4 border-0 py-3" style={{ width: '50%' }}>Tên món</th>
                                        <th className="text-center border-0 py-3">Số lượng</th>
                                        <th className="text-end pe-4 border-0 py-3">Đơn giá</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.items.map((item, idx) => {
                                        const dish = dishes.find(d => d.id === item.dish_id);
                                        const dishName = item.dish_name || (dish ? dish.name : `Món ăn #${item.dish_id}`);
                                        const dishCategory = dish ? dish.category : null;

                                        const displayQuantity = data.is_guest_booking && data.quantity > 1
                                            ? Math.round(item.quantity / data.quantity)
                                            : item.quantity;

                                        return (
                                            <tr key={idx}>
                                                <td className="ps-4 py-3">
                                                    <div className="fw-bold text-dark">{dishName}</div>
                                                    {dishCategory && <div className="small text-muted">{dishCategory}</div>}
                                                </td>
                                                <td className="text-center py-3">
                                                    <span className="badge bg-light text-dark border px-3 py-2 rounded-pill fw-bold">
                                                        x{displayQuantity}
                                                    </span>
                                                </td>
                                                <td className="text-end pe-4 py-3 fw-bold text-danger">
                                                    {formatCurrency(item.unit_price)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    <tr className="table-light">
                                        <td colSpan="2" className="ps-4 py-3 fw-bold text-dark">TỔNG CỘNG</td>
                                        <td className="text-end pe-4 py-3 h5 fw-bold text-danger mb-0">
                                            {formatCurrency(data.amount)}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </ModalBody>

            <ModalFooter className="border-top-0 pt-0 pb-4 px-4">
                <Button color="light" className="px-4 fw-bold border" onClick={toggle}>
                    Đóng
                </Button>
            </ModalFooter>
        </Modal>
    );
};

export default RegistrationDetailModal;
