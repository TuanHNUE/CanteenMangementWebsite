
const mockIngredients = [
    { id: 'ing-1', code: 'ING001', name: 'Thịt heo', uomId: 'uom-1', price: 120000, quantity: 50, category: 'thit', notes: 'Thịt ba rọi tươi' },
    { id: 'ing-2', code: 'ING002', name: 'Cà chua', uomId: 'uom-1', price: 15000, quantity: 100, category: 'rau-cu', notes: 'Cà chua bi' },
    { id: 'ing-3', code: 'ING003', name: 'Gạo tẻ', uomId: 'uom-1', price: 18000, quantity: 200, category: 'luong-thuc', notes: 'Gạo ST25' },
    { id: 'ing-4', code: 'ING004', name: 'Cá basa', uomId: 'uom-1', price: 85000, quantity: 30, category: 'hai-san', notes: 'Cá basa phi lê' },
    { id: 'ing-5', code: 'ING005', name: 'Nước mắm', uomId: 'uom-3', price: 45000, quantity: 20, category: 'gia-vi', notes: 'Nước mắm Phú Quốc' },
    { id: 'ing-6', code: 'ING006', name: 'Rau xanh', uomId: 'uom-1', price: 12000, quantity: 80, category: 'rau-cu', notes: 'Rau cải xanh' },
    { id: 'ing-7', code: 'ING007', name: 'Trứng gà', uomId: 'uom-6', price: 3500, quantity: 500, category: 'khac', notes: 'Trứng gà công nghiệp' },
    { id: 'ing-8', code: 'ING008', name: 'Hành tây', uomId: 'uom-1', price: 22000, quantity: 60, category: 'rau-cu', notes: 'Hành tây tím' },
    { id: 'ing-9', code: 'ING009', name: 'Tỏi', uomId: 'uom-1', price: 35000, quantity: 40, category: 'gia-vi', notes: 'Tỏi lý sơn' },
    { id: 'ing-10', code: 'ING010', name: 'Dầu ăn', uomId: 'uom-3', price: 42000, quantity: 25, category: 'gia-vi', notes: 'Dầu đậu nành' },
    { id: 'ing-11', code: 'ING011', name: 'Bí đỏ', uomId: 'uom-1', price: 15000, quantity: 70, category: 'rau-cu', notes: 'Bí đỏ hồ lô' },
    { id: 'ing-12', code: 'ING012', name: 'Xà lách', uomId: 'uom-1', price: 25000, quantity: 90, category: 'rau-cu', notes: 'Xà lách Đà Lạt' },
    { id: 'ing-13', code: 'ING013', name: 'Hạt sen', uomId: 'uom-1', price: 150000, quantity: 15, category: 'khac', notes: 'Hạt sen tươi' },
    { id: 'ing-14', code: 'ING014', name: 'Xúc xích', uomId: 'uom-1', price: 100000, quantity: 45, category: 'thit', notes: 'Xúc xích Đức' },
    { id: 'ing-15', code: 'ING015', name: 'Khoai tây', uomId: 'uom-1', price: 20000, quantity: 150, category: 'rau-cu', notes: 'Khoai tây Đà Lạt' },
    { id: 'ing-16', code: 'ING016', name: 'Tôm hùm', uomId: 'uom-1', price: 450000, quantity: 10, category: 'hai-san', notes: 'Tôm hùm Alaska' },
    { id: 'ing-17', code: 'ING017', name: 'Thịt bò', uomId: 'uom-1', price: 250000, quantity: 35, category: 'thit', notes: 'Thịt bò Mỹ' },
    { id: 'ing-18', code: 'ING018', name: 'Cá hồi', uomId: 'uom-1', price: 350000, quantity: 20, category: 'hai-san', notes: 'Cá hồi Nauy' },
    { id: 'ing-19', code: 'ING019', name: 'Thịt gà', uomId: 'uom-1', price: 70000, quantity: 75, category: 'thit', notes: 'Gà ta thả vườn' },
    { id: 'ing-20', code: 'ING020', name: 'Sườn heo', uomId: 'uom-1', price: 130000, quantity: 40, category: 'thit', notes: 'Sườn non' },
    { id: 'ing-21', code: 'ING021', name: 'Cải thảo', uomId: 'uom-1', price: 18000, quantity: 85, category: 'rau-cu', notes: 'Cải thảo Đà Lạt' },
    { id: 'ing-22', code: 'ING022', name: 'Nấm hương', uomId: 'uom-2', price: 80000, quantity: 30, category: 'rau-cu', notes: 'Nấm hương khô' },
    { id: 'ing-23', code: 'ING023', name: 'Tôm sú', uomId: 'uom-1', price: 280000, quantity: 25, category: 'hai-san', notes: 'Tôm sú tươi' },
    { id: 'ing-24', code: 'ING024', name: 'Mực ống', uomId: 'uom-1', price: 120000, quantity: 28, category: 'hai-san', notes: 'Mực ống tươi' },
    { id: 'ing-25', code: 'ING025', name: 'Bơ', uomId: 'uom-2', price: 60000, quantity: 50, category: 'khac', notes: 'Bơ lạt Anchor' },
    { id: 'ing-26', code: 'ING026', name: 'Sữa tươi', uomId: 'uom-3', price: 35000, quantity: 40, category: 'khac', notes: 'Sữa tươi Vinamilk' },
    { id: 'ing-27', code: 'ING027', name: 'Phô mai', uomId: 'uom-2', price: 75000, quantity: 35, category: 'khac', notes: 'Phô mai Cheddar' },
    { id: 'ing-28', code: 'ING028', name: 'Bột mì', uomId: 'uom-1', price: 22000, quantity: 120, category: 'luong-thuc', notes: 'Bột mì đa dụng' },
    { id: 'ing-29', code: 'ING029', name: 'Đường trắng', uomId: 'uom-1', price: 19000, quantity: 100, category: 'gia-vi', notes: 'Đường tinh luyện' },
    { id: 'ing-30', code: 'ING030', name: 'Muối', uomId: 'uom-1', price: 8000, quantity: 150, category: 'gia-vi', notes: 'Muối biển I-ốt' },
    { id: 'ing-31', code: 'ING031', name: 'Hạt tiêu', uomId: 'uom-2', price: 120000, quantity: 20, category: 'gia-vi', notes: 'Hạt tiêu đen' },
    { id: 'ing-32', code: 'ING032', name: 'Ớt hiểm', uomId: 'uom-2', price: 45000, quantity: 35, category: 'gia-vi', notes: 'Ớt hiểm Tây Nguyên' },
];

let ingredients = [...mockIngredients];
let nextId = 33;

let shouldFailNextRequest = false;

const simulateLatency = (min = 300, max = 800) => {
    return new Promise((resolve) => {
        const delay = Math.random() * (max - min) + min;
        setTimeout(resolve, delay);
    });
};

const ingredientMockService = {
    list: async ({ page = 1, limit = 10, q = '' } = {}) => {
        await simulateLatency();

        if (shouldFailNextRequest) {
            shouldFailNextRequest = false;
            throw new Error('Failed to fetch ingredients. Please try again.');
        }

        let filtered = ingredients;
        if (q) {
            const query = q.toLowerCase().trim();
            filtered = ingredients.filter(ing =>
                ing.code.toLowerCase().includes(query) ||
                ing.name.toLowerCase().includes(query)
            );
        }

        const total = filtered.length;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const data = filtered.slice(startIndex, endIndex);

        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    },

    getById: async (id) => {
        await simulateLatency(200, 300);

        const ingredient = ingredients.find(i => i.id === id);
        if (!ingredient) {
            throw new Error('Ingredient not found');
        }

        return { ...ingredient };
    },

    create: async (payload) => {
        await simulateLatency(400, 700);

        if (shouldFailNextRequest) {
            shouldFailNextRequest = false;
            throw new Error('Failed to create ingredient. Please try again.');
        }

        const codeExists = ingredients.some(i =>
            i.code.toUpperCase() === payload.code.toUpperCase()
        );
        if (codeExists) {
            throw new Error('Ingredient code already exists');
        }

        const newIngredient = {
            id: `ing-${nextId++}`,
            code: payload.code.toUpperCase(),
            name: payload.name,
            uomId: payload.uomId,
            price: payload.price,
            quantity: payload.quantity || 0,
            category: payload.category || '',
            notes: payload.notes || '',
            createdAt: new Date().toISOString()
        };

        ingredients.push(newIngredient);
        return newIngredient;
    },

    update: async (id, payload) => {
        await simulateLatency(400, 700);

        const index = ingredients.findIndex(i => i.id === id);
        if (index === -1) {
            throw new Error('Ingredient not found');
        }

        const codeExists = ingredients.some(i =>
            i.id !== id && i.code.toUpperCase() === payload.code.toUpperCase()
        );
        if (codeExists) {
            throw new Error('Ingredient code already exists');
        }

        ingredients[index] = {
            ...ingredients[index],
            code: payload.code.toUpperCase(),
            name: payload.name,
            uomId: payload.uomId,
            price: payload.price,
            quantity: payload.quantity !== undefined ? payload.quantity : ingredients[index].quantity,
            category: payload.category || '',
            notes: payload.notes || '',
            updatedAt: new Date().toISOString()
        };

        return ingredients[index];
    },

    remove: async (id) => {
        await simulateLatency(300, 500);

        const index = ingredients.findIndex(i => i.id === id);
        if (index === -1) {
            throw new Error('Ingredient not found');
        }

        ingredients.splice(index, 1);
        return { success: true };
    },

    getIngredientDisplay: (ingredient, uom) => {
        return {
            id: ingredient.id,
            code: ingredient.code,
            name: ingredient.name,
            uom: uom ? {
                id: uom.id,
                code: uom.code,
                name: uom.name
            } : null,
            price: ingredient.price,
            category: ingredient.category,
            notes: ingredient.notes
        };
    },

    toggleErrorMode: () => {
        shouldFailNextRequest = !shouldFailNextRequest;
        return shouldFailNextRequest;
    },

    resetData: () => {
        ingredients = [...mockIngredients];
        nextId = 33;
        shouldFailNextRequest = false;
    }
};

export default ingredientMockService;
