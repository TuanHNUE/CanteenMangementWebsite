import React, { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Table, Alert, Badge, Progress } from 'reactstrap';
// import * as XLSX from 'xlsx';
import PropTypes from 'prop-types';

const ImportExcelModal = ({ isOpen, toggle, onImport, loading }) => {
    const [file, setFile] = useState(null);
    const [previewData, setPreviewData] = useState([]);
    const [errors, setErrors] = useState([]);
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        // if (e.target.files && e.target.files[0]) {
        //     handleFile(e.target.files[0]);
        // }
        // Temporary fix: Alert user that import is disabled
        alert("Tính năng import Excel đang được bảo trì (Lỗi thư viện XLSX).");
    };

    const handleFile = (selectedFile) => {
        setFile(selectedFile);
        setErrors([]);

        // Temporary bypass due to missing xlsx library
        // const reader = new FileReader();
        // reader.onload = (e) => {
        //     try {
        //         const data = new Uint8Array(e.target.result);
        //         const workbook = XLSX.read(data, { type: 'array' });
        //         const sheetName = workbook.SheetNames[0];
        //         const worksheet = workbook.Sheets[sheetName];
        //         const jsonData = XLSX.utils.sheet_to_json(worksheet);

        //         setPreviewData(jsonData);
        //     } catch (error) {
        //         setErrors(['Lỗi đọc file Excel. Vui lòng kiểm tra lại định dạng.']);
        //         setPreviewData([]);
        //     }
        // };
        // reader.readAsArrayBuffer(selectedFile);

        // Mock data for testing if needed or just empty
        setPreviewData([]);
        setErrors(['Tính năng đang bảo trì: Thư viện XLSX chưa được cài đặt đúng cách.']);
    };

    const handleImport = async () => {
        if (previewData.length === 0) return;

        try {
            const result = await onImport(previewData);
            if (result.success) {
                setFile(null);
                setPreviewData([]);
                toggle();
            } else {
                if (Array.isArray(result.errors) && typeof result.errors[0] === 'object') {
                    setErrors(result.errors.map(err => `Dòng ${err.row}: ${err.errors.join(', ')}`));
                } else {
                    setErrors(result.errors || ['Có lỗi xảy ra khi import']);
                }
            }
        } catch (error) {
            setErrors([error.message || 'Có lỗi xảy ra khi import']);
        }
    };

    const handleClose = () => {
        setFile(null);
        setPreviewData([]);
        setErrors([]);
        toggle();
    };

    return (
        <Modal isOpen={isOpen} toggle={handleClose} size="xl">
            <ModalHeader toggle={handleClose}>
                <i className="ri-file-excel-line me-2 text-success"></i>
                Import tài khoản từ Excel
            </ModalHeader>
            <ModalBody>
                {!file ? (
                    <div
                        className={`upload-zone p-5 text-center border rounded ${dragActive ? 'bg-light border-primary' : ''}`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        style={{ borderStyle: 'dashed', cursor: 'pointer' }}
                    >
                        <input
                            type="file"
                            id="file-upload"
                            className="d-none"
                            accept=".xlsx, .xls"
                            onChange={handleChange}
                        />
                        <label htmlFor="file-upload" className="w-100 h-100 mb-0" style={{ cursor: 'pointer' }}>
                            <i className="ri-upload-cloud-2-line text-muted display-4 mb-3"></i>
                            <h5>Kéo thả file Excel vào đây hoặc click để chọn</h5>
                            <p className="text-muted small mb-0">Hỗ trợ định dạng .xlsx, .xls</p>
                            <div className="mt-3">
                                <Button color="primary" outline size="sm" onClick={() => document.getElementById('file-upload').click()}>
                                    Chọn file
                                </Button>
                            </div>
                        </label>
                        <div className="mt-4 text-start">
                            <p className="fw-bold small mb-2">Cấu trúc file mẫu:</p>
                            <Table size="sm" bordered className="mb-0 small bg-white">
                                <thead>
                                    <tr>
                                        <th>username</th>
                                        <th>employee_code</th>
                                        <th>full_name</th>
                                        <th>email</th>
                                        <th>Password</th>
                                        <th>department_code</th>
                                        <th>role_name</th>
                                        <th>is_active</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>nguyenvana</td>
                                        <td>EMP001</td>
                                        <td>Nguyễn Văn A</td>
                                        <td>a@test.com</td>
                                        <td>123456</td>
                                        <td>IT</td>
                                        <td>Nhân viên</td>
                                        <td>TRUE</td>
                                    </tr>
                                </tbody>
                            </Table>
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h6 className="mb-1"><i className="ri-file-excel-2-fill text-success me-2"></i>{file.name}</h6>
                                <span className="text-muted small">{(file.size / 1024).toFixed(2)} KB • {previewData.length} dòng dữ liệu</span>
                            </div>
                            <Button color="warning" outline size="sm" onClick={() => { setFile(null); setPreviewData([]); setErrors([]); }}>
                                Chọn file khác
                            </Button>
                        </div>

                        {loading && (
                            <div className="mb-3">
                                <p className="text-center small text-muted mb-1">Đang xử lý import...</p>
                                <Progress animated value={100} color="primary" style={{ height: '6px' }} />
                            </div>
                        )}

                        {errors.length > 0 && (
                            <Alert color="danger" className="mb-3">
                                <h6 className="alert-heading"><i className="ri-error-warning-line me-2"></i>Có lỗi xảy ra:</h6>
                                <ul className="mb-0 ps-3 small" style={{ maxHeight: '150px', overflowY: 'auto' }}>
                                    {errors.map((err, idx) => (
                                        <li key={idx}>{err}</li>
                                    ))}
                                </ul>
                            </Alert>
                        )}

                        <div className="table-wrapper border rounded" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            <Table striped hover size="sm" className="mb-0 normal-table">
                                <thead className="sticky-top bg-light">
                                    <tr>
                                        <th>#</th>
                                        <th>Username</th>
                                        <th>Mã NV</th>
                                        <th>Họ tên</th>
                                        <th>Email</th>
                                        <th>Mã PB</th>
                                        <th>Vai trò</th>
                                        <th>Active</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {previewData.slice(0, 50).map((row, index) => (
                                        <tr key={index}>
                                            <td>{index + 1}</td>
                                            <td>{row.username}</td>
                                            <td>{row.employee_code}</td>
                                            <td>{row.full_name}</td>
                                            <td>{row.email}</td>
                                            <td>{row.department_code}</td>
                                            <td>{row.role_name}</td>
                                            <td>
                                                {row.is_active !== false && row.is_active !== 'false' ?
                                                    <Badge color="success" pill className="p-1"><i className="ri-check-line"></i></Badge> :
                                                    <Badge color="secondary" pill className="p-1"><i className="ri-close-line"></i></Badge>
                                                }
                                            </td>
                                        </tr>
                                    ))}
                                    {previewData.length > 50 && (
                                        <tr>
                                            <td colSpan="8" className="text-center text-muted fst-italic py-2">
                                                ... và {previewData.length - 50} dòng khác
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        </div>
                    </div>
                )}
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" onClick={handleClose} disabled={loading}>Hủy</Button>
                {file && previewData.length > 0 && (
                    <Button color="primary" onClick={handleImport} disabled={loading}>
                        {loading ? 'Đang Import...' : 'Xác nhận Import'}
                    </Button>
                )}
            </ModalFooter>
        </Modal>
    );
};

ImportExcelModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    onImport: PropTypes.func.isRequired,
    loading: PropTypes.bool
};

export default ImportExcelModal;
