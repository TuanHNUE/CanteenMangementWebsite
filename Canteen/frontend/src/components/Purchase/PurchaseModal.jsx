
import React, { useState, useEffect, useMemo } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Form, FormGroup, Label, Input, Row, Col, Table, Spinner, Badge } from 'reactstrap';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import ingredientService from '../../services/ingredientService';
import uomService from '../../services/uomService';
import storageService from '../../services/storageService';

const IngredientPickerModal = ({ isOpen, toggle, availableIngredients, uomList, onSelect, selectedIds }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [tempSelected, setTempSelected] = useState([]);

    useEffect(() => {
        if (isOpen) {
            setTempSelected(selectedIds || []);
            setSearchTerm('');
        }
    }, [isOpen, selectedIds]);

    const filteredIngredients = useMemo(() => {
        return availableIngredients.filter(ing =>
            ing.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (ing.code && ing.code.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [availableIngredients, searchTerm]);

    const toggleIngredient = (id) => {
        if (tempSelected.includes(id)) {
            setTempSelected(tempSelected.filter(item => item !== id));
        } else {
            setTempSelected([...tempSelected, id]);
        }
    };

    const handleConfirm = () => {
        const selectedItems = availableIngredients.filter(ing => tempSelected.includes(ing.id));
        onSelect(selectedItems);
        toggle();
    };

    const getUomCode = (uomId) => {
        const uom = uomList.find(u => u.id === uomId);
        return uom ? uom.code : 'kg';
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} centered size="lg" className="ingredient-picker-modal">
            <ModalHeader toggle={toggle} className="bg-light">
                <div className="d-flex align-items-center">
                    <i className="ri-search-eye-line me-2 text-primary fs-4"></i>
                    <span className="fw-bold">Chọn nguyên liệu từ danh mục</span>
                </div>
            </ModalHeader>
            <ModalBody className="p-0">
                <div className="p-3 border-bottom bg-white sticky-top">
                    <div className="search-box">
                        <Input
                            type="text"
                            placeholder="Tìm kiếm theo tên hoặc mã nguyên liệu..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="rounded-pill border-primary"
                        />
                    </div>
                </div>
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    <Table hover className="align-middle mb-0">
                        <thead className="bg-light sticky-top" style={{ top: 0, zIndex: 1 }}>
                            <tr>
                                <th style={{ width: '40px' }} className="text-center">#</th>
                                <th>Nguyên liệu</th>
                                <th>Mã</th>
                                <th className="text-center">ĐVT</th>
                                <th className="text-end">Giá chuẩn</th>
                                <th style={{ width: '60px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredIngredients.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">Không tìm thấy nguyên liệu nào</td>
                                </tr>
                            ) : (
                                filteredIngredients.map((ing, idx) => (
                                    <tr
                                        key={ing.id}
                                        onClick={() => toggleIngredient(ing.id)}
                                        style={{ cursor: 'pointer' }}
                                        className={tempSelected.includes(ing.id) ? 'table-primary bg-opacity-10' : ''}
                                    >
                                        <td className="text-center text-muted small">{idx + 1}</td>
                                        <td>
                                            <div className="fw-medium">{ing.name}</div>
                                        </td>
                                        <td><Badge color="light" className="text-dark border">{ing.code || `ING${ing.id}`}</Badge></td>
                                        <td className="text-center small">{getUomCode(ing.uomId)}</td>
                                        <td className="text-end">{(ing.price || 0).toLocaleString('vi-VN')} ₫</td>
                                        <td className="text-center">
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    checked={tempSelected.includes(ing.id)}
                                                    onChange={() => { }} 
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </Table>
                </div>
            </ModalBody>
            <ModalFooter className="bg-light">
                <div className="me-auto text-muted small">
                    Đang chọn: <span className="fw-bold text-primary">{tempSelected.length}</span> nguyên liệu
                </div>
                <Button color="primary" onClick={handleConfirm} className="rounded-pill px-4 fw-bold shadow-sm">
                    Xác nhận chọn ({tempSelected.length})
                </Button>
            </ModalFooter>
        </Modal>
    );
};

const PurchaseModal = ({ isOpen, toggle, purchase, onSubmit }) => {
    const isEdit = !!purchase;
    const [availableIngredients, setAvailableIngredients] = useState([]);
    const [uomList, setUomList] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [loadingData, setLoadingData] = useState(false);
    const [isPickerOpen, setIsPickerOpen] = useState(false);

    useEffect(() => {
        if (isOpen) {
            loadInitialData();
        }
    }, [isOpen]);

    const loadInitialData = async () => {
        try {
            setLoadingData(true);
            const [ingredientsData, uomsData, warehouseData] = await Promise.all([
                ingredientService.getAll(),
                uomService.list(),
                storageService.list({ status: 'active', limit: 100 })
            ]);
            setAvailableIngredients(ingredientsData || []);
            setUomList(uomsData || []);
            setWarehouses(warehouseData.data || []);
        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setLoadingData(false);
        }
    };

    const getUomCode = (uomId) => {
        const uom = uomList.find(u => u.id === uomId);
        return uom ? uom.code : 'kg';
    };

    const validationSchema = Yup.object({
        code: Yup.string().required('Mã phiếu là bắt buộc'),
        supplier: Yup.string().required('Nhà cung cấp là bắt buộc'),
        warehouseId: Yup.string().required('Kho nhập là bắt buộc'),
        date: Yup.string().required('Ngày mua là bắt buộc'),
        phone: Yup.string().required('Số điện thoại là bắt buộc'),
    });

    const formik = useFormik({
        initialValues: {
            code: purchase?.code || '',
            supplier: purchase?.supplier || '',
            warehouseId: purchase?.warehouseId || '',
            date: purchase?.date || new Date().toLocaleDateString('vi-VN'),
            status: purchase?.status || 'pending',
            phone: purchase?.phone || '',
            note: purchase?.note || '',
            itemsList: purchase?.itemsList || []
        },
        enableReinitialize: true,
        validationSchema,
        onSubmit: (values) => {
            const totalAmount = values.itemsList.reduce((acc, item) => {
                const price = typeof item.price === 'string' ? parseFloat(item.price.replace(/\./g, '')) : parseFloat(item.price);
                return acc + (parseFloat(item.quantity) * (price || 0));
            }, 0);

            onSubmit({
                ...values,
                items: values.itemsList.length,
                total: totalAmount.toLocaleString('vi-VN')
            });
        },
    });

    const handlePickIngredients = (selectedItems) => {
        const currentItems = [...formik.values.itemsList];

        const newItemsList = selectedItems.map(ing => {
            const existing = currentItems.find(item => item.ingredientId === ing.id);
            if (existing) return existing;

            return {
                id: Date.now() + Math.random(),
                ingredientId: ing.id,
                name: ing.name,
                code: ing.code || `ING${ing.id}`,
                unit: getUomCode(ing.uomId),
                quantity: 1,
                price: ing.price || 0,
                total: (ing.price || 0).toLocaleString('vi-VN')
            };
        });

        formik.setFieldValue('itemsList', newItemsList);
    };

    const handleItemChange = (index, field, value) => {
        const newList = [...formik.values.itemsList];
        newList[index][field] = value;

        if (field === 'quantity' || field === 'price') {
            const q = parseFloat(newList[index].quantity) || 0;
            let pStr = String(newList[index].price || '0');
            const p = parseFloat(pStr.replace(/\./g, '')) || 0;
            newList[index].total = (q * p).toLocaleString('vi-VN');
        }

        formik.setFieldValue('itemsList', newList);
    };

    const removeItem = (index) => {
        const newList = formik.values.itemsList.filter((_, i) => i !== index);
        formik.setFieldValue('itemsList', newList);
    };

    const totalBill = formik.values.itemsList.reduce((acc, item) => {
        const price = typeof item.price === 'string' ? parseFloat(item.price.replace(/\./g, '')) : parseFloat(item.price);
        return acc + (parseFloat(item.quantity) * (price || 0));
    }, 0);

    return (
        <React.Fragment>
            <Modal isOpen={isOpen} toggle={toggle} size="xl" centered className="purchase-modal">
                <ModalHeader toggle={toggle} className="bg-light border-0">
                    <div className="d-flex align-items-center">
                        <div className="bg-soft-primary p-2 rounded-3 me-3">
                            <i className="ri-shopping-cart-2-line fs-4 text-primary"></i>
                        </div>
                        <div>
                            <h5 className="modal-title mb-0 fw-bold">{isEdit ? 'Cập nhật phiếu mua hàng' : 'Tạo mới phiếu mua hàng'}</h5>
                            <small className="text-muted">Lựa chọn nguyên liệu và điền đầy đủ thông tin thanh toán</small>
                        </div>
                    </div>
                </ModalHeader>
                <Form onSubmit={formik.handleSubmit}>
                    <ModalBody className="p-4" style={{ maxHeight: '75vh', overflowY: 'auto' }}>
                        <div className="p-3 border rounded-3 mb-4 bg-light bg-opacity-25" style={{ borderStyle: 'dashed !important' }}>
                            <Row className="g-3">
                                <Col md={3}>
                                    <FormGroup className="mb-0">
                                        <Label className="small fw-bold text-muted">Mã phiếu <span className="text-danger">*</span></Label>
                                        <Input
                                            name="code"
                                            size="sm"
                                            value={formik.values.code}
                                            onChange={formik.handleChange}
                                            invalid={formik.touched.code && !!formik.errors.code}
                                        />
                                    </FormGroup>
                                </Col>
                                <Col md={3}>
                                    <FormGroup className="mb-0">
                                        <Label className="small fw-bold text-muted">Kho nhập <span className="text-danger">*</span></Label>
                                        <Input
                                            name="warehouseId"
                                            type="select"
                                            size="sm"
                                            value={formik.values.warehouseId}
                                            onChange={formik.handleChange}
                                            invalid={formik.touched.warehouseId && !!formik.errors.warehouseId}
                                        >
                                            <option value="">Chọn kho...</option>
                                            {warehouses.map(wh => (
                                                <option key={wh.id} value={wh.id}>{wh.name}</option>
                                            ))}
                                        </Input>
                                    </FormGroup>
                                </Col>
                                <Col md={3}>
                                    <FormGroup className="mb-0">
                                        <Label className="small fw-bold text-muted">Ngày mua <span className="text-danger">*</span></Label>
                                        <Input
                                            name="date"
                                            size="sm"
                                            value={formik.values.date}
                                            onChange={formik.handleChange}
                                        />
                                    </FormGroup>
                                </Col>
                                <Col md={3}>
                                    <FormGroup className="mb-0">
                                        <Label className="small fw-bold text-muted">Trạng thái</Label>
                                        <Input
                                            name="status"
                                            type="select"
                                            size="sm"
                                            value={formik.values.status}
                                            onChange={formik.handleChange}
                                        >
                                            <option value="pending">Chờ duyệt</option>
                                            <option value="done">Hoàn thành</option>
                                        </Input>
                                    </FormGroup>
                                </Col>
                                <Col md={6}>
                                    <FormGroup className="mb-0">
                                        <Label className="small fw-bold text-muted">Nhà cung cấp <span className="text-danger">*</span></Label>
                                        <Input
                                            name="supplier"
                                            size="sm"
                                            placeholder="Tên nhà cung cấp"
                                            value={formik.values.supplier}
                                            onChange={formik.handleChange}
                                        />
                                    </FormGroup>
                                </Col>
                                <Col md={3}>
                                    <FormGroup className="mb-0">
                                        <Label className="small fw-bold text-muted">Số điện thoại <span className="text-danger">*</span></Label>
                                        <Input
                                            name="phone"
                                            size="sm"
                                            placeholder="Số điện thoại"
                                            value={formik.values.phone}
                                            onChange={formik.handleChange}
                                        />
                                    </FormGroup>
                                </Col>
                            </Row>
                        </div>

                        <div className="mb-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="fw-bold mb-0 text-primary">
                                    <i className="ri-list-check me-1"></i> Danh sách mặt hàng
                                </h6>
                                <Button
                                    color="success"
                                    size="sm"
                                    className="rounded-pill px-3 shadow-sm border-0"
                                    onClick={() => setIsPickerOpen(true)}
                                    disabled={loadingData}
                                >
                                    {loadingData ? <Spinner size="sm" /> : <i className="ri-add-circle-line me-1"></i>}
                                    Chọn nguyên liệu từ hệ thống
                                </Button>
                            </div>

                            <div className="table-responsive border rounded-3 overflow-hidden shadow-sm">
                                <Table hover className="mb-0 align-middle">
                                    <thead className="bg-light font-size-11 text-uppercase text-muted border-bottom">
                                        <tr>
                                            <th className="ps-3" style={{ width: '40px' }}>STT</th>
                                            <th style={{ minWidth: '200px' }}>Nguyên liệu</th>
                                            <th style={{ width: '120px' }}>Mã n.liệu</th>
                                            <th style={{ width: '100px' }}>Số lượng</th>
                                            <th style={{ width: '80px' }}>ĐVT</th>
                                            <th style={{ width: '150px' }} className="text-end">Đơn giá (đ)</th>
                                            <th style={{ width: '150px' }} className="text-end">Thành tiền</th>
                                            <th style={{ width: '50px' }}></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {formik.values.itemsList.length === 0 ? (
                                            <tr>
                                                <td colSpan="8" className="text-center py-5 text-muted bg-light bg-opacity-10">
                                                    <div className="py-3">
                                                        <i className="ri-shopping-basket-2-line fs-1 d-block text-primary opacity-25 mb-3"></i>
                                                        <span className="fw-bold text-dark d-block mb-1">Giỏ hàng đang trống</span>
                                                        <small>Hãy nhấn nút "Chọn nguyên liệu từ hệ thống" để thêm các mặt hàng vào phiếu nhập này.</small>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            formik.values.itemsList.map((item, index) => (
                                                <tr key={item.ingredientId || index}>
                                                    <td className="ps-3 text-muted small">{index + 1}</td>
                                                    <td>
                                                        <div className="fw-medium">{item.name}</div>
                                                        <small className="text-muted">ID: {item.ingredientId}</small>
                                                    </td>
                                                    <td>
                                                        <Badge color="light" className="text-dark border font-size-11">{item.code}</Badge>
                                                    </td>
                                                    <td>
                                                        <Input
                                                            type="number"
                                                            size="sm"
                                                            className="text-center border-0 bg-light bg-opacity-50 fw-bold"
                                                            value={item.quantity}
                                                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                                        />
                                                    </td>
                                                    <td className="text-center text-muted small">{item.unit}</td>
                                                    <td>
                                                        <Input
                                                            type="number"
                                                            size="sm"
                                                            className="text-end border-0 bg-light bg-opacity-50 fw-bold"
                                                            value={item.price}
                                                            onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                                                        />
                                                    </td>
                                                    <td className="text-end fw-bold text-dark">
                                                        {((parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0)).toLocaleString('vi-VN')} ₫
                                                    </td>
                                                    <td className="text-center">
                                                        <Button color="link" className="text-danger p-0 shadow-none" onClick={() => removeItem(index)}>
                                                            <i className="ri-delete-bin-5-line fs-5"></i>
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                    {formik.values.itemsList.length > 0 && (
                                        <tfoot className="bg-soft-primary">
                                            <tr>
                                                <td colSpan="6" className="text-end fw-bold text-primary py-3">TỔNG CỘNG PHIẾU NHẬP:</td>
                                                <td className="text-end fw-bold text-primary py-3 fs-5">
                                                    {totalBill.toLocaleString('vi-VN')} ₫
                                                </td>
                                                <td></td>
                                            </tr>
                                        </tfoot>
                                    )}
                                </Table>
                            </div>
                        </div>

                        <FormGroup className="mb-0">
                            <Label className="small fw-bold text-muted">Ghi chú</Label>
                            <Input
                                type="textarea"
                                rows="2"
                                placeholder="..."
                                name="note"
                                value={formik.values.note}
                                onChange={formik.handleChange}
                                className="border-0 bg-light"
                            />
                        </FormGroup>
                    </ModalBody>
                    <ModalFooter className="bg-light border-top-0">
                        <Button color="danger" className="rounded-pill px-4 text-white" onClick={toggle}>Đóng</Button>
                        <Button color="primary" type="submit" className="rounded-pill px-5 fw-bold shadow-sm">
                            <i className="ri-checkbox-circle-line me-1"></i>
                            {isEdit ? 'Lưu thay đổi' : 'Xác nhận tạo phiếu'}
                        </Button>
                    </ModalFooter>
                </Form>
            </Modal>

            <IngredientPickerModal
                isOpen={isPickerOpen}
                toggle={() => setIsPickerOpen(!isPickerOpen)}
                availableIngredients={availableIngredients}
                uomList={uomList}
                selectedIds={formik.values.itemsList.map(i => i.ingredientId)}
                onSelect={handlePickIngredients}
            />
        </React.Fragment>
    );
};

export default PurchaseModal;
