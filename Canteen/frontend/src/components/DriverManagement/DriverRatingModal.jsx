import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useToast } from "../Common/ToastNotification";
import driverService from "../../services/driverService";
import axiosClient from "../../services/axiosClient";

const DriverRatingModal = ({ driver, onClose, onSuccess }) => {
    const { user } = useSelector((state) => state.Login);
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [latestBooking, setLatestBooking] = useState(null);
    const [allBookings, setAllBookings] = useState([]);
    const [fetchingBooking, setFetchingBooking] = useState(false);
    const [bookingStatus, setBookingStatus] = useState("checking");

    if (!driver) return null;

    const [form, setForm] = useState({
        customerName: user?.fullName || user?.full_name || user?.username || "Khách hàng",
        tripDate: new Date().toISOString().split('T')[0],
        score: 5,
        attitudeScore: 5,
        vehicleQualityScore: 5,
        waitTimeScore: 5,
        comfortScore: 5,
        comment: "",
    });

    useEffect(() => {
        const fetchBookings = async () => {
            setFetchingBooking(true);
            try {
                const isAdmin = ['ADMIN', 'SUPERVISOR'].includes(user?.role || user?.role_code);
                const endpoint = isAdmin ? '/car-bookings' : '/car-bookings/my';
                const response = await axiosClient.get(endpoint, {
                    params: {
                        status: 'COMPLETED',
                        driverId: driver.id, 
                        limit: 200
                    }
                });

                if (response.success) {
                    const bookings = response.data || [];
                    setAllBookings(bookings);

                    
                    const today = new Date().toISOString().split('T')[0];

                    
                    const unratedToday = bookings.find(b => b.startTime.split('T')[0] === today && !b.driverRating);

                    if (unratedToday) {
                        setForm(prev => ({ ...prev, tripDate: today }));
                        setBookingStatus("available");
                        setLatestBooking(unratedToday);
                    } else {
                       
                        const latestUnrated = bookings.find(b => !b.driverRating);
                        if (latestUnrated) {
                            const unratedDate = latestUnrated.startTime.split('T')[0];
                            setForm(prev => ({ ...prev, tripDate: unratedDate }));
                            setBookingStatus("available");
                            setLatestBooking(latestUnrated);
                        } else {
                            
                            const anyToday = bookings.find(b => b.startTime.split('T')[0] === today);
                            if (anyToday) {
                                setBookingStatus("rated");
                            } else {
                                setBookingStatus("not_found");
                            }
                            setLatestBooking(null);
                        }
                    }
                }
            } catch (error) {
                console.error("Error fetching bookings:", error);
                setBookingStatus("not_found");
            } finally {
                setFetchingBooking(false);
            }
        };

        if (driver?.id) {
            fetchBookings();
        }
    }, [driver?.id, user?.role, user?.role_code]);

    const handleDateChange = (date) => {
        const today = new Date().toISOString().split('T')[0];
        setForm({ ...form, tripDate: date });

        const dayBookings = allBookings.filter(b => b.startTime.split('T')[0] === date);

        if (dayBookings.length > 0) {
            const unrated = dayBookings.find(b => !b.driverRating);
            if (unrated) {
                setBookingStatus("available");
                setLatestBooking(unrated);
            } else {
                setBookingStatus("rated");
                setLatestBooking(null);
            }
        } else {
            setBookingStatus("not_found");
            setLatestBooking(null);
        }
    };

    const [hover, setHover] = useState({});

    const getInitial = (name) => {
        if (!name) return "";
        const parts = name.split(" ");
        return parts[parts.length - 1].charAt(0).toUpperCase();
    };

    const renderStars = (key) => {
        return (
            <div className={`rating-stars-interactive ${bookingStatus !== 'available' ? 'disabled-stars' : ''}`}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <i
                        key={star}
                        className={`${(hover[key] || form[key]) >= star ? 'ri-star-fill filled' : 'ri-star-line empty'}`}
                        onMouseEnter={() => bookingStatus === 'available' && setHover({ ...hover, [key]: star })}
                        onMouseLeave={() => setHover({ ...hover, [key]: 0 })}
                        onClick={() => bookingStatus === 'available' && setForm({ ...form, [key]: star })}
                    ></i>
                ))}
            </div>
        );
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content rating-modal-premium" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="header-title-wrapper">
                        <i className="ri-star-smile-line"></i>
                        <h2>Đánh giá lái xe</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    <div className="review-hero">
                        <span className="welcome-tag">Chào mừng bạn!</span>
                        <h3>Đánh giá chuyến đi của bạn</h3>
                    </div>


                    <div className="driver-profile-summary">
                        <div className="driver-avatar-small">
                            {getInitial(driver.name)}
                        </div>
                        <div className="driver-meta-small">
                            <h3 className="driver-name">{driver.name || "Trần Minh Tuấn"}</h3>
                            <p className="driver-phone">
                                <i className="ri-phone-line"></i> {driver.phone || "0912345678"}
                            </p>
                        </div>
                    </div>

                    <div className="rating-form-grid">
                        <div className="form-row">
                            <div className="form-group flex-2">
                                <label className="form-label">Tên khách hàng <span className="text-danger">*</span></label>
                                <input
                                    type="text"
                                    className="form-control-premium"
                                    placeholder="Họ tên khách hàng"
                                    value={form.customerName}
                                    readOnly
                                />
                            </div>

                            <div className="form-group flex-1">
                                <label className="form-label">Ngày chuyến đi <span className="text-danger">*</span></label>
                                <div className="input-with-icon">
                                    <i className="ri-calendar-line"></i>
                                    <input
                                        type="date"
                                        className="form-control-premium has-icon"
                                        value={form.tripDate}
                                        onChange={(e) => handleDateChange(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="overall-rating-section mt-4">
                            {fetchingBooking ? (
                                <p className="text-muted small mb-3 text-center">
                                    <span className="spinner-border spinner-border-sm me-1"></span> Đang kiểm tra dữ liệu...
                                </p>
                            ) : (
                                <div className="mb-3 text-center">
                                    {bookingStatus === 'available' && latestBooking && (
                                        <p className="text-success small mb-0">
                                            <i className="ri-checkbox-circle-line me-1"></i>
                                            Tìm thấy chuyến đi ngày {form.tripDate}. Bạn có thể đánh giá.
                                        </p>
                                    )}
                                    {bookingStatus === 'rated' && (
                                        <p className="text-warning small mb-0">
                                            <i className="ri-information-line me-1"></i>
                                            Chuyến đi ngày {form.tripDate} đã được đánh giá trước đó.
                                        </p>
                                    )}
                                    {bookingStatus === 'not_found' && (
                                        <p className="text-danger small mb-0">
                                            <i className="ri-error-warning-line me-1"></i>
                                            Không có chuyến đi hoàn thành vào ngày {form.tripDate}.
                                        </p>
                                    )}
                                    {bookingStatus === 'future' && (
                                        <p className="text-danger small mb-0">
                                            <i className="ri-time-line me-1"></i>
                                            Không thể đánh giá cho chuyến đi trong tương lai.
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="rating-row-item">
                                <label className="mb-0">Thái độ phục vụ <span className="text-danger">*</span></label>
                                {renderStars('attitudeScore')}
                            </div>
                            <div className="rating-row-item">
                                <label className="mb-0">Chất lượng xe <span className="text-danger">*</span></label>
                                {renderStars('vehicleQualityScore')}
                            </div>
                            <div className="rating-row-item">
                                <label className="mb-0">Thời gian chờ <span className="text-danger">*</span></label>
                                {renderStars('waitTimeScore')}
                            </div>
                            <div className="rating-row-item">
                                <label className="mb-0">Độ thoải mái <span className="text-danger">*</span></label>
                                {renderStars('comfortScore')}
                            </div>
                        </div>

                        <div className="form-group mt-4">
                            <label className="form-label">Góp ý, nhận xét</label>
                            <textarea
                                className="form-control-premium textarea"
                                placeholder={bookingStatus === 'available' ? "Chia sẻ trải nghiệm của bạn..." : "Không thể nhận xét cho chuyến đi này"}
                                rows="3"
                                value={form.comment}
                                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                                disabled={bookingStatus !== 'available'}
                            />
                        </div>
                    </div>
                </div>

                <div className="modal-footer footer-spaced">
                    <button className="btn-action-solid close" onClick={onClose}>Đóng</button>
                    <button
                        className="btn-action-solid primary"
                        disabled={loading || fetchingBooking || bookingStatus !== 'available' || !latestBooking}
                        onClick={async () => {
                            if (!latestBooking || bookingStatus !== 'available') {
                                toast.error("Vui lòng chọn một chuyến đi hợp lệ để đánh giá.");
                                return;
                            }

                            setLoading(true);
                            try {
                                const response = await driverService.createRating({
                                    bookingId: latestBooking.id,
                                    score: form.score,
                                    attitudeScore: form.attitudeScore,
                                    vehicleQualityScore: form.vehicleQualityScore,
                                    waitTimeScore: form.waitTimeScore,
                                    comfortScore: form.comfortScore,
                                    comment: form.comment
                                });

                                if (response.success) {
                                    toast.success("Gửi đánh giá thành công! Cảm ơn bạn.");
                                    if (onSuccess) onSuccess();
                                    else onClose();
                                }
                            } catch (error) {
                                toast.error(error.response?.data?.message || "Lỗi khi gửi đánh giá. Vui lòng thử lại.");
                            } finally {
                                setLoading(false);
                            }
                        }}
                    >
                        {loading ? (
                            <><span className="spinner-border spinner-border-sm me-2"></span> Đang gửi...</>
                        ) : "Gửi đánh giá"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DriverRatingModal;

