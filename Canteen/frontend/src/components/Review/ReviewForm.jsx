import { useState, useEffect } from "react";
import ReviewDishList from "./ReviewDishList";
import StarRating from "./StarRating";
import PaymentAlert from "../CanteenPayment/PaymentAlert";
import { useToast } from "../Common/ToastNotification";
import reviewService from "../../services/reviewService";
import { registrationService } from "../../services/registrationService";
import "./Review.scss";

export default function ReviewForm({ onSubmit, isModal }) {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [dishes, setDishes] = useState([]);
    const [bookingFound, setBookingFound] = useState(false);
    const [fetchingBooking, setFetchingBooking] = useState(false);
    const [alreadyReviewed, setAlreadyReviewed] = useState(false);
    const [isFutureDate, setIsFutureDate] = useState(false);

    const [service, setService] = useState("");
    const [clean, setClean] = useState("");
    const [overall, setOverall] = useState(0);
    const [note, setNote] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        const fetchBookingForDate = async () => {
            if (!selectedDate) return;

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const checkDate = new Date(selectedDate);
            checkDate.setHours(0, 0, 0, 0);

            if (checkDate > today) {
                setIsFutureDate(true);
                setBookingFound(false);
                setAlreadyReviewed(false);
                setDishes([]);
                return;
            }

            setIsFutureDate(false);

            try {
                setFetchingBooking(true);
                const result = await registrationService.getHistory({
                    from: selectedDate,
                    to: selectedDate,
                    status: 'CONFIRMED' // Backend allows CONFIRMED or COMPLETED
                });

                // If no CONFIRMED found, try COMPLETED
                if (!result.data || result.data.length === 0) {
                    const completedResult = await registrationService.getHistory({
                        from: selectedDate,
                        to: selectedDate,
                        status: 'COMPLETED'
                    });
                    if (completedResult.data && completedResult.data.length > 0) {
                        result.data = completedResult.data;
                    }
                }

                if (result.data && result.data.length > 0) {
                    const booking = result.data[0];
                    setDishes(booking.items ? booking.items.map(item => ({
                        id: item.dish_id || item.dishId,
                        name: item.dish_name || item.dishName,
                        star: 0
                    })) : []);
                    setBookingFound(true);

                    // [NEW] Kiểm tra xem đã đánh giá chưa
                    const statusRes = await reviewService.checkStatus(selectedDate);
                    if (statusRes && statusRes.hasReviewed) {
                        setAlreadyReviewed(true);
                    } else {
                        setAlreadyReviewed(false);
                    }
                } else {
                    setDishes([]);
                    setBookingFound(false);
                    setAlreadyReviewed(false);
                }
            } catch (error) {
                console.error("Error fetching booking:", error);
                setBookingFound(false);
                setAlreadyReviewed(false);
            } finally {
                setFetchingBooking(false);
            }
        };

        fetchBookingForDate();
    }, [selectedDate]);

    const rateDish = (id, star) => {
        setDishes(dishes.map(d => d.id === id ? { ...d, star } : d));
    };

    const submit = async () => {
        if (overall === 0) {
            toast.warning("Vui lòng đánh giá trải nghiệm tổng quát của bạn.");
            return;
        }

        try {
            setSubmitting(true);
            const authUser = JSON.parse(localStorage.getItem("authUser") || "{}");
            const orgId = authUser.orgId || 1;

            let terminalComment = note;
            if (service || clean) {
                const serviceText = service === "GOOD" ? "Tốt" : service === "NORMAL" ? "Bình thường" : "Chưa tốt";
                const cleanText = clean === "GOOD" ? "Sạch" : clean === "NORMAL" ? "Bình thường" : "Chưa đạt";
                terminalComment = `${note}\n[Phục vụ: ${serviceText}, Vệ sinh: ${cleanText}]`.trim();
            }

            // Mapping GOOD/NORMAL/BAD sang số sao (5/3/1)
            const ratingMap = { "GOOD": 5, "NORMAL": 3, "BAD": 1 };
            const serviceRatingValue = service ? ratingMap[service] : null;
            const cleanRatingValue = clean ? ratingMap[clean] : null;

            // Chuẩn bị danh sách đánh giá món ăn
            const ratedDishes = dishes.filter(d => d.star > 0).map(d => ({
                dishId: d.id,
                rating: d.star,
                comment: `Đánh giá món ăn: ${d.name}`
            }));

            // Gửi một yêu cầu duy nhất chứa tất cả thông tin
            const payload = {
                rating: overall,
                comment: terminalComment,
                orgId: orgId,
                bookingDate: selectedDate,
                serviceRating: serviceRatingValue,
                cleanRating: cleanRatingValue,
                dishReviews: ratedDishes // Gửi kèm danh sách món ăn
            };

            const response = await reviewService.createReview(payload);

            if (response && response.success) {
                toast.success(response.message || "Cảm ơn bạn đã phản hồi!");

                // Load lại trang sau 1.5s để cập nhật trạng thái
                setTimeout(() => {
                    window.location.reload();
                }, 1500);

                if (onSubmit) onSubmit();

                // Reset form sau khi gửi thành công
                setOverall(0);
                setNote("");
                setService("");
                setClean("");
                setDishes(dishes.map(d => ({ ...d, star: 0 })));
            } else {
                toast.error(response?.message || "Không thể gửi đánh giá.");
            }
        } catch (error) {
            console.error("Submit review error:", error);
            const backendError = error.response?.data?.error;
            const errorMsg = error.response?.data?.message || "Đã xảy ra lỗi khi gửi đánh giá. Vui lòng thử lại.";
            toast.error(backendError ? `${errorMsg} (${backendError})` : errorMsg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={`review-form-card ${isModal ? 'modal-form-style' : ''}`}>
            {!isModal && (
                <div className="form-header-custom mb-4">
                    <h5 className="fw-bold text-primary mb-1">GỬI PHẢN HỒI CỦA BẠN</h5>
                    <p className="text-muted font-size-13">Ý kiến của bạn giúp chúng tôi cải thiện chất lượng mỗi ngày</p>
                </div>
            )}

            <div className="form-body-custom">
                <div className="form-section">
                    <label className="section-label">
                        <i className="ri-calendar-event-line me-2"></i> Ngày nhận suất ăn
                    </label>
                    <div className="input-group-custom">
                        <input
                            type="date"
                            className="form-input"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                    </div>
                </div>

                {isFutureDate && (
                    <div className="alert alert-warning border-0 shadow-sm d-flex align-items-center gap-3 py-3 px-4 mb-4" style={{ borderRadius: '12px', backgroundColor: '#fff3cd' }}>
                        <i className="ri-time-line text-warning font-size-24"></i>
                        <div>
                            <p className="mb-0 fw-semibold text-warning-emphasis">Ngày bạn chọn chưa đến.</p>
                            <p className="mb-0 text-muted font-size-12">Bạn chỉ có thể đánh giá những bữa ăn từ ngày hôm nay hoặc trong quá khứ.</p>
                        </div>
                    </div>
                )}

                {!isFutureDate && !bookingFound && !fetchingBooking && (
                    <div className="alert alert-info border-0 shadow-sm d-flex align-items-center gap-3 py-3 px-4 mb-4" style={{ borderRadius: '12px', backgroundColor: '#e3f2fd' }}>
                        <i className="ri-information-line text-primary font-size-24"></i>
                        <div>
                            <p className="mb-0 fw-semibold text-primary">Không có suất ăn nào được tìm thấy hoặc chưa hoàn thành trong ngày này.</p>
                            <p className="mb-0 text-muted font-size-12">Bạn chỉ có thể đánh giá những bữa ăn đã xác nhận nhận suất (COMPLETED).</p>
                        </div>
                    </div>
                )}

                {fetchingBooking && (
                    <div className="text-center py-4">
                        <i className="ri-loader-4-line ri-spin font-size-24 text-primary"></i>
                        <p className="text-muted mt-2">Đang tìm thông tin bữa ăn...</p>
                    </div>
                )}

                {bookingFound && !fetchingBooking && (
                    <>
                        <div className="form-section highlight-section">
                            <label className="section-label">
                                <i className="ri-restaurant-2-line me-2"></i> Đánh giá chi tiết món ăn
                            </label>
                            <div className="dish-list-wrapper-custom">
                                <ReviewDishList dishes={dishes} onRate={rateDish} />
                            </div>
                        </div>

                        <div className="form-grid">
                            <div className="form-section">
                                <label className="section-label">
                                    <i className="ri-user-smile-line me-2"></i> Thái độ phục vụ
                                </label>
                                <select className="form-select-custom" onChange={e => setService(e.target.value)}>
                                    <option value="">Chọn mức độ...</option>
                                    <option value="GOOD">Hài lòng 😊</option>
                                    <option value="NORMAL">Bình thường 😐</option>
                                    <option value="BAD">Chưa hài lòng ☹️</option>
                                </select>
                            </div>

                            <div className="form-section">
                                <label className="section-label">
                                    <i className="ri-sparkling-fill me-2"></i> Vệ sinh canteen
                                </label>
                                <select className="form-select-custom" onChange={e => setClean(e.target.value)}>
                                    <option value="">Chọn mức độ...</option>
                                    <option value="GOOD">Sạch sẽ ✨</option>
                                    <option value="NORMAL">Bình thường 👍</option>
                                    <option value="BAD">Chưa đạt 👎</option>
                                </select>
                            </div>
                        </div>

                        <PaymentAlert type="rating" rating={overall} />

                        <div className="form-section rating-summary-section">
                            <label className="section-label">
                                <i className="ri-star-smile-line me-2"></i> Trải nghiệm tổng quát
                            </label>
                            <div className="star-rating-box-custom">
                                <StarRating value={overall} onChange={setOverall} />
                                <div className="rating-status-text">
                                    {overall > 0 ? (
                                        <span className={`status-badge rating-${overall}`}>
                                            {overall === 5 ? "Tuyệt vời! 🌟" :
                                                overall === 4 ? "Rất tốt 👍" :
                                                    overall === 3 ? "Bình thường 👌" :
                                                        overall === 2 ? "Kém 👎" : "Rất kém ❌"}
                                        </span>
                                    ) : (
                                        <span className="text-muted font-size-13 italic">Vui lòng chạm để đánh giá</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <label className="section-label">
                                <i className="ri-chat-quote-line me-2"></i> Ý kiến đóng góp thêm
                            </label>
                            <textarea
                                placeholder="Bạn muốn góp ý thêm về chất lượng, thái độ hay không gian?..."
                                className="form-textarea-custom"
                                onChange={e => setNote(e.target.value)}
                            />
                        </div>
                    </>
                )}
            </div>

            <div className="form-footer-custom mt-4">
                {alreadyReviewed ? (
                    <div className="alert alert-success d-flex align-items-center mb-0 p-3 shadow-sm border-0 rounded-4">
                        <div className="bg-success bg-opacity-10 p-2 rounded-circle me-3">
                            <i className="ri-checkbox-circle-fill text-success font-size-22"></i>
                        </div>
                        <div>
                            <h6 className="mb-1 fw-bold text-success">Đã hoàn tất đánh giá</h6>
                            <p className="mb-0 text-success-emphasis font-size-13">Căm ơn bạn đã đóng góp ý kiến để chúng tôi cải thiện dịch vụ!</p>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={submit}
                        className="submit-btn-premium"
                        disabled={submitting || !bookingFound || fetchingBooking}
                    >
                        {submitting ? (
                            <><i className="ri-loader-4-line ri-spin me-2"></i> Đang gửi...</>
                        ) : (
                            <><i className="ri-send-plane-fill me-2"></i> Gửi phản hồi ngay bây giờ</>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}
