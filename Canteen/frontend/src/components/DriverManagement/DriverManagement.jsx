import React, { useState, useEffect, useCallback } from "react";
import DriverCard from "./DriverCard";
import DriverDetailModal from "./DriverDetailModal";
import DriverRatingModal from "./DriverRatingModal";
import DriverEditModal from "./DriverEditModal";
import DriverAddModal from "./DriverAddModal";
import DriverStats from "./DriverStats";
import DriverFilter from "./DriverFilter";
import DriverPerformance from "./DriverPerformance";
import { Row, Col, Card, CardBody, Badge, Nav, NavItem, NavLink, TabContent, TabPane, Alert, Button } from "reactstrap";
import Pagination from "../Common/Pagination";
import ConfirmModal from "../Common/ConfirmModal";
import driverService from "../../services/driverService";
import { useToast } from "../../components/Common/ToastNotification";
import DriverRatingWarning from "./DriverRatingWarning";
import DriverExpiryWarning from "./DriverExpiryWarning";
import "./DriverManagement.scss";

const DriverManagement = () => {
    const { toast } = useToast();
    const authUser = localStorage.getItem('authUser');
    const currentUser = authUser ? JSON.parse(authUser) : null;
    const isAdmin = currentUser?.role === 'ADMIN';

    const [drivers, setDrivers] = useState([]);
    const [allDrivers, setAllDrivers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({ total: 0, ready: 0, busy: 0, leave: 0, alert: 0 });


    const [selected, setSelected] = useState(null);
    const [openDetail, setOpenDetail] = useState(false);
    const [openRating, setOpenRating] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openAdd, setOpenAdd] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [driverToDelete, setDriverToDelete] = useState(null);


    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [itemsPerPage] = useState(8);


    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [viewMode, setViewMode] = useState("LIST");

    const [dismissedCriticalSet, setDismissedCriticalSet] = useState(() => {

        localStorage.removeItem('dismissedCriticalMap');
        localStorage.removeItem('dismissedCriticalDriverIds');
        localStorage.removeItem('hideCriticalRatingNotice');

        try {
            const saved = localStorage.getItem('dismissedCriticalRatingIds');
            return saved ? new Set(JSON.parse(saved)) : new Set();
        } catch {
            return new Set();
        }
    });


    const dismissCriticalRatingIds = (ids) => {
        setDismissedCriticalSet(prev => {
            const newSet = new Set(prev);
            ids.forEach(id => newSet.add(id));
            try {
                localStorage.setItem('dismissedCriticalRatingIds', JSON.stringify([...newSet]));
            } catch { }
            return newSet;
        });
    };

    const mapStatusToBackend = (status) => {
        switch (status) {
            case 'READY': return 'AVAILABLE';
            case 'BUSY': return 'ON_TRIP';
            case 'OFF': return 'OFF_DUTY';
            default: return status;
        }
    };

    const mapStatusToFrontend = (status) => {
        switch (status) {
            case 'AVAILABLE': return 'READY';
            case 'ON_TRIP': return 'BUSY';
            case 'OFF_DUTY': return 'OFF';
            default: return status;
        }
    };

    const mapDriverData = useCallback((d) => {
        return {
            id: d.id,
            name: d.user?.fullName || "N/A",
            phone: d.user?.phoneNumber || "N/A",
            email: d.user?.email || "N/A",
            cccd: d.user?.employeeCode || "N/A",
            address: d.user?.address || "N/A",
            dob: d.user?.dob ? d.user.dob.split('T')[0] : "",
            licenseNo: d.licenseNumber || "N/A",
            licenseType: d.licenseClass || "N/A",
            licenseFrom: d.createdAt ? d.createdAt.split('T')[0] : "",
            licenseTo: d.licenseExpiry ? d.licenseExpiry.split('T')[0] : "",
            exp: d.yearsOfExperience || 0,
            joinDate: d.user?.created_at ? d.user.created_at.split('T')[0] : (d.createdAt ? d.createdAt.split('T')[0] : ""),
            status: mapStatusToFrontend(d.status),
            rating: Number(d.rating) || 5.0,
            note: d.note || "",
            userId: d.userId,
            ratingCount: d._count?.ratings || 0,
            unratedCount: d.unratedCount || 0,
            hasCriticalRating: d.hasCriticalRating || false
        };
    }, []);

    const fetchDrivers = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit: itemsPerPage,
                search: searchTerm,
                status: statusFilter !== "ALL" ? mapStatusToBackend(statusFilter) : undefined
            };
            const response = await driverService.getAll(params);
            if (response.success) {
                setDrivers(response.data.map(mapDriverData));
                setTotalItems(response.pagination.total);
            }
        } catch (error) {
            console.error("Error fetching drivers:", error);
            toast.error("Không thể tải danh sách lái xe");
        } finally {
            setLoading(false);
        }
    }, [currentPage, itemsPerPage, searchTerm, statusFilter, mapDriverData]);

    const fetchStats = useCallback(async () => {
        try {
            const response = await driverService.getPerformanceReport();
            if (response.success) {
                const all = response.data.allDrivers || [];
                setAllDrivers(all);
                const ready = all.filter(d => d.status === 'AVAILABLE').length;
                const busy = all.filter(d => d.status === 'ON_TRIP').length;
                const off = all.filter(d => d.status === 'OFF_DUTY').length;

                const alertCount = all.filter(d => {
                    const expiry = new Date(d.licenseExpiry);
                    const now = new Date();
                    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
                    const isExpiring = (expiry - now) < thirtyDays;
                    const hasUnrated = (d.unratedCount || 0) > 0;
                    const hasCritical = d.hasCriticalRating || false;
                    return isExpiring || hasUnrated || hasCritical;
                }).length;

                setStats({
                    total: all.length,
                    ready,
                    busy,
                    off,
                    alert: alertCount
                });
            }
        } catch (error) {
            console.error("Error fetching driver stats:", error);
        }
    }, []);

    useEffect(() => {
        fetchDrivers();
    }, [fetchDrivers]);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const handleReload = () => {
        setSearchTerm("");
        setStatusFilter("ALL");
        setCurrentPage(1);
        fetchDrivers();
        fetchStats();
    };

    const handleUpdateDriver = async (data) => {
        try {
            const backendData = {
                licenseNumber: data.licenseNo,
                licenseClass: data.licenseType,
                licenseExpiry: data.licenseTo,
                yearsOfExperience: Number(data.exp),
                status: mapStatusToBackend(data.status),
                note: data.note
            };
            const response = await driverService.update(data.id, backendData);
            if (response.success) {
                toast.success("Cập nhật thông tin thành công");
                fetchDrivers();
                fetchStats();
                return true;
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi cập nhật");
            return false;
        }
    };

    const handleSaveAddedDriver = async (data) => {
        try {
            const response = await driverService.create(data);
            if (response.success) {
                toast.success("Thêm lái xe thành công!");
                fetchDrivers();
                fetchStats();
                return true;
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi thêm lái xe");
        }
        return false;
    };

    const handleDeleteDriver = (id) => {
        const driver = drivers.find(d => d.id === id) || allDrivers.find(d => d.id === id);
        if (driver && driver.status === 'BUSY') {
            toast.error("Không thể xóa tài xế đang có chuyến đi!");
            return;
        }
        setDriverToDelete(id);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        if (!driverToDelete) return;

        setLoading(true);
        try {
            const response = await driverService.delete(driverToDelete);
            if (response.success) {
                toast.success("Xóa lái xe thành công!");
                fetchDrivers();
                fetchStats();
                setOpenEdit(false);
                return true;
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi xóa lái xe");
        } finally {
            setLoading(false);
            setShowDeleteConfirm(false);
            setDriverToDelete(null);
        }
        return false;
    };

    return (
        <div className="driver-management">
            <DriverStats stats={stats} />

            {viewMode === "LIST" && (
                <>
                    {(() => {

                        const undismissedCriticalDrivers = allDrivers.filter(d => {
                            if (!d.hasCriticalRating) return false;
                            const ids = d.criticalRatingIds || [];

                            return ids.some(ratingId => !dismissedCriticalSet.has(ratingId));
                        });
                        if (!isAdmin || undismissedCriticalDrivers.length === 0) return null;
                        return (
                            <Alert color="warning" className="d-flex align-items-center justify-content-between mb-4 shadow-sm border-0" style={{ background: '#fff1f2', color: '#9f1239', borderLeft: '4px solid #e11d48' }}>
                                <div className="d-flex align-items-center">
                                    <i className="ri-error-warning-fill me-3 fs-3" style={{ color: '#e11d48' }}></i>
                                    <div>
                                        <strong style={{ fontSize: '15px' }}>Cảnh báo hiệu suất!</strong>
                                        <div style={{ fontSize: '13px', marginTop: '2px' }}>
                                            Phát hiện tài xế <strong>{undismissedCriticalDrivers.map(d => d.user?.fullName || d.name).join(', ')}</strong> có đánh giá tiêu cực (2 sao trở xuống).
                                        </div>
                                    </div>
                                </div>
                                <Button close onClick={() => {

                                    const allCriticalIds = [];
                                    undismissedCriticalDrivers.forEach(d => {
                                        (d.criticalRatingIds || []).forEach(ratingId => allCriticalIds.push(ratingId));
                                    });
                                    dismissCriticalRatingIds(allCriticalIds);
                                }} />
                            </Alert>
                        );
                    })()}

                    <DriverRatingWarning
                        drivers={allDrivers.map(mapDriverData)}
                        onDriverClick={(d) => {
                            setSelected(d);
                            setOpenRating(true);
                        }}
                    />

                    {isAdmin && (
                        <DriverExpiryWarning
                            drivers={allDrivers.map(mapDriverData)}
                            onDriverClick={(d) => {
                                setSelected(d);
                                setOpenEdit(true);
                            }}
                        />
                    )}
                </>
            )}

            {viewMode !== "PERFORMANCE" && (
                <DriverFilter
                    isAdmin={isAdmin}
                    searchTerm={searchTerm}
                    onSearch={(val) => { setSearchTerm(val); setCurrentPage(1); }}
                    statusFilter={statusFilter}
                    onStatusChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}
                    onReload={handleReload}
                    onAdd={() => isAdmin && setOpenAdd(true)}
                    viewMode={viewMode}
                    onViewModeChange={(mode) => {
                        if (mode === "PERFORMANCE" && !isAdmin) {
                            toast.error("Bạn không có quyền xem hiệu suất");
                            return;
                        }
                        setViewMode(mode);
                    }}
                />
            )}

            {viewMode === "PERFORMANCE" ? (
                <DriverPerformance
                    searchTerm={searchTerm}
                    onSearch={(val) => { setSearchTerm(val); setCurrentPage(1); }}
                    onViewModeChange={setViewMode}
                />
            ) : (
                <>
                    <div className="driver-grid">
                        {loading ? (
                            <div className="text-center w-100 py-5">
                                <div className="spinner-border text-primary" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                            </div>
                        ) : (
                            <>
                                {drivers.map((d) => (
                                    <DriverCard
                                        key={d.id}
                                        driver={d}
                                        onDetail={() => {
                                            setSelected(d);
                                            setOpenDetail(true);
                                        }}
                                        onRating={() => {
                                            setSelected(d);
                                            setOpenRating(true);
                                        }}
                                        onEdit={() => {
                                            if (!isAdmin) {
                                                toast.error("Bạn không có quyền sửa thông tin lái xe");
                                                return;
                                            }
                                            setSelected(d);
                                            setOpenEdit(true);
                                        }}
                                        isAdmin={isAdmin}
                                    />
                                ))}
                                {drivers.length === 0 && (
                                    <div className="text-center w-100 py-5 text-muted">
                                        Không tìm thấy lái xe phù hợp
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {!loading && totalItems > 0 && (
                        <div className="mt-4">
                            <Pagination
                                currentPage={currentPage}
                                totalItems={totalItems}
                                pageSize={itemsPerPage}
                                onPageChange={setCurrentPage}
                            />
                        </div>
                    )}
                </>
            )}

            {openDetail && (
                <DriverDetailModal
                    driver={selected}
                    onClose={() => setOpenDetail(false)}
                    isAdmin={isAdmin}
                    onEdit={() => {
                        if (!isAdmin) {
                            toast.error("Bạn không có quyền sửa thông tin lái xe");
                            return;
                        }
                        setOpenDetail(false);
                        setOpenEdit(true);
                    }}
                    onRating={() => {
                        setOpenDetail(false);
                        setOpenRating(true);
                    }}
                />
            )}

            {openRating && (
                <DriverRatingModal
                    driver={selected}
                    onClose={() => setOpenRating(false)}
                    onSuccess={() => {
                        fetchDrivers();
                        fetchStats();
                        setOpenRating(false);
                    }}
                />
            )}

            {openEdit && (
                <DriverEditModal
                    driver={selected}
                    onClose={() => setOpenEdit(false)}
                    onSave={handleUpdateDriver}
                    onDelete={handleDeleteDriver}
                />
            )}
            {openAdd && (
                <DriverAddModal
                    onClose={() => setOpenAdd(false)}
                    onSave={handleSaveAddedDriver}
                    existingDriverUserIds={allDrivers.map(d => d.userId)}
                />
            )}

            <ConfirmModal
                isOpen={showDeleteConfirm}
                toggle={() => {
                    setShowDeleteConfirm(false);
                    setDriverToDelete(null);
                }}
                onConfirm={confirmDelete}
                title="Xác nhận xóa"
                message="Bạn có chắc chắn muốn xóa lái xe này? Hành động này không thể hoàn tác."
                confirmText="Xóa lái xe"
                cancelText="Hủy"
                variant="danger"
            />
        </div>
    );
};

export default DriverManagement;
