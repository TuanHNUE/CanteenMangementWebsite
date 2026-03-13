import React from 'react';
import { Table, Badge } from 'reactstrap';

const MemberTable = ({
    members,
    loading,
    selectedIds = [],
    onSelectionChange,
    onRowClick,
    isAllSelected,
    onSelectAll
}) => {

    if (loading) return (
        <div className="p-5 text-center">
            <div className="spinner-border text-primary" role="status"></div>
            <div className="mt-2 text-muted">Đang tải danh sách...</div>
        </div>
    );

    if (!members || members.length === 0) return (
        <div className="p-5 text-center border rounded bg-light mt-3">
            <i className="ri-user-search-line fs-1 text-muted"></i>
            <div className="mt-2 text-muted">Không tìm thấy nhân viên nào trong mục này</div>
        </div>
    );

    const handleSelectRow = (id) => {
        if (selectedIds.includes(id)) {
            onSelectionChange(selectedIds.filter(sid => sid !== id));
        } else {
            onSelectionChange([...selectedIds, id]);
        }
    };

    return (
        <div className="member-table-container table-responsive mt-3">
            <Table hover className="align-middle table-nowrap mb-0 shadow-sm border">
                <thead className="table-light text-uppercase small">
                    <tr>
                        <th style={{ width: '40px' }}>
                            <input
                                type="checkbox"
                                className="form-check-input"
                                checked={isAllSelected || false}
                                onChange={onSelectAll}
                                style={{ cursor: 'pointer' }}
                            />
                        </th>
                        <th>Ảnh</th>
                        <th>Trạng thái</th>
                        <th>Email</th>
                        <th>Mã NV</th>
                        <th>Tên nhân viên</th>
                        <th>Giới tính</th>
                        <th>Chức danh</th>
                        <th>Chức vụ</th>
                        <th>Bộ phận</th>
                        <th>Điện thoại</th>
                        <th>Địa chỉ</th>
                    </tr>
                </thead>
                <tbody>
                    {members.map((member, index) => (
                        <tr
                            key={member.id || index}
                            className={selectedIds.includes(member.id) ? "table-active" : ""}
                            onClick={() => onRowClick && onRowClick(member)}
                            style={{ cursor: 'pointer' }}
                        >
                            <td onClick={(e) => e.stopPropagation()}>
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={selectedIds.includes(member.id)}
                                    onChange={() => handleSelectRow(member.id)}
                                    style={{ cursor: 'pointer' }}
                                />
                            </td>
                            <td>
                                <div className="avatar-xs" style={{ width: '32px', height: '32px' }}>
                                    <img
                                        src={member.avatar || "/user.png"}
                                        alt=""
                                        className="rounded-circle border"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        onError={(e) => e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                                    />
                                </div>
                            </td>
                            <td>
                                <Badge color={member.status === 'active' ? 'success' : 'danger'}>
                                    {member.status === 'active' ? 'Đang hoạt động' : 'Đã khóa'}
                                </Badge>
                            </td>
                            <td>{member.email}</td>
                            <td>{member.employeeCode || member.code}</td>
                            <td><span className="fw-bold">{member.name}</span></td>
                            <td>
                                {member.gender === 'MALE' || member.gender === 'Male' ? 'Nam' :
                                    member.gender === 'FEMALE' || member.gender === 'Female' ? 'Nữ' : 'Khác'}
                            </td>
                            <td>{member.title}</td>
                            <td>{member.position}</td>
                            <td>{member.department}</td>
                            <td>{member.phone}</td>
                            <td className="text-truncate" style={{ maxWidth: '150px' }}>{member.address}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    );
};

export default MemberTable;