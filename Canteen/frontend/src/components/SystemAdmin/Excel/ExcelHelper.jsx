import * as XLSX from 'xlsx';

export const exportMembersToCSV = (members, nodeName = 'Danh_sach') => {
    if (!members || members.length === 0) {
        return { success: false, message: 'Không có dữ liệu để xuất!' };
    }

    const exportData = members.map(member => ({
        'Mã nhân viên': member.employeeCode || member.code,
        'Tên nhân viên': member.name,
        'Email': member.email,
        'Giới tính': member.gender,
        'Chức danh': member.title,
        'Chức vụ': member.position,
        'Bộ phận': member.department,
        'Điện thoại': member.phone,
        'Địa chỉ': member.address,
        'Trạng thái': member.status === 'active' ? 'Đang hoạt động' :
            member.status === 'warning' ? 'Chưa kích hoạt' : 'Ngừng hoạt động'
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);
    XLSX.utils.book_append_sheet(wb, ws, "Danh sách");
    const fileName = `Export_${nodeName}_${new Date().toISOString().slice(0, 10)}.csv`;
    XLSX.writeFile(wb, fileName, { bookType: "csv" });

    return { success: true, message: 'Xuất file CSV thành công!' };
};

export const downloadSampleCSV = () => {
    const sampleData = [
        {
            'Mã nhân viên': 'NVTEST',
            'Tên nhân viên': 'Nguyễn Văn TEST',
            'Email': 'a.nguyen@demo.com',
            'Giới tính': 'Male',
            'Chức danh': 'Nhân viên',
            'Chức vụ': 'EMPLOYEE',
            'Bộ phận': 'N/A',
            'Điện thoại': '0901234567',
            'Địa chỉ': 'Hà Nội',
            'Trạng thái': 'Đang hoạt động'
        }
    ];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(sampleData);
    XLSX.utils.book_append_sheet(wb, ws, "Mau_Nhap_Lieu");
    XLSX.writeFile(wb, "Mau_Nhap_Thanh_Vien.csv", { bookType: "csv" });
    return { success: true };
};

export const parseImportFile = (file, existingMembers = []) => {
    return new Promise((resolve, reject) => {
        if (!file) {
            reject('No file provided');
            return;
        }

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);

                if (data.length === 0) {
                    resolve({ success: false, message: 'File không có dữ liệu!' });
                    return;
                }

                const existingCodes = new Set(existingMembers.map(m => m.code?.toLowerCase()));
                const existingEmails = new Set(existingMembers.map(m => m.email?.toLowerCase()));

                const preview = data.map((row, index) => {
                    const code = row['Mã nhân viên'] || '';
                    const email = row['Email'] || '';
                    const name = row['Tên nhân viên'] || '';

                    let error = null;
                    if (!code) error = 'Thiếu mã nhân viên';
                    else if (existingCodes.has(code.toLowerCase())) error = 'Trùng mã nhân viên';
                    else if (email && existingEmails.has(email.toLowerCase())) error = 'Trùng Email';

                    return {
                        id: `temp_${index}`,
                        code,
                        name,
                        email,
                        gender: row['Giới tính'] || 'Male',
                        title: row['Chức danh'] || '',
                        position: row['Chức vụ'] || '',
                        department: row['Bộ phận'] || '',
                        phone: row['Điện thoại'] || '',
                        address: row['Địa chỉ'] || '',
                        status: row['Trạng thái'] === 'Đang hoạt động' ? 'active' :
                            row['Trạng thái'] === 'Chưa kích hoạt' ? 'warning' : 'inactive',
                        isValid: !error,
                        error
                    };
                });

                resolve({ success: true, data: preview });
            } catch (error) {
                console.error("Parse Error:", error);
                resolve({ success: false, message: 'Lỗi đọc file: ' + error.message });
            }
        };
        reader.readAsBinaryString(file);
    });
};

/**
 * Export payment transactions to Excel
 * @param {Array} transactions - Array of transaction objects
 * @param {string} filename - Custom filename (optional)
 * @returns {object} Result with success/failure message
 */
export const exportTransactionsToExcel = (transactions, filename = '') => {
    if (!transactions || transactions.length === 0) {
        return { success: false, message: 'Không có dữ liệu để xuất!' };
    }

    const exportData = transactions.map((txn, index) => ({
        'STT': index + 1,
        'Email': txn.email || '--',
        'Tên nhân viên': txn.fullName || '--',
        'Mã nhân viên': txn.employeeCode || '--',
        'Số ngày đăng ký': txn.registrationDays || '--',
        'Số suất ăn': txn.mealCount || '--',
        'Tổng tiền': txn.amount || 0,
        'Trạng thái': txn.status === 'PENDING' ? 'Chờ duyệt' :
            txn.status === 'SUCCESS' ? 'Thành công' :
                txn.status === 'FAILED' ? 'Từ chối' : txn.status,
        'Mô tả': txn.description || '',
        'Ghi chú admin': txn.adminNote || '',
        'Ngày tạo': txn.createdAt ? new Date(txn.createdAt).toLocaleString('vi-VN') : '',
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    // Set column widths for better readability
    const wscols = [
        { wch: 5 },  // STT
        { wch: 30 }, // Email
        { wch: 25 }, // Tên nhân viên
        { wch: 15 }, // Mã nhân viên
        { wch: 15 }, // Số ngày đăng ký
        { wch: 12 }, // Số suất ăn
        { wch: 15 }, // Tổng tiền
        { wch: 15 }, // Trạng thái
        { wch: 30 }, // Mô tả
        { wch: 30 }, // Ghi chú admin
        { wch: 20 }, // Ngày tạo
    ];
    ws['!cols'] = wscols;

    XLSX.utils.book_append_sheet(wb, ws, "Giao dịch");

    const defaultFilename = `quan_ly_thanh_toan_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;
    const finalFilename = filename || defaultFilename;

    XLSX.writeFile(wb, `${finalFilename}.xlsx`);

    return { success: true, message: 'Xuất file Excel thành công!' };
};

