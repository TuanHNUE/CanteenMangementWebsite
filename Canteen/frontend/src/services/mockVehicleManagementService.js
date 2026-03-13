const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Initialize vehicles from mockVehiclesApi data structure
let vehicles = [
    {
        id: 'VH001',
        vehicle_id: 'VH001',
        vehicle_name: 'Toyota Camry',
        vehicle_plate: '51A-12345',
        vehicle_type: 'Sedan 5 chỗ',
        vehicle_capacity: 5,
        vehicle_status: 'busy',
        vehicle_year: 2022,
        vehicle_color: 'Đen',
        vehicle_fuel_type: 'Xăng',
        last_maintenance: '2024-01-15',
        next_maintenance: '2024-04-15',
        created_at: '2022-01-10T08:00:00',
        updated_at: '2024-01-15T10:00:00'
    },
    {
        id: 'VH002',
        vehicle_id: 'VH002',
        vehicle_name: 'Honda CR-V',
        vehicle_plate: '51B-67890',
        vehicle_type: 'SUV 7 chỗ',
        vehicle_capacity: 7,
        vehicle_status: 'available',
        vehicle_year: 2023,
        vehicle_color: 'Trắng',
        vehicle_fuel_type: 'Dầu',
        last_maintenance: '2024-01-20',
        next_maintenance: '2024-04-20',
        created_at: '2023-01-15T08:00:00',
        updated_at: '2024-01-20T10:00:00'
    },
    {
        id: 'VH003',
        vehicle_id: 'VH003',
        vehicle_name: 'Ford Transit',
        vehicle_plate: '51C-11111',
        vehicle_type: 'Minivan 9 chỗ',
        vehicle_capacity: 9,
        vehicle_status: 'available',
        vehicle_year: 2021,
        vehicle_color: 'Bạc',
        vehicle_fuel_type: 'Dầu',
        last_maintenance: '2024-01-10',
        next_maintenance: '2024-04-10',
        created_at: '2021-06-20T08:00:00',
        updated_at: '2024-01-10T10:00:00'
    },
    {
        id: 'VH004',
        vehicle_id: 'VH004',
        vehicle_name: 'Mercedes E-Class',
        vehicle_plate: '51D-22222',
        vehicle_type: 'Sedan 5 chỗ',
        vehicle_capacity: 5,
        vehicle_status: 'maintenance',
        vehicle_year: 2023,
        vehicle_color: 'Đen',
        vehicle_fuel_type: 'Xăng',
        last_maintenance: '2024-01-25',
        next_maintenance: '2024-04-25',
        created_at: '2023-03-10T08:00:00',
        updated_at: '2024-01-25T10:00:00'
    },
    {
        id: 'VH005',
        vehicle_id: 'VH005',
        vehicle_name: 'Toyota Innova',
        vehicle_plate: '51E-33333',
        vehicle_type: 'SUV 7 chỗ',
        vehicle_capacity: 7,
        vehicle_status: 'available',
        vehicle_year: 2022,
        vehicle_color: 'Xám',
        vehicle_fuel_type: 'Dầu',
        last_maintenance: '2024-01-18',
        next_maintenance: '2024-04-18',
        created_at: '2022-05-15T08:00:00',
        updated_at: '2024-01-18T10:00:00'
    },
    {
        id: 'VH006',
        vehicle_id: 'VH006',
        vehicle_name: 'Hyundai Accent',
        vehicle_plate: '51F-44444',
        vehicle_type: 'Sedan 5 chỗ',
        vehicle_capacity: 5,
        vehicle_status: 'inactive',
        vehicle_year: 2020,
        vehicle_color: 'Trắng',
        vehicle_fuel_type: 'Xăng',
        last_maintenance: '2023-12-10',
        next_maintenance: '2024-03-10',
        created_at: '2020-08-20T08:00:00',
        updated_at: '2024-01-05T10:00:00'
    }
];

// Helper: Get next vehicle ID
const getNextVehicleId = () => {
    const maxId = vehicles.reduce((max, v) => {
        const num = parseInt(v.vehicle_id.replace('VH', ''));
        return num > max ? num : max;
    }, 0);
    return `VH${String(maxId + 1).padStart(3, '0')}`;
};

// ========== VEHICLES CRUD ==========

export const mockVehicleManagementService = {
    // Get all vehicles with optional filters
    async getVehicles({ search = '', status = '', type = '' } = {}) {
        await delay(400);

        let filtered = [...vehicles];

        // Search filter (by plate or name)
        if (search) {
            const searchLower = search.toLowerCase();
            filtered = filtered.filter(v =>
                v.vehicle_plate.toLowerCase().includes(searchLower) ||
                v.vehicle_name.toLowerCase().includes(searchLower)
            );
        }

        // Status filter
        if (status) {
            filtered = filtered.filter(v => v.vehicle_status === status);
        }

        // Type filter
        if (type) {
            filtered = filtered.filter(v => v.vehicle_type === type);
        }

        return {
            success: true,
            data: filtered.sort((a, b) => a.vehicle_id.localeCompare(b.vehicle_id))
        };
    },

    // Get single vehicle by ID
    async getVehicleById(id) {
        await delay(300);
        const vehicle = vehicles.find(v => v.id === id || v.vehicle_id === id);

        if (!vehicle) {
            return { success: false, error: 'Không tìm thấy xe' };
        }

        return { success: true, data: vehicle };
    },

    // Create new vehicle
    async createVehicle(payload) {
        await delay(600);

        // Validation
        if (!payload.vehicle_name || !payload.vehicle_plate || !payload.vehicle_type || !payload.vehicle_capacity) {
            return { success: false, error: 'Vui lòng nhập đầy đủ thông tin bắt buộc' };
        }

        if (payload.vehicle_capacity <= 0) {
            return { success: false, error: 'Số chỗ ngồi phải lớn hơn 0' };
        }

        // Check duplicate plate
        const duplicate = vehicles.find(v =>
            v.vehicle_plate.toUpperCase() === payload.vehicle_plate.toUpperCase()
        );
        if (duplicate) {
            return { success: false, error: 'Biển số xe đã tồn tại' };
        }

        const newId = getNextVehicleId();
        const newVehicle = {
            id: newId,
            vehicle_id: newId,
            vehicle_name: payload.vehicle_name.trim(),
            vehicle_plate: payload.vehicle_plate.toUpperCase().trim(),
            vehicle_type: payload.vehicle_type,
            vehicle_capacity: parseInt(payload.vehicle_capacity),
            vehicle_status: payload.vehicle_status || 'available',
            vehicle_year: payload.vehicle_year ? parseInt(payload.vehicle_year) : null,
            vehicle_color: payload.vehicle_color || '',
            vehicle_fuel_type: payload.vehicle_fuel_type || '',
            last_maintenance: payload.last_maintenance || null,
            next_maintenance: payload.next_maintenance || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        vehicles.push(newVehicle);
        return { success: true, data: newVehicle };
    },

    // Update vehicle
    async updateVehicle(id, payload) {
        await delay(500);

        const index = vehicles.findIndex(v => v.id === id || v.vehicle_id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy xe' };
        }

        // Check duplicate plate if changing
        if (payload.vehicle_plate && payload.vehicle_plate.toUpperCase() !== vehicles[index].vehicle_plate) {
            const duplicate = vehicles.find(v =>
                v.vehicle_plate.toUpperCase() === payload.vehicle_plate.toUpperCase() &&
                v.id !== id
            );
            if (duplicate) {
                return { success: false, error: 'Biển số xe đã tồn tại' };
            }
        }

        vehicles[index] = {
            ...vehicles[index],
            ...payload,
            vehicle_plate: payload.vehicle_plate ? payload.vehicle_plate.toUpperCase().trim() : vehicles[index].vehicle_plate,
            vehicle_capacity: payload.vehicle_capacity ? parseInt(payload.vehicle_capacity) : vehicles[index].vehicle_capacity,
            vehicle_year: payload.vehicle_year ? parseInt(payload.vehicle_year) : vehicles[index].vehicle_year,
            updated_at: new Date().toISOString()
        };

        return { success: true, data: vehicles[index] };
    },

    // Delete vehicle
    async deleteVehicle(id) {
        await delay(500);

        const index = vehicles.findIndex(v => v.id === id || v.vehicle_id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy xe' };
        }

        // Business rule: cannot delete busy vehicles
        if (vehicles[index].vehicle_status === 'busy') {
            return { success: false, error: 'Không thể xóa xe đang bận. Vui lòng chuyển sang trạng thái Inactive.' };
        }

        const deleted = vehicles.splice(index, 1)[0];

        // Also clean up documents
        localStorage.removeItem(`vehicle_documents_${deleted.vehicle_id}`);

        return { success: true, data: deleted };
    },

    // Set vehicle status (active/inactive/maintenance/etc.)
    async setVehicleStatus(id, status) {
        await delay(400);

        const index = vehicles.findIndex(v => v.id === id || v.vehicle_id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy xe' };
        }

        vehicles[index].vehicle_status = status;
        vehicles[index].updated_at = new Date().toISOString();

        return { success: true, data: vehicles[index] };
    },

    // Get all unique vehicle types (for filter dropdown)
    async getVehicleTypes() {
        await delay(200);
        const types = [...new Set(vehicles.map(v => v.vehicle_type))].filter(Boolean);
        return { success: true, data: types };
    }
};

// ========== VEHICLE DOCUMENTS ==========

// Document structure: { id, vehicle_id, doc_name, doc_type, doc_link, expiry_date, created_at }

export const mockVehicleDocumentService = {
    // Get all documents for a vehicle
    async getVehicleDocuments(vehicleId) {
        await delay(300);

        const key = `vehicle_documents_${vehicleId}`;
        const stored = localStorage.getItem(key);
        const documents = stored ? JSON.parse(stored) : [];

        return { success: true, data: documents };
    },

    // Add document to vehicle
    async addVehicleDocument(vehicleId, docPayload) {
        await delay(400);

        if (!docPayload.doc_name || !docPayload.doc_type) {
            return { success: false, error: 'Vui lòng nhập tên và loại giấy tờ' };
        }

        const key = `vehicle_documents_${vehicleId}`;
        const stored = localStorage.getItem(key);
        const documents = stored ? JSON.parse(stored) : [];

        const newDoc = {
            id: `DOC${Date.now()}`,
            vehicle_id: vehicleId,
            doc_name: docPayload.doc_name.trim(),
            doc_type: docPayload.doc_type,
            doc_link: docPayload.doc_link || '',
            expiry_date: docPayload.expiry_date || null,
            created_at: new Date().toISOString()
        };

        documents.push(newDoc);
        localStorage.setItem(key, JSON.stringify(documents));

        return { success: true, data: newDoc };
    },

    // Update document
    async updateVehicleDocument(vehicleId, docId, docPayload) {
        await delay(400);

        const key = `vehicle_documents_${vehicleId}`;
        const stored = localStorage.getItem(key);
        const documents = stored ? JSON.parse(stored) : [];

        const index = documents.findIndex(d => d.id === docId);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy giấy tờ' };
        }

        documents[index] = {
            ...documents[index],
            ...docPayload,
            doc_name: docPayload.doc_name ? docPayload.doc_name.trim() : documents[index].doc_name
        };

        localStorage.setItem(key, JSON.stringify(documents));

        return { success: true, data: documents[index] };
    },

    // Delete document
    async deleteVehicleDocument(vehicleId, docId) {
        await delay(400);

        const key = `vehicle_documents_${vehicleId}`;
        const stored = localStorage.getItem(key);
        const documents = stored ? JSON.parse(stored) : [];

        const index = documents.findIndex(d => d.id === docId);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy giấy tờ' };
        }

        const deleted = documents.splice(index, 1)[0];
        localStorage.setItem(key, JSON.stringify(documents));

        return { success: true, data: deleted };
    }
};

// ========== INITIALIZE SAMPLE DOCUMENTS ==========
// Pre-populate some sample documents with various expiry states for testing
const initializeSampleDocuments = () => {
    const today = new Date();
    const addDays = (days) => {
        const date = new Date(today);
        date.setDate(date.getDate() + days);
        return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    };

    const sampleDocs = {
        // VH001 (Toyota Camry) - Has expired insurance
        'VH001': [
            {
                id: 'DOC001_1',
                vehicle_id: 'VH001',
                doc_name: 'Đăng kiểm 2024',
                doc_type: 'Đăng kiểm',
                doc_link: 'https://drive.google.com/sample1',
                expiry_date: addDays(45), // OK - expires in 45 days
                created_at: '2024-01-10T08:00:00'
            },
            {
                id: 'DOC001_2',
                vehicle_id: 'VH001',
                doc_name: 'Bảo hiểm TNDS',
                doc_type: 'Bảo hiểm',
                doc_link: 'https://drive.google.com/sample2',
                expiry_date: addDays(-3), // EXPIRED - 3 days ago
                created_at: '2024-01-10T08:00:00'
            },
            {
                id: 'DOC001_3',
                vehicle_id: 'VH001',
                doc_name: 'Giấy đăng ký xe',
                doc_type: 'Đăng ký xe',
                doc_link: 'https://drive.google.com/sample3',
                expiry_date: addDays(120), // OK
                created_at: '2024-01-10T08:00:00'
            }
        ],
        // VH002 (Honda CR-V) - Warning: inspection expires in 10 days
        'VH002': [
            {
                id: 'DOC002_1',
                vehicle_id: 'VH002',
                doc_name: 'Đăng kiểm 2024',
                doc_type: 'Đăng kiểm',
                doc_link: '',
                expiry_date: addDays(10), // WARNING - 10 days left
                created_at: '2023-02-15T08:00:00'
            },
            {
                id: 'DOC002_2',
                vehicle_id: 'VH002',
                doc_name: 'Bảo hiểm TNDS',
                doc_type: 'Bảo hiểm',
                doc_link: 'https://drive.google.com/sample4',
                expiry_date: addDays(90), // OK
                created_at: '2023-02-15T08:00:00'
            },
            {
                id: 'DOC002_3',
                vehicle_id: 'VH002',
                doc_name: 'Đăng ký xe',
                doc_type: 'Đăng ký xe',
                doc_link: 'https://drive.google.com/sample5',
                expiry_date: addDays(200), // OK
                created_at: '2023-02-15T08:00:00'
            }
        ],
        // VH003 (Ford Transit) - All OK
        'VH003': [
            {
                id: 'DOC003_1',
                vehicle_id: 'VH003',
                doc_name: 'Đăng kiểm',
                doc_type: 'Đăng kiểm',
                doc_link: 'https://drive.google.com/sample6',
                expiry_date: addDays(180), // OK
                created_at: '2021-07-20T08:00:00'
            },
            {
                id: 'DOC003_2',
                vehicle_id: 'VH003',
                doc_name: 'Bảo hiểm',
                doc_type: 'Bảo hiểm',
                doc_link: 'https://drive.google.com/sample7',
                expiry_date: addDays(150), // OK
                created_at: '2021-07-20T08:00:00'
            },
            {
                id: 'DOC003_3',
                vehicle_id: 'VH003',
                doc_name: 'Đăng ký',
                doc_type: 'Đăng ký xe',
                doc_link: '',
                expiry_date: addDays(365), // OK
                created_at: '2021-07-20T08:00:00'
            }
        ],
        // VH004 (Mercedes) - Missing expiry data for insurance
        'VH004': [
            {
                id: 'DOC004_1',
                vehicle_id: 'VH004',
                doc_name: 'Đăng kiểm',
                doc_type: 'Đăng kiểm',
                doc_link: 'https://drive.google.com/sample8',
                expiry_date: addDays(60), // OK
                created_at: '2023-04-10T08:00:00'
            },
            {
                id: 'DOC004_2',
                vehicle_id: 'VH004',
                doc_name: 'Bảo hiểm TNDS',
                doc_type: 'Bảo hiểm',
                doc_link: '',
                expiry_date: null, // MISSING expiry date
                created_at: '2023-04-10T08:00:00'
            }
            // Missing vehicle registration document
        ],
        // VH005 (Toyota Innova) - Warning: registration expires in 25 days
        'VH005': [
            {
                id: 'DOC005_1',
                vehicle_id: 'VH005',
                doc_name: 'Đăng kiểm 2024',
                doc_type: 'Đăng kiểm',
                doc_link: 'https://drive.google.com/sample9',
                expiry_date: addDays(100), // OK
                created_at: '2022-06-15T08:00:00'
            },
            {
                id: 'DOC005_2',
                vehicle_id: 'VH005',
                doc_name: 'Bảo hiểm',
                doc_type: 'Bảo hiểm',
                doc_link: 'https://drive.google.com/sample10',
                expiry_date: addDays(75), // OK
                created_at: '2022-06-15T08:00:00'
            },
            {
                id: 'DOC005_3',
                vehicle_id: 'VH005',
                doc_name: 'Đăng ký xe',
                doc_type: 'Đăng ký xe',
                doc_link: '',
                expiry_date: addDays(25), // WARNING - 25 days left
                created_at: '2022-06-15T08:00:00'
            }
        ]
        // VH006 (Hyundai Accent) - No documents (inactive vehicle)
    };

    // Initialize localStorage with sample documents
    Object.keys(sampleDocs).forEach(vehicleId => {
        const key = `vehicle_documents_${vehicleId}`;
        // Only initialize if not already set (preserve user data)
        if (!localStorage.getItem(key)) {
            localStorage.setItem(key, JSON.stringify(sampleDocs[vehicleId]));
        }
    });
};

// Initialize on module load
if (typeof window !== 'undefined') {
    initializeSampleDocuments();
}

