import { useEffect, useState } from 'react';
import configService from '../../services/configService';
import { useToast } from '../../components/Common/ToastNotification';

const toHHmm = (time) => {
    if (!time) return '';
    const d = new Date(time);
    return d.toISOString().slice(11, 16);
};

const inputStyle = {
    height: 40,
    padding: '6px 12px',
    borderRadius: 8,
    border: '1px solid #ced4da',
    fontSize: 14,
    outline: 'none',
};

const labelStyle = {
    fontSize: 13,
    color: '#6c757d',
    marginBottom: 4,
};

const Config = () => {
    const [organizations, setOrganizations] = useState([]);
    const [selectedOrg, setSelectedOrg] = useState(null);
    const [settings, setSettings] = useState({
        maxMealPricePerDay: '',
        allowedBookingDaysInAdvance: '',
        canBookingOnWeekend: false,
        staffBookingDeadlineTime: '',
        managerBookingDeadlineTime: '',
    });
    const [loading, setLoading] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [isAdmin, setIsAdmin] = useState(false);

    const { toast } = useToast();


    useEffect(() => {
        const onResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    // Tải danh sách tổ chức
    useEffect(() => {
        const fetchOrgs = async () => {
            try {
                const authUser = localStorage.getItem('authUser');
                const user = authUser ? JSON.parse(authUser) : null;
                const adminStatus = user?.role === 'ADMIN';
                setIsAdmin(adminStatus);

                let orgs = [];
                let myOrg = null;

                try {
                    const myOrgRes = await configService.getMyOrg();
                    myOrg = myOrgRes?.data;
                } catch (e) {
                    console.error("Error fetching my org", e);
                }

                if (adminStatus) {
                    const res = await configService.getAllOrgs();
                    orgs = res?.data || [];
                } else {
                    orgs = myOrg ? [myOrg] : [];
                }

                setOrganizations(orgs);

                if (myOrg) {
                    handleSelectOrg(myOrg);
                } else if (orgs.length > 0) {
                    handleSelectOrg(orgs[0]);
                }
            } catch (err) {
                console.error(err);
                toast.error('Không tải được thông tin tổ chức');
            }
        };
        fetchOrgs();
    }, []);

    const handleSelectOrg = async (org) => {
        setSelectedOrg(org);
        try {
            const res = await configService.getMealPriceConfig(org.id);
            const data = res?.data || {};
            setSettings({
                maxMealPricePerDay: data.maxMealPricePerDay ?? '',
                allowedBookingDaysInAdvance: data.allowedBookingDaysInAdvance ?? 7,
                canBookingOnWeekend: data.canBookingOnWeekend ?? false,
                staffBookingDeadlineTime: data.staffBookingDeadlineTime ?? '16:00',
                managerBookingDeadlineTime: data.managerBookingDeadlineTime ?? '09:00',
            });
        } catch (err) {
            console.error(err);
            toast.error(`Lỗi tải cấu hình của ${org.name}`);
        }
    };

    const handleSettingChange = (field, value) => {
        setSettings(prev => ({ ...prev, [field]: value }));
    };

    const handleNumericKeyPress = (e) => {
        
        const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'];
        if (!/[0-9]/.test(e.key) && !allowedKeys.includes(e.key)) {
            e.preventDefault();
        }
    };

    const handleSubmitSettings = async () => {
        if (!selectedOrg) return;

        
        if (!settings.maxMealPricePerDay || isNaN(settings.maxMealPricePerDay)) {
            toast.warning('Giá suất ăn phải là số hợp lệ');
            return;
        }

        if (!settings.allowedBookingDaysInAdvance || isNaN(settings.allowedBookingDaysInAdvance)) {
            toast.warning('Số ngày đặt trước phải là số hợp lệ');
            return;
        }

        if (Number(settings.allowedBookingDaysInAdvance) < 0) {
            toast.warning('Số ngày đặt trước không được là số âm');
            return;
        }

        try {
            setLoading(true);
            const payload = {
                ...settings,
                maxMealPricePerDay: Number(settings.maxMealPricePerDay),
                allowedBookingDaysInAdvance: Number(settings.allowedBookingDaysInAdvance),
            };

            await configService.updateMealPriceConfig(selectedOrg.id, payload);
            toast.success(`Cập nhật cấu hình cho ${selectedOrg.name} thành công`);
        } catch (err) {
            console.error(err);
            toast.error('Lỗi cập nhật cấu hình');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="config-page" style={{ padding: 24, background: '#f8fafc', minHeight: '100vh' }}>
            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 24, maxWidth: 1200, margin: '0 auto' }}>

               
                {isAdmin && (
                    <div className="card shadow-sm" style={{ width: isMobile ? '100%' : 320, padding: 24, borderRadius: 16, border: 'none', background: 'white' }}>
                        <h5 style={{ marginBottom: 20, fontWeight: 700, color: '#1e293b' }}>
                            <i className="ri-building-line me-2"></i>Tổ chức
                        </h5>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {organizations.map(org => (
                                <div
                                    key={org.id}
                                    onClick={() => handleSelectOrg(org)}
                                    style={{
                                        padding: '12px 16px',
                                        borderRadius: 12,
                                        cursor: 'pointer',
                                        backgroundColor: selectedOrg?.id === org.id ? '#eff6ff' : '#f8fafc',
                                        border: `1px solid ${selectedOrg?.id === org.id ? '#3b82f6' : 'transparent'}`,
                                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12
                                    }}
                                >
                                    <div style={{
                                        width: 8, height: 8, borderRadius: '50%',
                                        backgroundColor: selectedOrg?.id === org.id ? '#3b82f6' : '#cbd5e1'
                                    }}></div>
                                    <span style={{
                                        fontWeight: selectedOrg?.id === org.id ? 600 : 500,
                                        color: selectedOrg?.id === org.id ? '#1e40af' : '#475569',
                                        fontSize: 14
                                    }}>{org.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}


                <div style={{ flex: 1 }}>
                    {selectedOrg ? (
                        <div className="card shadow-sm" style={{ padding: 32, borderRadius: 16, border: 'none', background: 'white' }}>
                            <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 20, marginBottom: 24 }}>
                                <h3 style={{ margin: 0, fontWeight: 800, color: '#1e293b' }}>Cấu hình: {selectedOrg.name}</h3>
                                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 14 }}>Thiết lập các quy tắc và định mức đặt suất ăn</p>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 24 }}>


                                <div>
                                    <label style={labelStyle}>Giá tối đa / suất ăn (VNĐ)</label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={settings.maxMealPricePerDay}
                                        onKeyDown={handleNumericKeyPress}
                                        onChange={(e) => handleSettingChange('maxMealPricePerDay', e.target.value)}
                                        placeholder="VD: 35000"
                                        style={{ ...inputStyle, width: '100%' }}
                                    />
                                </div>


                                <div>
                                    <label style={labelStyle}>Cho phép đặt trước tối đa (Ngày)</label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={settings.allowedBookingDaysInAdvance}
                                        onKeyDown={handleNumericKeyPress}
                                        onChange={(e) => handleSettingChange('allowedBookingDaysInAdvance', e.target.value)}
                                        placeholder="VD: 7"
                                        style={{ ...inputStyle, width: '100%' }}
                                    />
                                </div>


                                <div>
                                    <label style={labelStyle}>Hạn chốt cho Nhân viên (Ngày hôm trước)</label>
                                    <input
                                        type="time"
                                        value={settings.staffBookingDeadlineTime}
                                        onChange={(e) => handleSettingChange('staffBookingDeadlineTime', e.target.value)}
                                        style={{ ...inputStyle, width: '100%' }}
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Hạn chốt cho Quản lý (Ngày hiện tại)</label>
                                    <input
                                        type="time"
                                        value={settings.managerBookingDeadlineTime}
                                        onChange={(e) => handleSettingChange('managerBookingDeadlineTime', e.target.value)}
                                        style={{ ...inputStyle, width: '100%' }}
                                    />
                                </div>


                                <div style={{ gridColumn: isMobile ? 'auto' : '1 / -1' }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12,
                                        padding: '16px 20px',
                                        backgroundColor: '#f8fafc',
                                        borderRadius: 12,
                                        border: '1px solid #e2e8f0'
                                    }}>
                                        <input
                                            type="checkbox"
                                            id="weekend-booking"
                                            checked={settings.canBookingOnWeekend}
                                            onChange={(e) => handleSettingChange('canBookingOnWeekend', e.target.checked)}
                                            style={{ width: 20, height: 20, cursor: 'pointer' }}
                                        />
                                        <label htmlFor="weekend-booking" style={{ margin: 0, fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                                            Cho phép đặt suất vào Thứ 7 / Chủ nhật
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: 32 }}>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleSubmitSettings}
                                    disabled={loading}
                                    style={{
                                        height: 48,
                                        padding: '0 32px',
                                        borderRadius: 12,
                                        fontWeight: 600,
                                        fontSize: 16,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)'
                                    }}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" />
                                            Đang lưu...
                                        </>
                                    ) : (
                                        <>
                                            <i className="ri-save-line"></i> Lưu tất cả cấu hình
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="d-flex flex-column align-items-center justify-content-center" style={{ height: 400, opacity: 0.6 }}>
                            <i className="ri-cursor-line" style={{ fontSize: 48, marginBottom: 16 }}></i>
                            <p>Chọn một tổ chức để bắt đầu cấu hình</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Config;

