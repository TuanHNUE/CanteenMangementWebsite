import React from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Table, Badge, Spinner } from 'reactstrap';

const WarehouseStockModal = ({ isOpen, toggle, warehouse, stockItems, loading }) => {

    const getStatusBadge = (item) => {
        const { quantity, minStock } = item;
        const threshold = minStock !== undefined ? minStock : 5;

        if (quantity === 0) {
            return <Badge color="danger" className="px-2 py-1 rounded-pill">Hết hàng</Badge>;
        } else if (quantity <= threshold) {
            return <Badge color="warning" text="dark" className="px-2 py-1 rounded-pill">Sắp hết</Badge>;
        } else {
            return <Badge color="success" className="px-2 py-1 rounded-pill">Đủ hàng</Badge>;
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg" centered className="warehouse-stock-modal">
            <ModalHeader toggle={toggle}>
                {warehouse ? (
                    <span>
                        Tồn kho - <span className="text-primary">{warehouse.warehouse_name}</span>
                        {warehouse.warehouse_code && <small className="text-muted ms-2">({warehouse.warehouse_code})</small>}
                    </span>
                ) : 'Chi tiết tồn kho'}
            </ModalHeader>
            <ModalBody style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                {loading ? (
                    <div className="text-center py-5">
                        <Spinner color="primary" />
                        <p className="mt-2 text-muted">Đang tải dữ liệu tồn kho...</p>
                    </div>
                ) : stockItems && stockItems.length > 0 ? (
                    <div className="table-responsive">
                        <Table hover className="align-middle mb-0 stock-table">
                            <thead className="bg-light">
                                <tr>
                                    <th>Tên nguyên liệu</th>
                                    <th className="text-center">Số lượng</th>
                                    <th className="text-center">Đơn vị</th>
                                    <th className="text-center">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stockItems.map((item, index) => (
                                    <tr key={item.id || index}>
                                        <td data-label="Tên nguyên liệu" className="fw-semibold">
                                            {item.ingredientName}
                                        </td>
                                        <td data-label="Số lượng" className="text-center">
                                            <span className="fw-bold">{item.quantity}</span>
                                        </td>
                                        <td data-label="Đơn vị" className="text-center">
                                            {item.unit}
                                        </td>
                                        <td data-label="Trạng thái" className="text-center">
                                            {getStatusBadge(item)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                ) : (
                    <div className="text-center py-5">
                        <div className="avatar-md mx-auto mb-3 bg-light rounded-circle d-flex align-items-center justify-content-center">
                            <i className="ri-inbox-2-line display-4 text-muted" style={{ fontSize: '2rem' }}></i>
                        </div>
                        <h5 className="text-muted">Kho này chưa có nguyên liệu nào</h5>
                    </div>
                )}
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" onClick={toggle}>Đóng</Button>
            </ModalFooter>
        </Modal>
    );
};

export default WarehouseStockModal;
