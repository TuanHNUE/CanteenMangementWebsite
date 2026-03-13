import "./Review.scss";

export default function LowRatingList({ data, onView }) {
    return (
        <div className="table-responsive-wrapper py-2">
            <div className="table-header-info">
                <h5 className="table-title">Danh sách phản hồi</h5>
            </div>

            <div className="custom-table-container">
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th className="ps-4">Nhân viên</th>
                            <th className="text-center">Số sao</th>
                            <th>Đối tượng</th>
                            <th>Ghi chú</th>
                            <th>Ngày đánh giá</th>
                            <th className="text-center pe-4">Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {data.map(r => (
                            <tr key={r.id}>
                                <td className="ps-4 staff-cell">
                                    <div className="fw-semibold text-dark">{r.staff || "N/A"}</div>
                                    <div className="text-muted font-size-12">Mã NV: {r.employeeCode || `NV${r.id.toString().padStart(4, '0')}`}</div>
                                </td>
                                <td className="text-center">
                                    <span className={`star-badge star-${r.star}`}>
                                        {r.star} <i className="ri-star-fill"></i>
                                    </span>
                                </td>
                                <td className="target-cell">
                                    <span className={`badge ${r.dish === "Dịch vụ Canteen" ? "bg-soft-info text-info" : "bg-soft-warning text-warning"} font-size-12 px-2 py-1`}>
                                        <i className={r.dish === "Dịch vụ Canteen" ? "ri-service-line me-1" : "ri-restaurant-line me-1"}></i>
                                        {r.dish}
                                    </span>
                                </td>
                                <td className="note-cell">{r.note}</td>
                                <td className="date-cell text-muted font-size-13">{r.date || "N/A"}</td>
                                <td className="text-center pe-4">
                                    <div className="d-flex gap-2 justify-content-center">
                                        <button
                                            className="action-btn action-btn--view"
                                            onClick={() => onView && onView(r)}
                                            title="Xem chi tiết"
                                        >
                                            <i className="ri-eye-line"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
