// frontend/src/.../BookingDispatch.jsx
import React, { useState, useEffect } from 'react';
import { Container, Nav, NavItem, NavLink, TabContent, TabPane, Modal, ModalHeader, ModalBody } from 'reactstrap';
import StatCard from '../../../components/BookingDispatch/StatCard';
import BookingRequestList from '../../../components/BookingDispatch/BookingRequestList';
import FleetView from '../../../components/BookingDispatch/FleetView';
import CalendarView from '../../../components/BookingDispatch/CalendarView';
import ReportsPage from '../../../components/BookingDispatch/ReportsPage';
import KPIDashboard from '../../../components/BookingDispatch/KPIDashboard';
import MessagesView from '../../../components/BookingDispatch/MessagesView';
import EmployeeBookingForm from '../../../components/BookingDispatch/EmployeeBookingForm';
import EmployeeBookingHistory from '../../../components/BookingDispatch/EmployeeBookingHistory';
import dispatchService from '../../../services/dispatchService'; // Dùng Service thật
import { useToast } from '../../../components/Common/ToastNotification';
import './BookingDispatch.scss';

const BookingDispatch = () => {
    // Kiểm tra quyền Admin từ localStorage
    const authUser = localStorage.getItem('authUser');
    const currentUser = authUser ? JSON.parse(authUser) : null;
    const isAdmin = currentUser?.role === 'ADMIN';

    const [mainTab, setMainTab] = useState('employee');
    const [dispatcherTab, setDispatcherTab] = useState('requests');
    const [modalNewBookingOpen, setModalNewBookingOpen] = useState(false);
    const [modalCalendarOpen, setModalCalendarOpen] = useState(false);
    const [modalViewDetailOpen, setModalViewDetailOpen] = useState(false);

    const [editingBooking, setEditingBooking] = useState(null);
    const [viewingBooking, setViewingBooking] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [statistics, setStatistics] = useState({
        pendingCount: 0, inProgressCount: 0, availableVehiclesCount: 0, onDutyDriversCount: 0, todayBookingsCount: 0
    });
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        document.title = 'Điều phối xe';
        // Nếu không phải Admin mà đang ở tab dispatcher → reset về employee
        if (!isAdmin && mainTab === 'dispatcher') {
            setMainTab('employee');
            return;
        }
        loadData();
    }, [mainTab, isAdmin]);

    const loadData = async () => {
        try {
            setLoading(true);
            let bookingsData = [];

            if (mainTab === 'employee') {
                bookingsData = await dispatchService.getMyBookings();
            } else {
                bookingsData = await dispatchService.getAllBookings();
            }
            const bookingsArray = Array.isArray(bookingsData) ? bookingsData : [];
            setBookings(bookingsArray);

            if (mainTab === 'dispatcher') {
                const [vehiclesData, driversData, statsData] = await Promise.all([
                    dispatchService.getAllVehicles(),
                    dispatchService.getAllDrivers(),
                    dispatchService.getStatistics()
                ]);
                setVehicles(vehiclesData);
                setDrivers(driversData);

                const pendingCount = bookingsArray.filter(
                    b => b.status === 'PENDING' || (b.status === 'APPROVED' && !b.vehicleId)
                ).length;

                setStatistics({
                    ...statsData,
                    pendingCount
                });
            }
        } catch (error) {
            console.error('Lỗi tải dữ liệu:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBookingUpdate = async () => {
        await loadData();
        setModalNewBookingOpen(false);
    };

    const toggleNewBookingModal = () => {
        setModalNewBookingOpen(!modalNewBookingOpen);
        if (modalNewBookingOpen) setEditingBooking(null);
    };

    const toggleCalendarModal = () => setModalCalendarOpen(!modalCalendarOpen);
    const toggleViewDetailModal = () => setModalViewDetailOpen(!modalViewDetailOpen);

    const handleEditBooking = (booking) => {
        setEditingBooking(booking);
        setModalNewBookingOpen(true);
    };

    const handleViewBooking = (booking) => {
        setViewingBooking(booking);
        setModalViewDetailOpen(true);
    };

    const handleAction = async (actionFn, id, ...args) => {
        try {
            await actionFn(id, ...args);
            toast.success('Thao tác thành công');
            await loadData();
        } catch (error) {
            console.error(error);
            toast.error('Có lỗi xảy ra');
        }
    };

    const formatDateTime = (isoString) => {
        if (!isoString) return 'N/A';
        return new Date(isoString).toLocaleString('vi-VN', {
            hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric'
        });
    };

    return (
        <div className="booking-dispatch">
            <Container fluid>
                <div className="d-flex justify-content-end mb-4">
                    <div className="role-toggle-container">
                        <Nav className="role-toggle">
                            <NavItem><NavLink className={mainTab === 'employee' ? 'active' : ''} onClick={() => setMainTab('employee')}>Nhân viên</NavLink></NavItem>
                            {isAdmin && (
                                <NavItem><NavLink className={mainTab === 'dispatcher' ? 'active' : ''} onClick={() => setMainTab('dispatcher')}>Điều phối</NavLink></NavItem>
                            )}
                        </Nav>
                    </div>
                </div>

                <TabContent activeTab={mainTab}>
                    <TabPane tabId="employee">
                        <div className="quick-actions-grid">
                            <div className="quick-action-card action-new" onClick={() => { setEditingBooking(null); setModalNewBookingOpen(true); }}>
                                <i className="ri-add-circle-line"></i><h3>Đặt xe mới</h3>
                            </div>
                            <div className="quick-action-card action-history" onClick={() => document.getElementById('my-bookings-section')?.scrollIntoView({ behavior: 'smooth' })}>
                                <i className="ri-history-line"></i><h3>Lịch sử</h3>
                            </div>
                            <div className="quick-action-card action-calendar" onClick={toggleCalendarModal}>
                                <i className="ri-calendar-event-line"></i><h3>Lịch đặt xe</h3>
                            </div>
                        </div>
                        <div id="my-bookings-section" className="employee-section-card">
                            <div className="section-title"><i className="ri-file-list-3-line"></i> Yêu cầu của tôi</div>
                            <EmployeeBookingHistory
                                bookings={bookings}
                                onEdit={handleEditBooking}
                                onView={handleViewBooking}
                                onCancel={(id) => handleAction(dispatchService.cancelBooking, id)}
                                onComplete={(id) => handleAction(dispatchService.completeBooking, id)}
                            />
                        </div>
                    </TabPane>

                    <TabPane tabId="dispatcher">
                        <div className="stats-grid mb-4">
                            <StatCard icon="ri-time-line" label="Chờ điều phối" value={statistics.pendingCount} color="warning" />
                            <StatCard icon="ri-car-line" label="Đang chạy" value={statistics.inProgressCount} color="primary" />
                            <StatCard icon="ri-checkbox-circle-line" label="Xe sẵn sàng" value={statistics.availableVehiclesCount} color="success" />
                            <StatCard icon="ri-user-star-line" label="Tài xế trực" value={statistics.onDutyDriversCount} color="purple" />
                            <StatCard icon="ri-calendar-check-line" label="Hôm nay" value={statistics.todayBookingsCount} color="danger" />
                        </div>
                        <div className="dispatch-tabs-container">
                            <Nav tabs className="dispatch-tabs">
                                <NavItem><NavLink className={dispatcherTab === 'requests' ? 'active' : ''} onClick={() => setDispatcherTab('requests')}>Yêu cầu chờ</NavLink></NavItem>
                                <NavItem><NavLink className={dispatcherTab === 'fleet' ? 'active' : ''} onClick={() => setDispatcherTab('fleet')}>Đội xe</NavLink></NavItem>
                                <NavItem><NavLink className={dispatcherTab === 'calendar' ? 'active' : ''} onClick={() => setDispatcherTab('calendar')}>Lịch trình</NavLink></NavItem>
                                <NavItem><NavLink className={dispatcherTab === 'messages' ? 'active' : ''} onClick={() => setDispatcherTab('messages')}>Tin nhắn</NavLink></NavItem>
                                <NavItem><NavLink className={dispatcherTab === 'reports' ? 'active' : ''} onClick={() => setDispatcherTab('reports')}>Báo cáo</NavLink></NavItem>
                                <NavItem><NavLink className={dispatcherTab === 'kpi' ? 'active' : ''} onClick={() => setDispatcherTab('kpi')}>KPI Dashboard</NavLink></NavItem>
                            </Nav>
                            <TabContent activeTab={dispatcherTab} className="dispatch-tab-content">
                                <TabPane tabId="requests">
                                    <BookingRequestList
                                        bookings={bookings} vehicles={vehicles} drivers={drivers}
                                        onApprove={(id) => handleAction(dispatchService.approveBooking, id)}
                                        onReject={(id) => handleAction(dispatchService.rejectBooking, id)}
                                        onAssign={(id, vId, dId) => handleAction(dispatchService.assignVehicleAndDriver, id, vId, dId)}
                                        onUpdate={handleBookingUpdate}
                                    />
                                </TabPane>
                                <TabPane tabId="fleet"><FleetView vehicles={vehicles} bookings={bookings} /></TabPane>
                                <TabPane tabId="calendar"><CalendarView bookings={bookings} /></TabPane>
                                <TabPane tabId="messages"><MessagesView /></TabPane>
                                <TabPane tabId="reports"><ReportsPage bookings={bookings} vehicles={vehicles} drivers={drivers} /></TabPane>
                                <TabPane tabId="kpi"><KPIDashboard /></TabPane>
                            </TabContent>
                        </div>
                    </TabPane>
                </TabContent>

                <Modal isOpen={modalNewBookingOpen} toggle={toggleNewBookingModal} size="lg" centered>
                    <ModalHeader toggle={toggleNewBookingModal}>{editingBooking ? 'Cập nhật' : 'Đặt xe mới'}</ModalHeader>
                    <ModalBody>
                        <EmployeeBookingForm onBookingCreated={handleBookingUpdate} initialData={editingBooking} />
                    </ModalBody>
                </Modal>

                <Modal isOpen={modalViewDetailOpen} toggle={toggleViewDetailModal} size="lg" centered>
                    <ModalHeader toggle={toggleViewDetailModal}>Chi tiết #{viewingBooking?.code || viewingBooking?.id}</ModalHeader>
                    <ModalBody>
                        {viewingBooking && (
                            <div className="booking-detail-view">
                                <div className="mb-3"><strong>Trưởng đoàn:</strong> {viewingBooking.leaderName || viewingBooking.creator?.fullName || 'N/A'}</div>
                                <div className="mb-3"><strong>Mục đích:</strong> {viewingBooking.title}</div>
                                <div className="mb-3"><strong>Thời gian:</strong> {formatDateTime(viewingBooking.startTime)} - {formatDateTime(viewingBooking.endTime)}</div>
                                <div className="mb-3"><strong>Lộ trình:</strong> {viewingBooking.startLocation} - {viewingBooking.endLocation}</div>
                                <div className="mb-3"><strong>Số người:</strong> {viewingBooking.passengerCount}</div>
                                <div className="mb-3"><strong>Trạng thái:</strong> {viewingBooking.status}</div>
                                {viewingBooking.vehicle && <div className="mb-3"><strong>Xe:</strong> {viewingBooking.vehicle.plateNumber}</div>}
                                <div className="mb-3"><strong>Ghi chú:</strong> {viewingBooking.note}</div>
                            </div>
                        )}
                    </ModalBody>
                </Modal>

                <Modal isOpen={modalCalendarOpen} toggle={toggleCalendarModal} size="xl" centered>
                    <ModalHeader>Lịch đặt xe</ModalHeader>
                    <ModalBody><CalendarView bookings={bookings} /></ModalBody>
                </Modal>
            </Container>
        </div>
    );
};

export default BookingDispatch;