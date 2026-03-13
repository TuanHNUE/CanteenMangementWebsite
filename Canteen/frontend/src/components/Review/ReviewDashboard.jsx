import React, { useState, useMemo, useEffect } from "react";
import ReviewStats from "./ReviewStats";
import ReviewFilter from "./ReviewFilter";
import LowRatingList from "./LowRatingList";
import Pagination from "../Common/Pagination";
import ReviewDetailModal from "./ReviewDetailModal";
import PaymentAlert from "../CanteenPayment/PaymentAlert";
import { useToast } from "../Common/ToastNotification";
import reviewService from "../../services/reviewService";

export default function ReviewDashboard() {
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    const [searchTerm, setSearchTerm] = useState("");
    const [starFilter, setStarFilter] = useState("all");
    const [dishStarFilter, setDishStarFilter] = useState("all");
    const [serviceFilter, setServiceFilter] = useState("all");
    const [cleanFilter, setCleanFilter] = useState("all");
    const [orgFilter, setOrgFilter] = useState("");
    const [dateFilter, setDateFilter] = useState("");

    const [selectedReview, setSelectedReview] = useState(null);
    const [detailModal, setDetailModal] = useState(false);
    const [showDashboardAlert, setShowDashboardAlert] = useState(false);
    const [newLowRatingCount, setNewLowRatingCount] = useState(0);

    const [stats, setStats] = useState({});
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const fetchStats = async () => {
        try {
            setLoading(true);
            const response = await reviewService.getStats();

            // Lưu ý: response lúc này đã là { success: true, data: {...} } do axiosClient interceptor
            if (response && response.success) {
                const { total, distribution, alerts } = response.data;

                const statsObj = {};
                [1, 2, 3, 4, 5].forEach(s => statsObj[s] = 0);

                if (Array.isArray(distribution)) {
                    distribution.forEach(item => {
                        const percentage = total > 0 ? Math.round((item._count.id / total) * 100) : 0;
                        statsObj[item.rating] = percentage;
                    });
                }

                setStats(statsObj);

                // Lấy thông tin user hiện tại
                const authUser = JSON.parse(localStorage.getItem("authUser") || "{}");
                const userRole = authUser.role?.code || authUser.role;
                const userId = authUser.id;

                const isAdminOrCanteen = ['ADMIN', 'CANTEEN'].includes(userRole);

                // Lọc đánh giá: Admin/Canteen thấy hết, còn lại chỉ thấy của mình
                const filteredAlerts = isAdminOrCanteen
                    ? alerts
                    : alerts.filter(a => a.userId === userId);

                const transformedReviews = filteredAlerts.map(a => ({
                    id: a.id,
                    staff: a.user?.fullName || "Người dùng",
                    employeeCode: a.user?.employeeCode || "N/A",
                    star: a.rating,
                    note: a.comment,
                    date: new Date(a.createdAt).toLocaleDateString('vi-VN'),
                    bookingDate: a.bookingDate ? new Date(a.bookingDate).toLocaleDateString('vi-VN') : new Date(a.createdAt).toLocaleDateString('vi-VN'),
                    orgId: a.orgId.toString(),
                    type: a.type,
                    userId: a.userId,
                    dish: a.type === 'DISH' ? (a.dish?.name || "Món ăn") : "Dịch vụ Canteen",
                    serviceRating: a.serviceRating,
                    cleanRating: a.cleanRating
                }));

                setReviews(transformedReviews);

                // Cảnh báo nếu có review 1-2 sao (gộp cả món ăn và dịch vụ)
                if (response.data.abnormalCount > 0) {
                    const latestReviewId = response.data.latestAbnormalId;
                    const lastSeenId = localStorage.getItem('lastSeenLowRatingId');

                    if (!lastSeenId || parseInt(latestReviewId) > parseInt(lastSeenId)) {
                        setNewLowRatingCount(response.data.abnormalCount);
                        setShowDashboardAlert(true);
                        // Lưu ID lớn nhất hiện tại để làm mốc so sánh
                        setLatestAbnormalId(latestReviewId);
                    }
                }
            }
        } catch (error) {
            console.error("Fetch reviews error:", error);
            toast.error("Không thể tải dữ liệu đánh giá");
        } finally {
            setLoading(false);
        }
    };

    const [latestAbnormalId, setLatestAbnormalId] = useState(0);

    useEffect(() => {
        fetchStats();

        // Kiểm tra xem có vừa thực hiện reload trang không
        const shouldShowToast = localStorage.getItem("showReloadToast");
        if (shouldShowToast === "true") {
            toast.success("Đã làm mới dữ liệu hệ thống!");
            localStorage.removeItem("showReloadToast");
        }
    }, []);

    const toggleDetailModal = () => setDetailModal(!detailModal);

    const handleCloseAlert = () => {
        setShowDashboardAlert(false);
        if (latestAbnormalId > 0) {
            localStorage.setItem('lastSeenLowRatingId', latestAbnormalId.toString());
        }
    };

    const filteredData = useMemo(() => {
        if (!reviews) return [];
        return reviews.filter(item => {
            // Chỉ hiển thị đánh giá chung (GENERAL) trên bảng chính
            if (item.type !== 'GENERAL') return false;

            // 1. Lọc theo thông tin cơ bản
            const matchSearch = searchTerm === "" ||
                (item.staff && item.staff.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (item.note && item.note.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchOrg = orgFilter === "" || item.orgId === orgFilter;
            const matchDate = dateFilter === "" || item.date === new Date(dateFilter).toLocaleDateString('vi-VN');

            if (!matchSearch || !matchOrg || !matchDate) return false;

            // 2. Lọc theo các tiêu chí của Đánh giá chung
            const ratingToText = { 5: 'GOOD', 3: 'NORMAL', 1: 'BAD' };
            const matchStar = starFilter === "all" || item.star.toString() === starFilter;
            const matchService = serviceFilter === "all" || (item.serviceRating === serviceFilter || ratingToText[item.serviceRating] === serviceFilter);
            const matchClean = cleanFilter === "all" || (item.cleanRating === cleanFilter || ratingToText[item.cleanRating] === cleanFilter);

            if (!matchStar || !matchService || !matchClean) return false;

            // 3. Lọc theo Đánh giá món ăn (Cross-reference)
            // Nếu người dùng chọn lọc sao của món ăn, ta tìm xem user này trong ngày này có món ăn nào đạt số sao đó không
            if (dishStarFilter !== "all") {
                const hasMatchingDishRating = reviews.some(r =>
                    r.type === 'DISH' &&
                    r.userId === item.userId &&
                    r.bookingDate === item.bookingDate &&
                    r.star.toString() === dishStarFilter
                );
                return hasMatchingDishRating;
            }

            return true;
        });
    }, [reviews, searchTerm, starFilter, dishStarFilter, serviceFilter, cleanFilter, orgFilter, dateFilter]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handleReload = () => {
        localStorage.setItem("showReloadToast", "true");
        window.location.reload();
    };

    const handleView = async (review) => {
        try {
            const response = await reviewService.getReviewDetail(review.id);
            if (response && response.success) {
                const fullData = response.data;

                // Transform data cho Modal
                const transformed = {
                    id: fullData.id,
                    staff: fullData.user?.fullName,
                    employeeCode: fullData.user?.employeeCode,
                    date: new Date(fullData.bookingDate || fullData.createdAt).toLocaleDateString('vi-VN'),
                    star: fullData.rating,
                    note: fullData.comment,
                    orgName: fullData.organization?.name || "N/A",
                    serviceRating: fullData.serviceRating,
                    cleanRating: fullData.cleanRating,
                    dishes: (fullData.dishReviews || []).map(dr => ({
                        name: dr.dish?.name || "Món ăn",
                        star: dr.rating
                    }))
                };

                setSelectedReview(transformed);
                setDetailModal(true);
            }
        } catch (error) {
            console.error("Get review detail error:", error);
            toast.error("Không thể lấy chi tiết đánh giá");
        }
    };


    const authUser = JSON.parse(localStorage.getItem("authUser") || "{}");
    const userRole = authUser.role?.code || authUser.role;
    const isAdminOrCanteen = ['ADMIN', 'CANTEEN'].includes(userRole);

    if (loading) return <div className="p-4 text-center">Đang tải dữ liệu...</div>;

    return (
        <div className="space-y-4">
            {isAdminOrCanteen && <ReviewStats stats={stats} />}

            {isAdminOrCanteen && showDashboardAlert && newLowRatingCount > 0 && (
                <div className="mb-4">
                    <PaymentAlert
                        type="dashboard"
                        message={`Hệ thống ghi nhận có ${newLowRatingCount} đánh giá chất lượng thấp (1-2 sao) mới. Vui lòng kiểm tra chi tiết để có biện pháp cải thiện.`}
                        onClose={handleCloseAlert}
                    />
                </div>
            )}

            {isAdminOrCanteen && (
                <ReviewFilter
                    searchTerm={searchTerm}
                    onSearch={setSearchTerm}
                    starFilter={starFilter}
                    onStarChange={setStarFilter}
                    dishStarFilter={dishStarFilter}
                    onDishStarChange={setDishStarFilter}
                    serviceFilter={serviceFilter}
                    onServiceChange={setServiceFilter}
                    cleanFilter={cleanFilter}
                    onCleanChange={setCleanFilter}
                    orgFilter={orgFilter}
                    onOrgChange={setOrgFilter}
                    dateFilter={dateFilter}
                    onDateChange={setDateFilter}
                    onReload={handleReload}
                />
            )}

            <LowRatingList data={filteredData} onView={handleView} />

            {isAdminOrCanteen && (
                <div className="mt-4">
                    <Pagination
                        currentPage={currentPage}
                        totalItems={filteredData.length}
                        pageSize={itemsPerPage}
                        onPageChange={handlePageChange}
                    />
                </div>
            )}

            <ReviewDetailModal
                isOpen={detailModal}
                toggle={toggleDetailModal}
                review={selectedReview}
            />
        </div>
    );
}
