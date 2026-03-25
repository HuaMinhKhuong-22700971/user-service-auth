# User & Identity Service

Microservice độc lập dùng để quản lý đăng ký, đăng nhập, xác thực JWT và lấy thông tin người dùng hiện tại cho hệ thống "Quản lý thư viện số cho trường đại học".

## Công nghệ sử dụng

- Node.js
- Express.js
- MySQL
- JWT (`jsonwebtoken`)
- Bcrypt (`bcrypt`)
- `mysql2/promise`
- `express-validator`
- `cors`
- `morgan`
- `dotenv`
- `nodemon`

## Cấu trúc thư mục

```text
user-service/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── authController.js
│   ├── middlewares/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── validateRequest.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── validators/
│   │   └── authValidators.js
│   ├── utils/
│   │   ├── jwt.js
│   │   └── response.js
│   ├── app.js
│   └── server.js
├── database/
│   └── init.sql
├── postman/
│   ├── User-Identity-Service.postman_collection.json
│   └── User-Identity-Service.postman_environment.json
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Chức năng chính

- Đăng ký tài khoản mới
- Đăng nhập và cấp JWT
- Lấy thông tin user hiện tại qua token
- Middleware `verifyToken` để tái sử dụng cho service khác
- Middleware `requireRole` để kiểm tra role
- Health check qua `GET /health`

## Yêu cầu môi trường

- Node.js 18 trở lên
- MySQL 8.x hoặc tương đương

## Hướng dẫn cài đặt

```bash
cd user-service
npm install
```

## Cấu hình biến môi trường

Sao chép file `.env.example` thành `.env`:

```bash
cp .env.example .env
```

Nếu dùng Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Nội dung mẫu:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=db_user
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=1d
BCRYPT_SALT_ROUNDS=10
```

## Cách tạo database

Chạy file SQL trong thư mục `database/init.sql`.

```sql
CREATE DATABASE IF NOT EXISTS db_user;

USE db_user;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'STUDENT') NOT NULL DEFAULT 'STUDENT',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Ví dụ chạy bằng MySQL CLI:

```bash
mysql -u root -p < database/init.sql
```

## Cách chạy project

Chạy ở chế độ development:

```bash
npm run dev
```

Chạy ở chế độ production/local:

```bash
npm start
```

Service mặc định chạy tại:

```text
http://localhost:3001
```

## API endpoints

### 1. Health Check

**GET** `/health`

Response:

```json
{
  "success": true,
  "message": "User & Identity Service is running",
  "data": {
    "service": "user-service",
    "status": "UP"
  }
}
```

### 2. Register

**POST** `/register`

Request body:

```json
{
  "username": "student01",
  "password": "123456",
  "role": "STUDENT"
}
```

Validation:

- `username` là bắt buộc
- `password` là bắt buộc
- `password` tối thiểu 6 ký tự
- `role` chỉ được là `ADMIN` hoặc `STUDENT`
- nếu không truyền `role`, hệ thống mặc định `STUDENT`

Response thành công:

```json
{
  "success": true,
  "message": "Đăng ký tài khoản thành công",
  "data": {
    "id": 1,
    "username": "student01",
    "role": "STUDENT",
    "created_at": "2026-03-25T10:00:00.000Z"
  }
}
```

Response lỗi trùng username:

```json
{
  "success": false,
  "message": "Username đã tồn tại",
  "data": null
}
```

### 3. Login

**POST** `/login`

Request body:

```json
{
  "username": "student01",
  "password": "123456"
}
```

Response thành công:

```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "token": "your.jwt.token",
    "user": {
      "id": 1,
      "username": "student01",
      "role": "STUDENT"
    }
  }
}
```

Response lỗi sai tài khoản hoặc mật khẩu:

```json
{
  "success": false,
  "message": "Sai tài khoản hoặc mật khẩu",
  "data": null
}
```

### 4. Get Profile

**GET** `/profile`

Header:

```text
Authorization: Bearer <token>
```

Response thành công:

```json
{
  "success": true,
  "message": "Lấy thông tin người dùng thành công",
  "data": {
    "id": 1,
    "username": "student01",
    "role": "STUDENT",
    "created_at": "2026-03-25T10:00:00.000Z"
  }
}
```

Response lỗi thiếu token:

```json
{
  "success": false,
  "message": "Thiếu token xác thực",
  "data": null
}
```

## Chuẩn response

Khi thành công:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Khi lỗi:

```json
{
  "success": false,
  "message": "...",
  "data": null
}
```

## HTTP status codes áp dụng

- `200 OK`: lấy dữ liệu thành công
- `201 Created`: tạo mới thành công
- `400 Bad Request`: dữ liệu đầu vào không hợp lệ
- `401 Unauthorized`: thiếu token, token sai, token hết hạn, sai tài khoản mật khẩu
- `404 Not Found`: không tìm thấy user hoặc route
- `409 Conflict`: username đã tồn tại
- `500 Internal Server Error`: lỗi server

## Middleware tái sử dụng

### `verifyToken`

- Đọc token từ header `Authorization`
- Kiểm tra định dạng `Bearer <token>`
- Verify bằng `JWT_SECRET`
- Gán `req.user = decoded` nếu hợp lệ
- Trả `401` nếu không hợp lệ

### `requireRole(role)`

Ví dụ:

```js
const { verifyToken } = require('./middlewares/authMiddleware');
const { requireRole } = require('./middlewares/roleMiddleware');

router.get('/admin-only', verifyToken, requireRole('ADMIN'), (req, res) => {
  return res.json({ message: 'Only admin can access' });
});
```

## Test bằng Postman

Import 2 file trong thư mục `postman/`:

- `User-Identity-Service.postman_collection.json`
- `User-Identity-Service.postman_environment.json`

Collection đã có sẵn các request:

1. Register - Admin
2. Register - Student
3. Register - Duplicate Username
4. Register - Missing Password
5. Login - Admin Success
6. Login - Student Success
7. Login - Wrong Password
8. Login - User Not Found
9. Get Profile - Valid Token
10. Get Profile - Missing Token
11. Get Profile - Invalid Token

Lưu ý:

- Sau khi login admin thành công, token được lưu tự động vào `adminToken`
- Sau khi login student thành công, token được lưu tự động vào `studentToken`
- Request `Get Profile - Valid Token` sử dụng `studentToken` từ environment

## Các lỗi thường gặp

### 1. Không kết nối được MySQL

Nguyên nhân thường gặp:

- Sai `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`
- Chưa tạo database `db_user`
- MySQL server chưa chạy

### 2. Lỗi `jwt malformed` hoặc `invalid token`

Nguyên nhân thường gặp:

- Token không đúng format `Bearer <token>`
- Token đã bị sửa
- `JWT_SECRET` thay đổi sau khi token đã được tạo

### 3. Lỗi `Token đã hết hạn`

Nguyên nhân:

- Giá trị `JWT_EXPIRES_IN` quá ngắn
- Token cũ đã hết hiệu lực

### 4. Lỗi `Username đã tồn tại`

Nguyên nhân:

- Tài khoản đã được tạo trước đó

Giải pháp:

- Dùng username khác để đăng ký

## Ghi chú triển khai

- Service không lưu plaintext password
- `password_hash` không bao giờ được trả ra ở API
- Sử dụng `mysql2/promise` và connection pool
- Mã nguồn tách lớp rõ ràng, phù hợp để mở rộng sang microservice thực tế
