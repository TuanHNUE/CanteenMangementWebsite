import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardBody, Nav, NavItem, NavLink, TabContent, TabPane, Button } from 'reactstrap';
import classnames from 'classnames';
import RoomStats from '../../../components/BookingRooms/RoomStats';
import RoomFilter from '../../../components/BookingRooms/RoomFilter';
import RoomTable from '../../../components/BookingRooms/RoomTable';
import RoomFormModal from '../../../components/BookingRooms/RoomFormModal';
import RoomDetailModal from '../../../components/BookingRooms/RoomDetailModal';
import ConfirmModal from '../../../components/Common/ConfirmModal';
import { useToast } from '../../../components/Common/ToastNotification';
import Pagination from '../../../components/Common/Pagination';
import BookingCalendar from '../../../components/BookingRooms/BookingCalendar';
import BookingList from '../../../components/BookingRooms/BookingList';
import BookingFormModal from '../../../components/BookingRooms/BookingFormModal';
import BookingDetailModal from '../../../components/BookingRooms/BookingDetailModal';
import mockRoomsService, { mockBookingsService } from '../../../services/mockRoomsService';
import './BookingRooms.scss';

const ITEMS_PER_PAGE = 6;

const BookingRooms = () => {
    const { toast } = useToast();

    const [activeTab, setActiveTab] = useState('1');

    const [rooms, setRooms] = useState([]);
    const [stats, setStats] = useState({ total: 0, available: 0, occupied: 0, maintenance: 0, inactive: 0 });
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });

    const [search, setSearch] = useState('');
    const [building, setBuilding] = useState('');
    const [floor, setFloor] = useState('');
    const [capacity, setCapacity] = useState('');
    const [status, setStatus] = useState('');

    const [formOpen, setFormOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [bookingModalOpen, setBookingModalOpen] = useState(false); // Modal đặt phòng
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [toggleTarget, setToggleTarget] = useState(null);
    const [maintenanceTarget, setMaintenanceTarget] = useState(null);
    const [maintenanceConfirmOpen, setMaintenanceConfirmOpen] = useState(false);

    const [bookingConfirmOpen, setBookingConfirmOpen] = useState(false);
    const [bookingActionType, setBookingActionType] = useState(''); // 'APPROVED', 'REJECTED', 'DELETE'
    const [targetBooking, setTargetBooking] = useState(null);
    const [detailBookingOpen, setDetailBookingOpen] = useState(false);
    const [refreshCounter, setRefreshCounter] = useState(0);

    const fetchRooms = useCallback(async (page = 1) => {
        setLoading(true);
        try {
            const res = await mockRoomsService.getAll({
                search, building, floor, capacity, status,
                page, limit: ITEMS_PER_PAGE,
            });
            if (res.success) {
                setRooms(res.data);
                setPagination(res.pagination);
            }
        } catch {
            toast.error('Không thể tải danh sách phòng họp');
        } finally {
            setLoading(false);
        }
    }, [search, building, floor, capacity, status, toast]);

    const fetchStats = useCallback(async () => {
        try {
            const res = await mockRoomsService.getStats();
            if (res.success) setStats(res.data);
        } catch {
            // silent
        }
    }, []);

    useEffect(() => {
        document.title = 'Quản lý phòng họp';
        if (activeTab === '1') {
            fetchRooms(1);
            fetchStats();
        }
    }, [fetchRooms, fetchStats, activeTab]);

    const handleReset = () => {
        setSearch('');
        setBuilding('');
        setFloor('');
        setCapacity('');
        setStatus('');
    };

    const handleAdd = () => {
        setSelectedRoom(null);
        setFormOpen(true);
    };

    const handleEdit = (room) => {
        setSelectedRoom(room);
        setFormOpen(true);
    };

    const handleView = (room) => {
        setSelectedRoom(room);
        setDetailOpen(true);
    };

    const handleSave = async (formData) => {
        try {
            let res;
            if (selectedRoom) {
                res = await mockRoomsService.update(selectedRoom.id, formData);
                if (res.success) {
                    toast.success('Cập nhật phòng họp thành công!');
                    fetchRooms(pagination.page);
                    fetchStats();
                    return true;
                }
            } else {
                res = await mockRoomsService.create(formData);
                if (res.success) {
                    toast.success('Thêm phòng họp thành công!');
                    fetchRooms(1);
                    fetchStats();
                    return true;
                }
            }
            toast.error(res.message || 'Có lỗi xảy ra');
        } catch {
            toast.error('Có lỗi xảy ra. Vui lòng thử lại.');
        }
        return false;
    };

    const handleToggleActive = (room) => {
        setToggleTarget(room);
        setConfirmOpen(true);
    };

    const confirmToggle = async () => {
        if (!toggleTarget) return;
        try {
            const res = await mockRoomsService.toggleActive(toggleTarget.id);
            if (res.success) {
                const msg = res.data.isActive ? 'Kích hoạt phòng thành công!' : 'Đã ngưng hoạt động phòng!';
                toast.success(msg);
                fetchRooms(pagination.page);
                fetchStats();
            } else {
                toast.error(res.message || 'Có lỗi xảy ra');
            }
        } catch {
            toast.error('Có lỗi xảy ra. Vui lòng thử lại.');
        } finally {
            setToggleTarget(null);
        }
    };

    const handleToggleMaintenance = (room) => {
        setMaintenanceTarget(room);
        setMaintenanceConfirmOpen(true);
    };

    const confirmMaintenance = async () => {
        if (!maintenanceTarget) return;
        const isMaintenance = maintenanceTarget.status === 'MAINTENANCE';
        const newStatus = isMaintenance ? 'AVAILABLE' : 'MAINTENANCE';
        try {
            const res = await mockRoomsService.updateStatus(maintenanceTarget.id, newStatus);
            if (res.success) {
                const msg = isMaintenance
                    ? `Phòng "${maintenanceTarget.name}" đã hoạt động trở lại!`
                    : `Phòng "${maintenanceTarget.name}" đã chuyển sang trạng thái bảo trì!`;
                toast.success(msg);
                fetchRooms(pagination.page);
                fetchStats();
            } else {
                toast.error(res.message || 'Có lỗi xảy ra');
            }
        } catch {
            toast.error('Có lỗi xảy ra. Vui lòng thử lại.');
        } finally {
            setMaintenanceTarget(null);
            setMaintenanceConfirmOpen(false);
        }
    };

    const handlePageChange = (page) => {
        fetchRooms(page);
    };

    const toggleTab = tab => {
        if (activeTab !== tab) setActiveTab(tab);
    };

    const refreshTabsData = () => {
        setRefreshCounter(prev => prev + 1);
    };

    const handleUpdateBookingStatus = (booking, newStatus) => {
        setTargetBooking(booking);
        setBookingActionType(newStatus);
        setBookingConfirmOpen(true);
    };

    const handleDeleteBooking = (booking) => {
        setTargetBooking(booking);
        setBookingActionType('DELETE');
        setBookingConfirmOpen(true);
    };

    const confirmBookingAction = async () => {
        if (!targetBooking) return;

        if (bookingActionType === 'DELETE') {
            try {
                const res = await mockBookingsService.delete(targetBooking.bookingId);
                if (res.success) {
                    toast.success('Xóa đặt phòng thành công!');
                    refreshTabsData();
                } else {
                    toast.error(res.message || 'Lỗi khi xóa');
                }
            } catch {
                toast.error('Có lỗi xảy ra');
            }
        } else {
            try {
                const res = await mockBookingsService.updateStatus(targetBooking.bookingId, bookingActionType);
                if (res.success) {
                    toast.success(`Đã ${bookingActionType === 'APPROVED' ? 'duyệt' : 'từ chối'} đặt phòng!`);
                    refreshTabsData();
                } else {
                    toast.error(res.message || 'Lỗi cập nhật');
                }
            } catch {
                toast.error('Có lỗi xảy ra');
            }
        }

        setBookingConfirmOpen(false);
        setTargetBooking(null);
        setBookingActionType('');
    };

    const handleViewBooking = (booking) => {
        setTargetBooking(booking);
        setDetailBookingOpen(true);
    };

    const handleBookRoom = (room = null) => {
        setSelectedRoom(room);
        setBookingModalOpen(true);
    };

    const handleSaveBooking = async (bookingData) => {
        try {
            const res = await mockBookingsService.create(bookingData);
            if (res.success) {
                toast.success('Đặt phòng thành công! (Chờ duyệt)');
                if (activeTab === '2' || activeTab === '3') {
                    refreshTabsData();
                }
                return true;
            } else {
                toast.error(res.message || 'Lỗi đặt phòng');
            }
        } catch {
            toast.error('Có lỗi xảy ra');
        }
        return false;
    };

    return (
        <div className="booking-rooms-page">
            <div className="booking-rooms-header-actions mb-4 d-flex justify-content-between align-items-center">
                <Nav tabs className="booking-rooms-tabs border-0 flex-nowrap overflow-auto hide-scrollbar">
                    <NavItem>
                        <NavLink
                            className={classnames({ active: activeTab === '1' })}
                            onClick={() => { toggleTab('1'); }}
                        >
                            <i className="ri-building-2-line me-2"></i>
                            Danh sách phòng
                        </NavLink>
                    </NavItem>
                    <NavItem>
                        <NavLink
                            className={classnames({ active: activeTab === '2' })}
                            onClick={() => { toggleTab('2'); }}
                        >
                            <i className="ri-calendar-line me-2"></i>
                            Lịch đặt phòng
                        </NavLink>
                    </NavItem>
                    <NavItem>
                        <NavLink
                            className={classnames({ active: activeTab === '3' })}
                            onClick={() => { toggleTab('3'); }}
                        >
                            <i className="ri-file-list-3-line me-2"></i>
                            Quản lý đặt phòng
                        </NavLink>
                    </NavItem>
                </Nav>
                <div className="d-flex gap-2">
                    <Button className="btn-add-room-action btn-gradient-blue px-4 rounded-3" onClick={handleAdd}>
                        <i className="ri-add-circle-line me-2"></i>
                        Thêm phòng
                    </Button>
                </div>
            </div>

            <TabContent activeTab={activeTab}>
                <TabPane tabId="1">
                    <RoomStats stats={stats} />
                    <Card className="booking-rooms-card">
                        <CardBody>
                            <RoomFilter
                                search={search}
                                onSearch={setSearch}
                                building={building}
                                onBuilding={setBuilding}
                                floor={floor}
                                onFloor={setFloor}
                                capacity={capacity}
                                onCapacity={setCapacity}
                                status={status}
                                onStatus={setStatus}
                                onReset={handleReset}
                            />

                            <RoomTable
                                rooms={rooms}
                                loading={loading}
                                onView={handleView}
                                onEdit={handleEdit}
                                onToggleActive={handleToggleActive}
                                onToggleMaintenance={handleToggleMaintenance}
                                onBook={handleBookRoom}
                            />

                            {!loading && pagination.totalPages > 1 && (
                                <div className="mt-4">
                                    <Pagination
                                        currentPage={pagination.page}
                                        totalItems={pagination.total}
                                        pageSize={ITEMS_PER_PAGE}
                                        onPageChange={handlePageChange}
                                    />
                                </div>
                            )}
                        </CardBody>
                    </Card>
                </TabPane>
                <TabPane tabId="2">
                    <div className="mt-3">
                        <BookingCalendar
                            onBookRoom={handleBookRoom}
                            onViewBooking={handleViewBooking}
                            onUpdateStatus={handleUpdateBookingStatus}
                            onDeleteBooking={handleDeleteBooking}
                            refreshTrigger={refreshCounter}
                        />
                    </div>
                </TabPane>
                <TabPane tabId="3">
                    <div className="mt-3">
                        <BookingList
                            onViewBooking={handleViewBooking}
                            onUpdateStatus={handleUpdateBookingStatus}
                            onDeleteBooking={handleDeleteBooking}
                            refreshTrigger={refreshCounter}
                        />
                    </div>
                </TabPane>
            </TabContent>

            <RoomFormModal
                isOpen={formOpen}
                toggle={() => setFormOpen(false)}
                onSave={handleSave}
                room={selectedRoom}
            />

            <RoomDetailModal
                isOpen={detailOpen}
                toggle={() => setDetailOpen(false)}
                room={selectedRoom}
                onEdit={(r) => {
                    setDetailOpen(false);
                    setSelectedRoom(r);
                    setFormOpen(true);
                }}
            />

            <ConfirmModal
                isOpen={confirmOpen}
                toggle={() => { setConfirmOpen(false); setToggleTarget(null); }}
                onConfirm={confirmToggle}
                title={toggleTarget?.isActive ? 'Xác nhận ngưng hoạt động' : 'Xác nhận kích hoạt'}
                message={
                    toggleTarget?.isActive
                        ? `Phòng "${toggleTarget?.name}" sẽ bị ngưng hoạt động và không thể đặt mới. Bạn có chắc chắn?`
                        : `Phòng "${toggleTarget?.name}" sẽ được kích hoạt trở lại. Bạn có chắc chắn?`
                }
                confirmText={toggleTarget?.isActive ? 'Ngưng hoạt động' : 'Kích hoạt'}
                variant={toggleTarget?.isActive ? 'danger' : 'success'}
            />

            <ConfirmModal
                isOpen={maintenanceConfirmOpen}
                toggle={() => { setMaintenanceConfirmOpen(false); setMaintenanceTarget(null); }}
                onConfirm={confirmMaintenance}
                title={maintenanceTarget?.status === 'MAINTENANCE' ? 'Xác nhận kết thúc bảo trì' : 'Xác nhận chuyển bảo trì'}
                message={
                    maintenanceTarget?.status === 'MAINTENANCE'
                        ? `Phòng "${maintenanceTarget?.name}" sẽ được mở lại và trở về trạng thái Trống. Bạn có chắc chắn?`
                        : `Phòng "${maintenanceTarget?.name}" sẽ chuyển sang trạng thái Bảo trì và không thể đặt mới. Bạn có chắc chắn?`
                }
                confirmText={maintenanceTarget?.status === 'MAINTENANCE' ? 'Kết thúc bảo trì' : 'Chuyển bảo trì'}
                variant={maintenanceTarget?.status === 'MAINTENANCE' ? 'success' : 'warning'}
            />

            <BookingFormModal
                isOpen={bookingModalOpen}
                toggle={() => setBookingModalOpen(false)}
                room={selectedRoom}
                onSave={handleSaveBooking}
            />

            <ConfirmModal
                isOpen={bookingConfirmOpen}
                toggle={() => { setBookingConfirmOpen(false); setTargetBooking(null); }}
                onConfirm={confirmBookingAction}
                title={
                    bookingActionType === 'DELETE' ? 'Xác nhận xóa đặt phòng' :
                        bookingActionType === 'APPROVED' ? 'Xác nhận duyệt đặt phòng' :
                            'Xác nhận từ chối đặt phòng'
                }
                message={
                    bookingActionType === 'DELETE' ? `Bạn có chắc chắn muốn xóa lịch đặt phòng "${targetBooking?.title}"? Hành động này không thể hoàn tác.` :
                        bookingActionType === 'APPROVED' ? `Bạn có chắc chắn muốn duyệt lịch đặt phòng "${targetBooking?.title}"?` :
                            `Bạn có chắc chắn muốn từ chối lịch đặt phòng "${targetBooking?.title}"?`
                }
                confirmText={
                    bookingActionType === 'DELETE' ? 'Xóa' :
                        bookingActionType === 'APPROVED' ? 'Duyệt' :
                            'Từ chối'
                }
                variant={
                    bookingActionType === 'DELETE' ? 'danger' :
                        bookingActionType === 'APPROVED' ? 'success' :
                            'warning'
                }
            />

            <BookingDetailModal
                isOpen={detailBookingOpen}
                toggle={() => { setDetailBookingOpen(false); setTargetBooking(null); }}
                booking={targetBooking}
                room={rooms.find(r => r.roomId === targetBooking?.roomId)}
            />
        </div>
    );
};

export default BookingRooms;

