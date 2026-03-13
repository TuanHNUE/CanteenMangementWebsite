import React from 'react';

const ExcelPreviewTable = ({ data = [] }) => {
    if (!data || data.length === 0) return null;

    return (
        <>
            <div className="d-flex align-items-center justify-content-between mb-2">
                <h6 className="m-0 fw-bold">Danh sách bản ghi ({data.length})</h6>
                <div>
                    <span className="me-3">
                        <i className="ri-checkbox-circle-fill text-success me-1"></i>
                        Hợp lệ: <span className="fw-bold text-success">{data.filter(x => x.isValid).length}</span>
                    </span>
                    <span>
                        <i className="ri-close-circle-fill text-danger me-1"></i>
                        Lỗi: <span className="fw-bold text-danger">{data.filter(x => !x.isValid).length}</span>
                    </span>
                </div>
            </div>
            <div className="table-responsive" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <table className="table table-bordered table-striped table-sm" style={{ minWidth: '1200px' }}>
                    <thead className="table-light sticky-top">
                        <tr>
                            <th>Trạng thái</th>
                            <th>Email</th>
                            <th>Mã nhân viên</th>
                            <th>Tên nhân viên</th>
                            <th>Giới tính</th>
                            <th>Chức danh</th>
                            <th>Chức vụ</th>
                            <th>Bộ phận</th>
                            <th>Điện thoại</th>
                            <th>Địa chỉ</th>
                            <th>Lỗi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row) => (
                            <tr key={row.id}>
                                <td className="text-center">
                                    <i className={row.isValid ? "ri-checkbox-circle-fill text-success fs-5" : "ri-close-circle-fill text-danger fs-5"}></i>
                                </td>
                                <td>{row.email}</td>
                                <td>{row.code}</td>
                                <td>{row.name}</td>
                                <td>{row.gender}</td>
                                <td>{row.title}</td>
                                <td>{row.position}</td>
                                <td>{row.department}</td>
                                <td>{row.phone}</td>
                                <td>{row.address}</td>
                                <td className="text-danger fw-bold">{row.error}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
};

export default ExcelPreviewTable;
