import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { getLayoutMenuData } from "./LayoutMenuData";
import "../assets/css/Header.css";

import axiosClient from "../services/axiosClient";
import { useToast } from "../Components/Common/ToastNotification"; 
import ConfirmModal from "../Components/Common/ConfirmModal";

const Header = ({ toggleSidebar, sidebarOpen }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { toast } = useToast();

    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showNotifyMenu, setShowNotifyMenu] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false); 
    const [pageTitle, setPageTitle] = useState("Smart Office");
    
    const [currentUser, setCurrentUser] = useState({
        id: null,
        name: "Người dùng",
        role: "Thành viên",
        roleCode: "EMPLOYEE", 
        orgId: 1,
        email: "",
        employeeCode: ""
    });

    const [notifications, setNotifications] = useState(() => {
        try {
            const saved = localStorage.getItem("my_notifications");
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    });

    const addNotification = (newItem) => {
        setNotifications(prev => {
            if (prev.find(i => i.id === newItem.id)) return prev;
            const newList = [newItem, ...prev];
            localStorage.setItem("my_notifications", JSON.stringify(newList));
            return newList;
        });
    };

    const handleClearClick = () => {
        setShowNotifyMenu(false); 
        setShowConfirmModal(true); 
    };

    const onConfirmClear = () => {
        setNotifications([]);
        localStorage.removeItem("my_notifications");
        toast.success("Đã xóa thông báo!");
        setShowConfirmModal(false);
    };

    const isAdmin = (code) => ['ADMIN', 'MANAGER', 'ACCOUNTANT'].includes(code);

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem("authUser");
            if (storedUser) {
                const userObj = JSON.parse(storedUser);
                const rCode = userObj.role || userObj.role_code || "EMPLOYEE";
                setCurrentUser({
                    id: userObj.id || userObj._id || null,
                    name: userObj.full_name || userObj.username || "Người dùng",
                    role: getRoleDisplayName(rCode),
                    roleCode: rCode,
                    orgId: userObj.orgId || 1,
                    email: userObj.email || "",
                    employeeCode: userObj.employeeCode || userObj.username || ""
                });
            }
        } catch (error) {
            console.error("Lỗi đọc user:", error);
        }
    }, []);

    useEffect(() => {
        if (!currentUser || !currentUser.name) return;

        const checkSystemState = async () => {
            try {
                const [settingsRes, bookingHistoryRes] = await Promise.all([
                    axiosClient.get(`/orgs/${currentUser.orgId}/settings`).catch((err) => ({ error: err })), 
                    axiosClient.get('/bookings/history?page=1&limit=5').catch((err) => ({ error: err }))
                ]);
                
                const setting = settingsRes.data?.data || settingsRes.data || {};
                const bookings = bookingHistoryRes.data?.data || bookingHistoryRes.data || [];
                const now = new Date();
                const todayStr = now.toISOString().split('T')[0];

                if (setting.updatedAt) {
                    const lastSeenConfig = localStorage.getItem('last_config_update');
                    const serverConfigUpdate = new Date(setting.updatedAt).getTime();
                    
                    if (lastSeenConfig && serverConfigUpdate > Number(lastSeenConfig)) {
                        addNotification({
                            id: `config_${serverConfigUpdate}`,
                            type: 'SYSTEM',
                            title: 'Cập nhật hệ thống',
                            message: 'Quy định đặt suất ăn vừa thay đổi.',
                            time: new Date(),
                            isRead: false
                        });
                        localStorage.setItem('last_config_update', serverConfigUpdate);
                    } else if (!lastSeenConfig) {
                        localStorage.setItem('last_config_update', serverConfigUpdate);
                    }
                }

                let deadlineTime = setting.staffBookingDeadlineTime || "16:00";
                const timeParts = deadlineTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
                
                if (timeParts) {
                    let h = parseInt(timeParts[1], 10);
                    let m = parseInt(timeParts[2], 10);
                    const ampm = timeParts[3];
                    if (ampm) {
                        if (ampm.toUpperCase() === 'PM' && h < 12) h += 12;
                        if (ampm.toUpperCase() === 'AM' && h === 12) h = 0;
                    }
                    const deadlineDate = new Date();
                    deadlineDate.setHours(h, m, 0);
                    const diffMinutes = (deadlineDate - now) / 60000;

                    const hasBooking = bookings.some(b => b.bookingDate && b.bookingDate.includes(todayStr));
                    console.log(`--- DEBUG USER: ${currentUser.name} ---`);
                    console.log(`1. Thời gian còn: ${Math.floor(diffMinutes)} phút (Hợp lệ)`);
                    console.log(`2. Đã đặt cơm chưa?: ${hasBooking ? "RỒI (❌ Nên không báo)" : "CHƯA (✅ Sẽ báo)"}`);
                    console.log(`3. Check LocalStorage: ${localStorage.getItem(`deadline_warn_${todayStr}_${deadlineTime}`) ? "Đã báo rồi (❌ Bỏ qua)" : "Chưa báo (✅ OK)"}`);
                    

                    if (diffMinutes > 0 && diffMinutes <= 480) {
                        
                        if (!hasBooking) {
                            const notifyKey = `deadline_warn_${todayStr}_${deadlineTime}`;
                            
                            const daBaoChua = localStorage.getItem(notifyKey);

                            if (!daBaoChua) {
                                console.log("🔥 ĐỦ ĐIỀU KIỆN -> BẮN THÔNG BÁO!");
                                addNotification({
                                    id: `deadline_${todayStr}`,
                                    type: 'WARNING',
                                    title: 'Sắp hết hạn đặt suất ăn!',
                                    message: `Chỉ còn ${Math.floor(diffMinutes)} phút để chốt suất ăn.`,
                                    time: new Date(),
                                    link: '/canteen/registration',
                                    isRead: false
                                });
                                localStorage.setItem(notifyKey, 'true');
                            }
                        }
                    } else {
                    }
                }

                const todaysBooking = bookings.find(b => b.bookingDate && b.bookingDate.includes(todayStr));
                if (todaysBooking && todaysBooking.shifts) {
                    const shiftEndStr = todaysBooking.shifts.endTime || todaysBooking.shifts.end_time;
                    if (shiftEndStr) {
                        const shiftEnd = new Date(shiftEndStr);
                        const shiftEndDate = new Date();
                        shiftEndDate.setHours(shiftEnd.getHours(), shiftEnd.getMinutes(), 0); 
                        const oneHourAfter = new Date(shiftEndDate.getTime() + 60 * 60000);

                        if (now > oneHourAfter) {
                            const feedbackKey = `feedback_req_${todaysBooking.id}`;
                            if (!localStorage.getItem(feedbackKey)) {
                                addNotification({
                                    id: `feedback_${todaysBooking.id}`,
                                    type: 'FEEDBACK',
                                    title: 'Đánh giá bữa ăn',
                                    message: `Món ${todaysBooking.items?.[0]?.dishName || 'bạn đã đặt'} hôm nay thế nào?`,
                                    time: now,
                                    link: `/canteen/rating`,
                                    isRead: false
                                });
                                localStorage.setItem(feedbackKey, 'true');
                            }
                        }
                    }
                }



                if (isAdmin(currentUser.roleCode)) {
                    const pendingRes = await axiosClient.get('/payments/admin/transactions?status=PENDING&limit=50').catch(() => null);
                    
                    if (pendingRes && pendingRes.data) {
                        const resData = pendingRes.data;
                        let currentPendingCount = 0;
                        if (resData.pagination && resData.pagination.total !== undefined) currentPendingCount = resData.pagination.total;
                        else if (resData.total !== undefined) currentPendingCount = resData.total;
                        else if (Array.isArray(resData.data)) currentPendingCount = resData.data.length;
                        else if (Array.isArray(resData)) currentPendingCount = resData.length;

                        const lastSeenCount = parseInt(localStorage.getItem('admin_last_pending_count') || '0');

                        if (currentPendingCount > lastSeenCount) {
                            addNotification({
                                id: `new_deposit_${Date.now()}`,
                                type: 'SYSTEM',
                                title: 'Yêu cầu nạp tiền mới',
                                message: `Có ${currentPendingCount} yêu cầu nạp tiền đang chờ duyệt.`,
                                time: new Date(),
                                link: '/admin/payment-management',
                                isRead: false
                            });
                        }
                        localStorage.setItem('admin_last_pending_count', currentPendingCount);
                    }
                } else {
                    const myWalletRes = await axiosClient.get('/payments/my-transactions?limit=1').catch(() => null);
                    
                    if (myWalletRes && myWalletRes.data) {
                        const resData = myWalletRes.data;
                        const transactions = Array.isArray(resData) ? resData : (resData.data || []);
                        
                        if (transactions.length > 0) {
                            const latestTxn = transactions[0];
                            
                            let isOwner = false;
                            if (latestTxn.email && currentUser.email && latestTxn.email === currentUser.email) isOwner = true;
                            else if (latestTxn.employeeCode && currentUser.employeeCode && latestTxn.employeeCode === currentUser.employeeCode) isOwner = true;
                            else if ((latestTxn.userId || latestTxn.user_id || latestTxn.createdBy) && currentUser.id && String(latestTxn.userId || latestTxn.user_id || latestTxn.createdBy) === String(currentUser.id)) isOwner = true;

                            if (isOwner) {
                                const storageKey = `user_last_txn_status_${latestTxn.id || latestTxn._id}`;
                                const lastStatus = localStorage.getItem(storageKey);

                                if (lastStatus && lastStatus !== latestTxn.status && lastStatus === 'PENDING') {
                                    let title = '';
                                    let message = '';
                                    let type = 'SYSTEM';
                                    const formattedAmount = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Math.abs(latestTxn.amount));

                                    if (latestTxn.status === 'SUCCESS' || latestTxn.status === 'APPROVED') {
                                        title = 'Nạp tiền thành công ✅';
                                        message = `Yêu cầu nạp ${formattedAmount} đã được duyệt.`;
                                        type = 'SUCCESS'; 
                                    } else if (latestTxn.status === 'FAILED' || latestTxn.status === 'REJECTED') {
                                        title = 'Nạp tiền thất bại ❌';
                                        message = `Yêu cầu nạp ${formattedAmount} đã bị từ chối.`;
                                        type = 'WARNING';
                                    }

                                    if (title) {
                                        addNotification({
                                            id: `txn_result_${latestTxn.id}`,
                                            type: type === 'SUCCESS' ? 'SYSTEM' : 'WARNING',
                                            title: title,
                                            message: message,
                                            time: new Date(),
                                            link: '/wallet',
                                            isRead: false
                                        });
                                    }
                                }
                                localStorage.setItem(storageKey, latestTxn.status);
                            }
                        }
                    }
                }

            } catch (error) {
            }
        };

        checkSystemState();
        const interval = setInterval(checkSystemState, 5000); 
        return () => clearInterval(interval);

    }, [currentUser]);


    const menuData = getLayoutMenuData();
    const getRoleDisplayName = (roleCode) => {
        const roles = {
            'ADMIN': 'Quản trị viên', 'CANTEEN': 'Quản lý Bếp',
            'EMPLOYEE': 'Nhân viên', 'MANAGER': 'Quản lý', 'SUPERVISOR': 'Giám sát viên'
        };
        return roles[roleCode] || roleCode || 'Thành viên';
    };

    useEffect(() => {
        if (menuData && Array.isArray(menuData)) {
            const currentMenuItem = menuData.find(item => item.link === location.pathname && !item.isHeader);
            if (currentMenuItem) setPageTitle(currentMenuItem.label);
            else setPageTitle("Smart Office");
        }
    }, [location.pathname, menuData]);

    const handleLogout = (e) => {
        e.preventDefault();
        localStorage.removeItem("access_token");
        localStorage.removeItem("authUser");
        navigate("/login");
    };

    const unreadCount = notifications.length;

    return (
        <header className="modern-header">
            <div className="header-left-section">
                <button className="menu-toggle-btn" onClick={toggleSidebar}>
                    <i className={sidebarOpen ? "ri-menu-fold-line" : "ri-menu-unfold-line"}></i>
                </button>
                <h1 className="page-title">{pageTitle}</h1>
            </div>

            <div className="header-right-section">
                <div className="search-container">
                    <i className="ri-search-line"></i>
                    <input type="text" placeholder="Tìm kiếm..." />
                </div>

                <div className="dropdown-wrapper">
                    <button className="icon-button" onClick={() => { setShowNotifyMenu(!showNotifyMenu); setShowProfileMenu(false); }}>
                        <i className="ri-notification-3-line"></i>
                        {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
                    </button>

                    {showNotifyMenu && (
                        <div className="dropdown-panel notifications-panel" style={{ width: '320px', right: '-10px' }}>
                            <div className="dropdown-header" style={{ padding: '15px', borderBottom: '1px solid #f0f0f0', fontWeight: 'bold' }}>
                                <h4>Thông báo ({unreadCount})</h4>
                            </div>
                            
                            <div className="notification-list" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                                {notifications.length === 0 ? (
                                    <div className="empty-notify" style={{padding: '30px', textAlign: 'center', color: '#999'}}>
                                        Không có thông báo mới
                                    </div>
                                ) : (
                                    notifications.map((notify) => (
                                        <div key={notify.id} className="notification-item" style={{
                                            padding: '15px', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: '15px', alignItems: 'flex-start',
                                            backgroundColor: notify.isRead ? '#fff' : '#fcfcfc', transition: 'background 0.2s'
                                        }}>
                                            <div style={{
                                                width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                                backgroundColor: notify.type === 'WARNING' ? '#fff4e5' : notify.type === 'FEEDBACK' ? '#e3f2fd' : '#f3f4f6',
                                                color: notify.type === 'WARNING' ? '#ff9800' : notify.type === 'FEEDBACK' ? '#2196f3' : '#666'
                                            }}>
                                                <div style={{fontSize: '20px'}}>
                                                    {notify.type === 'WARNING' ? '⚠️' : notify.type === 'SYSTEM' ? '⚙️' : '💬'}
                                                </div>
                                            </div>
                                            
                                            <div className="notify-content" style={{ flex: 1 }}>
                                                <p style={{ fontWeight: '600', fontSize: '14px', margin: '0 0 5px 0', color: '#333' }}>
                                                    {notify.title}
                                                </p>
                                                <p style={{ fontSize: '13px', color: '#666', margin: '0 0 8px 0', lineHeight: '1.4' }}>
                                                    {notify.message}
                                                </p>
                                                
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span style={{ fontSize: '11px', color: '#999' }}>
                                                        {formatDistanceToNow(new Date(notify.time), { addSuffix: true, locale: vi })}
                                                    </span>
                                                    
                                                    {notify.link && (
                                                        <Link 
                                                            to={notify.link} 
                                                            onClick={() => setShowNotifyMenu(false)}
                                                            style={{ fontSize: '12px', color: '#2196f3', fontWeight: '600', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                        >
                                                            Xem ngay <i className="ri-arrow-right-line"></i>
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            
                            {notifications.length > 0 && (
                                <div style={{ padding: '10px', textAlign: 'center', borderTop: '1px solid #f0f0f0' }}>
                                    <button 
                                            onClick={handleClearClick} 
                                            style={{ background: 'none', border: 'none', color: '#ff4d4f', cursor: 'pointer', fontSize: '12px' }}
                                    >
                                            Xóa tất cả thông báo
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="dropdown-wrapper">
                    <button className="profile-button" onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifyMenu(false); }}>
                        <div className="avatar"><i className="ri-user-line"></i></div>
                        <div className="user-details">
                            <span className="username">{currentUser.name}</span>
                            <span className="user-role">{currentUser.role}</span>
                        </div>
                        <i className="ri-arrow-down-s-line"></i>
                    </button>
                    {showProfileMenu && (
                        <div className="dropdown-panel profile-panel">
                            <Link to="/profile" className="menu-link"><i className="ri-user-line"></i><span>Hồ sơ cá nhân</span></Link>
                            <Link to="/settings" className="menu-link"><i className="ri-settings-3-line"></i><span>Cài đặt</span></Link>
                            <div className="menu-divider"></div>
                            <Link to="/login" onClick={handleLogout} className="menu-link danger">
                                <i className="ri-logout-box-line"></i><span>Đăng xuất</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {(showProfileMenu || showNotifyMenu) && (
                <div className="dropdown-overlay" onClick={() => { setShowProfileMenu(false); setShowNotifyMenu(false); }}></div>
            )}

            <ConfirmModal 
                isOpen={showConfirmModal}
                toggle={() => setShowConfirmModal(!showConfirmModal)}
                title="Xác nhận xóa"
                message="Bạn có chắc chắn muốn xóa tất cả thông báo không? Hành động này không thể hoàn tác."
                onConfirm={onConfirmClear}
                confirmText="Xóa ngay"
                cancelText="Hủy bỏ"
                variant="danger"
            />
        </header>
    );
};

export default Header;