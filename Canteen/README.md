# CanteenBooking System

Hệ thống quản lý Canteen và đăng ký tài nguyên nội bộ (phòng họp, xe) dành cho doanh nghiệp quy mô vừa và lớn. Hỗ trợ quản lý suất ăn, nguyên vật liệu, đặt phòng họp và điều phối xe nội bộ.

## Môi Trường và Công Nghệ

### Backend
- **Ngôn ngữ**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: PostgreSQL với Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod
- **Security**: bcryptjs cho hashing mật khẩu, CORS

### Frontend
- **Framework**: React 19 với Vite
- **State Management**: Redux Toolkit
- **UI Library**: Bootstrap 5, Reactstrap
- **Styling**: SCSS/Sass
- **HTTP Client**: Axios
- **Form Handling**: Formik với Yup validation
- **Routing**: React Router DOM

### Database
- **Provider**: PostgreSQL
- **ORM**: Prisma Client
- **Migration**: Prisma Migrate
- **Seeding**: Custom seed script

## Yêu Cầu Hệ Thống

- **Node.js**: >= 18.0.0
- **PostgreSQL**: >= 14.0
- **npm**: >= 8.0.0
- **Visual Studio 2022**: Với TFS integration để quản lý source code

## Cài Đặt và Cấu Hình

### 1. Get Source Code từ TFS

1. Mở Visual Studio 2022
2. Trong Team Explorer, chọn "Connect to Project"
3. Nhập URL của TFS server và kết nối đến project CanteenBooking
4. Tạo hoặc chọn workspace và map đến thư mục local (ví dụ: `C:\Users\lenovo\OneDrive\Desktop\Thực tập\CanteenBooking`)
5. Trong Source Control Explorer, chọn "Get Latest Version" để tải source code

### 2. Cấu Hình Backend

#### Cài Đặt Dependencies
```bash
cd backend
npm install
```

#### Cấu Hình Môi Trường
Tạo file `.env` trong thư mục `backend/` với nội dung sau:
```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/canteen_db
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development
```

**Lưu ý**:
- Thay `username` và `password` bằng thông tin đăng nhập PostgreSQL của bạn
- `canteen_db` là tên database (cần tạo trước trong PostgreSQL)
- `JWT_SECRET` nên là một chuỗi ngẫu nhiên mạnh cho bảo mật

#### Cấu Hình Database
1. Đảm bảo PostgreSQL đang chạy
2. Tạo database:
```sql
CREATE DATABASE canteen_db;
```
3. Chạy migration:
```bash
npx prisma migrate dev
```
4. Seed dữ liệu mẫu:
```bash
npx prisma db seed
```

### 3. Cấu Hình Frontend

#### Cài Đặt Dependencies
```bash
cd frontend
npm install
```

#### Cấu Hình Môi Trường (tùy chọn)
Frontend sử dụng Vite, có thể cấu hình qua file `vite.config.js` hoặc biến môi trường nếu cần.

## Chạy Dự Án

### Chạy Backend
```bash
cd backend
npm run start  # Development mode với auto-reload (--watch)
```
Backend sẽ chạy tại: `http://localhost:5000`

### Chạy Frontend
```bash
cd frontend
npm run dev
```
Frontend sẽ chạy tại: `http://localhost:5173`

### Build Frontend cho Production
```bash
cd frontend
npm run build
npm run preview  # Preview build
```

## Cấu Trúc Dự Án

```
CanteenBooking/
├── backend/
│   ├── index.js                 # Entry point
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   ├── seed.js              # Seed script
│   │   └── migrations/          # Database migrations
│   └── src/
│       ├── config/              # Database connections
│       ├── controller/          # API controllers
│       ├── middleware/          # Auth, RBAC middleware
│       ├── model/               # Data models
│       ├── router/              # API routes
│       └── validation/          # Input validation schemas
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/                  # Static assets
│   └── src/
│       ├── App.jsx              # Main app component
│       ├── main.jsx             # Entry point
│       ├── components/          # React components
│       │   ├── BookingRooms/    # Room booking components
│       │   ├── BookingVehicles/ # Vehicle booking components
│       │   ├── Common/          # Shared components
│       │   └── SystemAdmin/     # Admin components
│       ├── layouts/             # Layout components
│       ├── pages/               # Page components
│       ├── routes/              # Routing configuration
│       ├── services/            # API services
│       ├── slices/              # Redux slices
│       └── store/               # Redux store
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký (nếu có)
- `GET /api/auth/me` - Thông tin user hiện tại

### Ingredients
- `GET /api/ingredients` - Lấy danh sách nguyên liệu
- `POST /api/ingredients` - Tạo nguyên liệu mới
- `PUT /api/ingredients/:id` - Cập nhật nguyên liệu
- `DELETE /api/ingredients/:id` - Xóa nguyên liệu

*(Các endpoint khác sẽ được cập nhật sau)*

## Tài Khoản Demo

### Admin
- **Email**: admin@demo.com
- **Password**: 123456
- **Quyền**: Administrator

### Nhân Viên
- **Email**: employee@demo.com
- **Password**: 123456
- **Quyền**: Employee

## Scripts Hữu Ích

### Backend
```bash
npm run start        # Chạy development server với auto-reload
npx prisma studio    # Mở Prisma Studio (GUI database)
npx prisma migrate dev  # Chạy migration
npx prisma db seed   # Seed database
```

### Frontend
```bash
npm run dev          # Chạy development server
npm run build        # Build cho production
npm run preview      # Preview build
npm run lint         # Chạy ESLint
```

## Phát Triển và Đóng Góp

Dự án sử dụng TFS (Team Foundation Server) để quản lý mã nguồn thông qua Visual Studio 2022.

### Hướng Dẫn Cơ Bản với TFS/TFVC:

1. **Kết nối với TFS Server**:
   - Mở Visual Studio 2022
   - Chọn "Team Explorer" > "Connect to Project"
   - Nhập URL của TFS server và kết nối đến project

2. **Tạo Workspace**:
   - Trong Team Explorer, chọn "Workspaces" > "Add"
   - Tạo workspace mới và map đến thư mục local

3. **Get Latest Version**:
   - Trong Source Control Explorer, chọn "Get Latest Version" để đồng bộ code mới nhất

4. **Thực Hiện Thay Đổi**:
   - Check out các file cần chỉnh sửa
   - Thực hiện thay đổi code
   - Test và đảm bảo code hoạt động

5. **Check In Changes**:
   - Trong Pending Changes, thêm comment mô tả thay đổi
   - Chọn "Check In" để commit và push lên server

6. **Code Review (nếu có)**:
   - Sử dụng Azure DevOps để tạo Pull Request hoặc Shelveset nếu cần review

**Lưu ý**: Đảm bảo tuân thủ quy trình phát triển của team, bao gồm code review và testing trước khi check in.

## License

ISC License

