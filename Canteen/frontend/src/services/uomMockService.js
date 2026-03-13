const mockUOMs = [
    { id: 'uom-1', code: 'KG', name: 'Kilogram' },
    { id: 'uom-2', code: 'G', name: 'Gram' },
    { id: 'uom-3', code: 'L', name: 'Liter' },
    { id: 'uom-4', code: 'ML', name: 'Milliliter' },
    { id: 'uom-5', code: 'BOX', name: 'Box' },
    { id: 'uom-6', code: 'PIECE', name: 'Piece' },
    { id: 'uom-7', code: 'UNIT', name: 'Unit' },
    { id: 'uom-8', code: 'BAG', name: 'Bag' },
];

let uoms = [...mockUOMs];
let nextId = 9;


let shouldFailNextRequest = false;

const simulateLatency = (min = 300, max = 500) => {
    return new Promise((resolve) => {
        const delay = Math.random() * (max - min) + min;
        setTimeout(resolve, delay);
    });
};

const uomMockService = {
    list: async () => {
        await simulateLatency();

        if (shouldFailNextRequest) {
            shouldFailNextRequest = false;
            throw new Error('Failed to fetch UOMs. Please try again.');
        }

        return [...uoms];
    },

    getById: async (id) => {
        await simulateLatency(200, 300);

        const uom = uoms.find(u => u.id === id);
        if (!uom) {
            throw new Error('UOM not found');
        }

        return { ...uom };
    },

    create: async (payload) => {
        await simulateLatency(400, 600);

        if (shouldFailNextRequest) {
            shouldFailNextRequest = false;
            throw new Error('Failed to create UOM. Please try again.');
        }

        const codeExists = uoms.some(u => u.code.toUpperCase() === payload.code.toUpperCase());
        if (codeExists) {
            throw new Error('UOM code already exists');
        }

        const newUOM = {
            id: `uom-${nextId++}`,
            code: payload.code.toUpperCase(),
            name: payload.name,
            createdAt: new Date().toISOString()
        };

        uoms.push(newUOM);
        return newUOM;
    },

    update: async (id, payload) => {
        await simulateLatency(400, 600);

        const index = uoms.findIndex(u => u.id === id);
        if (index === -1) {
            throw new Error('UOM not found');
        }

        const codeExists = uoms.some(u =>
            u.id !== id && u.code.toUpperCase() === payload.code.toUpperCase()
        );
        if (codeExists) {
            throw new Error('UOM code already exists');
        }

        uoms[index] = {
            ...uoms[index],
            code: payload.code.toUpperCase(),
            name: payload.name,
            updatedAt: new Date().toISOString()
        };

        return uoms[index];
    },

    remove: async (id) => {
        await simulateLatency(300, 400);

        const index = uoms.findIndex(u => u.id === id);
        if (index === -1) {
            throw new Error('UOM not found');
        }

        uoms.splice(index, 1);
        return { success: true };
    },

    toggleErrorMode: () => {
        shouldFailNextRequest = !shouldFailNextRequest;
        return shouldFailNextRequest;
    },

    resetData: () => {
        uoms = [...mockUOMs];
        nextId = 9;
        shouldFailNextRequest = false;
    }
};

export default uomMockService;
