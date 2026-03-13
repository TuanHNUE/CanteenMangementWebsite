import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, FormGroup, Label, Input } from 'reactstrap';
import PropTypes from 'prop-types';
import { vehicleDocumentService } from '../../services/vehicleService';
import ConfirmModal from '../Common/ConfirmModal';
import { getExpiryLevel, getExpiryBadgeProps, formatDaysRemaining, daysUntil } from '../../utils/documentExpiry';
import { useToast } from '../Common/ToastNotification';

const DOC_TYPES = ['Đăng kiểm', 'Bảo hiểm', 'Đăng ký xe', 'Khác'];

const emptyForm = { docType: '', title: '', url: '', expiryDate: '', issueDate: '' };

const DocumentsTab = ({ vehicleId, vehicleName }) => {
    const { toast } = useToast();
    const addToast = (message, type = 'success') => {
        if (toast[type]) {
            toast[type](message);
        } else {
            toast.info(message);
        }
    };
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingDoc, setEditingDoc] = useState(null); // NOTE: BE has no update doc endpoint — we only support add & delete
    const [formData, setFormData] = useState(emptyForm);

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false, title: '', message: '', onConfirm: () => { }
    });

    useEffect(() => { loadDocuments(); }, [vehicleId]);

    const loadDocuments = async () => {
        setLoading(true);
        try {
            const result = await vehicleDocumentService.getVehicleDocuments(vehicleId);
            if (result.success) {
                setDocuments(result.data);
            } else {
                addToast(result.error || 'Không thể tải danh sách giấy tờ', 'error');
            }
        } catch {
            addToast('Lỗi tải dữ liệu giấy tờ', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleAddClick = () => {
        setEditingDoc(null);
        setFormData(emptyForm);
        setShowFormModal(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!formData.docType) {
            addToast('Vui lòng chọn loại giấy tờ', 'error');
            return;
        }
        if (!formData.title?.trim()) {
            addToast('Vui lòng nhập tên giấy tờ', 'error');
            return;
        }

        try {
            const result = await vehicleDocumentService.addVehicleDocument(vehicleId, formData);
            if (result.success) {
                addToast('Thêm giấy tờ thành công', 'success');
                setShowFormModal(false);
                loadDocuments();
            } else {
                // Show a specific error for duplicate document title
                if (result.code === 'DOC_TITLE_DUPLICATE') {
                    addToast(result.error || 'Tên giấy tờ đã tồn tại. Vui lòng xóa giấy tờ cũ trước.', 'error');
                } else {
                    addToast(result.error || 'Có lỗi xảy ra', 'error');
                }
            }
        } catch {
            addToast('Lỗi khi lưu giấy tờ', 'error');
        }
    };

    const handleDeleteClick = (doc) => {
        setConfirmModal({
            isOpen: true,
            title: 'Xác nhận xóa giấy tờ',
            message: `Bạn có chắc chắn muốn xóa giấy tờ "${doc.title || doc.docType}"?`,
            onConfirm: async () => {
                try {
                    const result = await vehicleDocumentService.deleteVehicleDocument(vehicleId, doc.id);
                    if (result.success) {
                        addToast('Xóa giấy tờ thành công', 'success');
                        loadDocuments();
                    } else {
                        addToast(result.error || 'Không thể xóa giấy tờ', 'error');
                    }
                } catch {
                    addToast('Lỗi khi xóa giấy tờ', 'error');
                }
            }
        });
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        try { return new Date(dateStr).toLocaleDateString('vi-VN'); } catch { return dateStr; }
    };

    const getDocumentIcon = (type) => {
        const iconMap = {
            'Đăng kiểm': 'ri-shield-check-line',
            'Bảo hiểm': 'ri-shield-line',
            'Đăng ký xe': 'ri-file-text-line',
            'Khác': 'ri-file-line',
        };
        return iconMap[type] || 'ri-file-line';
    };

    if (loading) {
        return (
            <div className="vm-documents-loading">
                <i className="ri-loader-4-line ri-spin"></i>
                <span>Đang tải giấy tờ...</span>
            </div>
        );
    }

    return (
        <div className="vm-documents-tab">
            <div className="vm-documents-header">
                <button className="vm-btn vm-btn-primary vm-btn-sm" onClick={handleAddClick}>
                    <i className="ri-add-line"></i>
                    Thêm giấy tờ
                </button>
            </div>

            {documents.length === 0 ? (
                <div className="vm-documents-empty">
                    <i className="ri-file-list-line"></i>
                    <p>Chưa có giấy tờ nào</p>
                    <button className="vm-btn vm-btn-secondary vm-btn-sm" onClick={handleAddClick}>
                        Thêm giấy tờ đầu tiên
                    </button>
                </div>
            ) : (
                <div className="vm-documents-list">
                    {documents.map(doc => {
                        // BE field: expiryDate
                        const expiryLevel = getExpiryLevel(doc.expiryDate);
                        const badgeProps = getExpiryBadgeProps(expiryLevel);
                        const days = daysUntil(doc.expiryDate);

                        return (
                            <div key={doc.id} className="vm-document-item">
                                <div className="vm-document-icon">
                                    <i className={getDocumentIcon(doc.docType)}></i>
                                </div>
                                <div className="vm-document-info">
                                    <h4>{doc.title || doc.docType}</h4>
                                    <div className="vm-document-meta">
                                        <span className="vm-document-type">{doc.docType}</span>
                                        {doc.expiryDate && (
                                            <span className={`vm-document-expiry ${expiryLevel}`}>
                                                <i className="ri-calendar-line"></i>
                                                {formatDate(doc.expiryDate)}
                                            </span>
                                        )}
                                        <span className={`vm-badge ${badgeProps.colorClass}`}>
                                            <i className={badgeProps.icon}></i>
                                            {badgeProps.text}
                                            {days !== null && expiryLevel !== 'missing' && expiryLevel !== 'ok' && (
                                                <span className="vm-badge-days"> ({formatDaysRemaining(days)})</span>
                                            )}
                                        </span>
                                    </div>
                                    {doc.url && (
                                        <a href={doc.url} target="_blank" rel="noopener noreferrer" className="vm-document-link">
                                            <i className="ri-external-link-line"></i>
                                            Xem tài liệu
                                        </a>
                                    )}
                                    {doc.note && <p className="vm-document-note">{doc.note}</p>}
                                </div>
                                <div className="vm-document-actions">
                                    <button
                                        className="vm-btn-icon vm-btn-icon-danger"
                                        onClick={() => handleDeleteClick(doc)}
                                        title="Xóa"
                                    >
                                        <i className="ri-delete-bin-line"></i>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Document Form Modal */}
            <Modal isOpen={showFormModal} toggle={() => setShowFormModal(false)}>
                <ModalHeader toggle={() => setShowFormModal(false)}>Thêm giấy tờ</ModalHeader>
                <form onSubmit={handleFormSubmit}>
                    <ModalBody>
                        <FormGroup>
                            <Label for="d_docType">Loại giấy tờ <span className="text-danger">*</span></Label>
                            <Input type="select" id="d_docType" value={formData.docType}
                                onChange={e => setFormData({ ...formData, docType: e.target.value })} required>
                                <option value="">-- Chọn loại giấy tờ --</option>
                                {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </Input>
                        </FormGroup>

                        <FormGroup>
                            <Label for="d_title">Tên giấy tờ <span className="text-danger">*</span></Label>
                            <Input type="text" id="d_title" value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                        </FormGroup>

                        <FormGroup>
                            <Label for="d_issueDate">Ngày cấp</Label>
                            <Input type="date" id="d_issueDate" value={formData.issueDate}
                                onChange={e => setFormData({ ...formData, issueDate: e.target.value })} />
                        </FormGroup>

                        <FormGroup>
                            <Label for="d_expiryDate">Ngày hết hạn</Label>
                            <Input type="date" id="d_expiryDate" value={formData.expiryDate}
                                onChange={e => setFormData({ ...formData, expiryDate: e.target.value })} />
                        </FormGroup>

                        <FormGroup>
                            <Label for="d_url">Link tài liệu</Label>
                            <Input type="url" id="d_url" value={formData.url}
                                onChange={e => setFormData({ ...formData, url: e.target.value })}
                                placeholder="https://drive.google.com/..." />
                            <small className="text-muted">Link đến Google Drive, Dropbox, hoặc URL khác</small>
                        </FormGroup>
                    </ModalBody>
                    <ModalFooter>
                        <Button color="secondary" onClick={() => setShowFormModal(false)}>Hủy</Button>
                        <Button color="primary" type="submit">Thêm</Button>
                    </ModalFooter>
                </form>
            </Modal>

            {/* Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                toggle={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                title={confirmModal.title}
                message={confirmModal.message}
                onConfirm={confirmModal.onConfirm}
                variant="danger"
            />
        </div>
    );
};

DocumentsTab.propTypes = {
    vehicleId: PropTypes.number.isRequired,
    vehicleName: PropTypes.string.isRequired,
};

export default DocumentsTab;
