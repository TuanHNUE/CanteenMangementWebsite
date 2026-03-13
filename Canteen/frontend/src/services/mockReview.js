// File chứa dữ liệu mẫu (Mock data) cho module Đánh giá
export const statsMock = {
    5: 50,
    4: 25,
    3: 15,
    2: 7,
    1: 3
};

export const reviewsMock = [
    {
        id: 1,
        date: "2026-01-31",
        dish: "Canh chua cá",
        dishes: [
            { name: "Canh chua cá", price: 15000, star: 2 },
            { name: "Cơm trắng", price: 5000, star: 4 },
            { name: "Trà đá", price: 2000, star: 5 }
        ],
        serviceRating: 3,
        cleanRating: 4,
        totalPrice: 22000,
        staff: "Nguyễn Văn A",
        star: 2,
        note: "Cá hơi mặn. Nước dùng chưa được đậm đà lắm, cần thêm một chút chua cay nữa để kích thích vị giác.",
        orgId: "1"
    },
    {
        id: 2,
        date: "2026-01-31",
        dish: "Thịt kho trứng",
        dishes: [
            { name: "Thịt kho trứng", price: 18000, star: 1 },
            { name: "Cơm trắng", price: 5000, star: 3 },
            { name: "Dưa giá", price: 3000, star: 2 }
        ],
        serviceRating: 2,
        cleanRating: 2,
        totalPrice: 26000,
        staff: "Trần Thị B",
        star: 1,
        note: "Thịt chưa chín kỹ, ăn còn hơi dai và có mùi. Đề nghị bếp kiểm tra kỹ thực phẩm trước khi chế biến.",
        orgId: "2"
    },
    {
        id: 3,
        date: "2026-01-30",
        dish: "Cá thu sốt cà",
        dishes: [
            { name: "Cá thu sốt cà", price: 20000, star: 3 },
            { name: "Cơm trắng", price: 5000, star: 5 },
            { name: "Canh bí đỏ", price: 5000, star: 5 }
        ],
        serviceRating: 4,
        cleanRating: 5,
        totalPrice: 30000,
        staff: "Lê Văn C",
        star: 3,
        note: "Cá tươi nhưng hơi nguội. Sốt cà chua hơi nhạt, nếu có thêm hành ngò sẽ ngon hơn.",
        orgId: "1"
    },
    {
        id: 4,
        date: "2026-01-29",
        dish: "Gà kho sả",
        dishes: [
            { name: "Gà kho sả", price: 17000, star: 5 },
            { name: "Cơm trắng", price: 5000, star: 5 },
            { name: "Canh cải", price: 4000, star: 4 }
        ],
        serviceRating: 5,
        cleanRating: 5,
        totalPrice: 26000,
        staff: "Phạm Thị D",
        star: 5,
        note: "Món này rất ngon, gia vị thấm đều. sả thơm lừng, thịt gà mềm dai vừa phải. Rất hài lòng!",
        orgId: "2"
    },
    {
        id: 5,
        date: "2026-01-28",
        dish: "Sườn xào chua ngọt",
        dishes: [
            { name: "Sườn xào chua ngọt", price: 22000, star: 4 },
            { name: "Cơm trắng", price: 5000, star: 4 },
            { name: "Canh chua", price: 5000, star: 3 }
        ],
        serviceRating: 4,
        cleanRating: 4,
        totalPrice: 32000,
        staff: "Hoàng Văn E",
        star: 4,
        note: "Vừa miệng, sườn mềm. Tuy nhiên phần nước sốt hơi nhiều mỡ, nếu thanh hơn một chút sẽ tuyệt vời.",
        orgId: "1"
    },
];
