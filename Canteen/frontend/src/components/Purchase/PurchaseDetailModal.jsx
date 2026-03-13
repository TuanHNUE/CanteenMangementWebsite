
import React from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Row, Col, Table, Badge } from 'reactstrap';

const PurchaseDetailModal = ({ isOpen, toggle, purchase }) => {
    if (!purchase) return null;

    const getStatusBadge = (status) => {
        switch (status) {
            case 'done':
                return <Badge color="success" className="px-3 py-2 rounded-pill shadow-sm">Hoàn thành</Badge>;
            case 'pending':
                return <Badge color="warning" text="dark" className="px-3 py-2 rounded-pill shadow-sm">Chờ duyệt</Badge>;
            default:
                return <Badge color="secondary" className="px-3 py-2 rounded-pill shadow-sm">Không xác định</Badge>;
        }
    };

    const items = purchase.itemsList || [];

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg" className="modal-dialog-centered purchase-detail-modal">
            <ModalHeader toggle={toggle} className="border-0 pb-0 pt-4 px-4">
                <div className="d-flex align-items-center">
                    <div className="bg-primary bg-soft p-2 rounded-3 me-3">
                        <i className="ri-file-list-3-fill text-primary fs-3"></i>
                    </div>
                    <div>
                        <h5 className="mb-0 fw-bold text-dark">Chi tiết phiếu mua hàng</h5>
                        <small className="text-muted">Mã chứng từ: <span className="text-primary fw-medium">{purchase.code}</span></small>
                    </div>
                </div>
            </ModalHeader>
            <ModalBody className="p-4">
                <div className="p-3 border border-dashed rounded-4 mb-4 bg-light bg-opacity-50">
                    <Row className="gy-4">
                        <Col md={3}>
                            <label className="text-muted font-size-12 text-uppercase fw-bold mb-1 d-block" style={{ letterSpacing: '0.05em' }}>Trạng thái</label>
                            <div>{getStatusBadge(purchase.status)}</div>
                        </Col>
                        <Col md={3}>
                            <label className="text-muted font-size-12 text-uppercase fw-bold mb-1 d-block" style={{ letterSpacing: '0.05em' }}>Ngày mua</label>
                            <div className="fw-bold text-dark fs-6"><i className="ri-calendar-event-line me-1 text-primary"></i>{purchase.date}</div>
                        </Col>
                        <Col md={3}>
                            <label className="text-muted font-size-12 text-uppercase fw-bold mb-1 d-block" style={{ letterSpacing: '0.05em' }}>Kho nhập</label>
                            <div className="fw-bold text-dark fs-6"><i className="ri-hotel-line me-1 text-primary"></i>{purchase.warehouse || "Kho Nguyên Liệu"}</div>
                        </Col>
                        <Col md={3}>
                            <label className="text-muted font-size-12 text-uppercase fw-bold mb-1 d-block" style={{ letterSpacing: '0.05em' }}>SĐT Liên hệ</label>
                            <div className="fw-bold text-dark fs-6"><i className="ri-phone-line me-1 text-primary"></i>{purchase.phone || "0901234567"}</div>
                        </Col>

                        <Col md={6}>
                            <label className="text-muted font-size-12 text-uppercase fw-bold mb-1 d-block" style={{ letterSpacing: '0.05em' }}>Nhà cung cấp</label>
                            <div className="fw-bold text-dark fs-6">{purchase.supplier}</div>
                        </Col>
                        <Col md={6}>
                            <label className="text-muted font-size-12 text-uppercase fw-bold mb-1 d-block" style={{ letterSpacing: '0.05em' }}>Ghi chú</label>
                            <div className="text-muted font-italic font-size-13">
                                {purchase.note || "---"}
                            </div>
                        </Col>
                    </Row>
                </div>

                <div className="d-flex align-items-center mb-3">
                    <h6 className="fw-bold mb-0 flex-grow-1">
                        <span className="bg-primary p-1 rounded-circle me-2 d-inline-block" style={{ width: '8px', height: '8px' }}></span>
                        Danh sách mặt hàng
                    </h6>
                    <Badge color="info" className="bg-soft text-info rounded-pill px-3">
                        {items.length} mặt hàng
                    </Badge>
                </div>

                <div className="table-responsive border rounded-4 overflow-hidden shadow-sm">
                    <Table hover className="align-middle mb-0">
                        <thead className="bg-light bg-opacity-50">
                            <tr className="font-size-12 text-muted text-uppercase">
                                <th className="ps-4" style={{ width: '60px' }}>STT</th>
                                <th>Nguyên liệu</th>
                                <th className="text-center">Số lượng</th>
                                <th className="text-center">ĐVT</th>
                                <th className="text-end">Đơn giá</th>
                                <th className="text-end pe-4">Thành tiền</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, index) => (
                                <tr key={item.id}>
                                    <td className="ps-4 text-muted">{index + 1}</td>
                                    <td>
                                        <div className="fw-bold text-dark">{item.name}</div>
                                        <div className="font-size-11 text-muted fw-medium">{item.code}</div>
                                    </td>
                                    <td className="text-center fw-bold text-dark">{item.quantity}</td>
                                    <td className="text-center text-muted font-size-13">{item.unit}</td>
                                    <td className="text-end text-dark">{item.price} ₫</td>
                                    <td className="text-end pe-4 fw-bold text-success">{item.total} ₫</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-primary bg-soft bg-opacity-10 border-top-2">
                            <tr>
                                <td colSpan="5" className="text-end py-3 ps-4">
                                    <span className="text-muted text-uppercase font-size-12 fw-bold" style={{ letterSpacing: '0.1em' }}>TỔNG CỘNG THANH TOÁN:</span>
                                </td>
                                <td className="text-end pe-4 py-3">
                                    <span className="fw-extrabold text-primary fs-4">{purchase.total} ₫</span>
                                </td>
                            </tr>
                        </tfoot>
                    </Table>
                </div>
            </ModalBody>
            <ModalFooter className="border-0 pt-0 pb-4 px-4">
                <Button color="danger" className="px-5 rounded-pill fw-bold" onClick={toggle}>
                    Đóng
                </Button>
            </ModalFooter>
        </Modal>
    );
};

export default PurchaseDetailModal;
