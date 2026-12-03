# Realtime Messaging System (Messenger MVP)

Hệ thống nhắn tin thời gian thực chuẩn chỉnh được xây dựng trên nền tảng **ASP.NET Core Web API (.NET 8)**, **SignalR**, **PostgreSQL** và **React 19 (TypeScript + Vite + Zustand + Tailwind CSS)** theo mô hình kiến trúc **Modular Monolith & Clean Architecture**.

---

## 📑 Mục lục
- [1. Giới thiệu & Điểm nổi bật](#1-giới-thiệu--điểm-nổi-bật)
- [2. Công nghệ sử dụng (Tech Stack)](#2-công-nghệ-sử-dụng-tech-stack)
- [3. Quyết định kiến trúc & Thiết kế CSDL](#3-quyết-định-kiến-trúc--thiết-kế-csdl)
- [4. Danh sách tính năng (Features)](#4-danh-sách-tính-năng-features)
- [5. Tài khoản dùng thử (Seed Data)](#5-tài-khoản-dùng-thử-seed-data)
- [6. Hướng dẫn cài đặt & Khởi chạy](#6-hướng-dẫn-cài-đặt--khởi-chạy)
  - [Cách 1: Khởi chạy nhanh bằng Docker Compose (Khuyên dùng)](#cách-1-khởi-chạy-nhanh-bằng-docker-compose-khuyên-dùng)
  - [Cách 2: Khởi chạy môi trường Local Development](#cách-2-khởi-chạy-môi-trường-local-development)
- [7. Cấu trúc thư mục dự án](#7-cấu-trúc-thư-mục-dự-án)
- [8. API Documentation (Swagger)](#8-api-documentation-swagger)

---

## 1. Giới thiệu & Điểm nổi bật

Dự án được thiết kế tập trung vào chất lượng Backend, tối ưu hóa CSDL quan hệ PostgreSQL và truyền tải tin nhắn thời gian thực qua SignalR Hub:
- **Clean Architecture & Modular Monolith:** Phân tách rõ ràng giữa Domain, Application, Infrastructure và Web API.
- **Bảo mật & Phân quyền:** Authentication dựa trên JWT Access Token, cơ chế xoay vòng Refresh Token (Token Rotation), bảo vệ Route và API theo Role (`ADMIN`, `USER`).
- **Realtime High Performance:** SignalR kết nối với Presence Tracker theo dõi trạng thái Online/Offline, thông báo tức thời khi có tin nhắn mới hoặc sự kiện buộc đăng xuất (`ForceLogout`).
- **Dashboard Quản trị Admin:** Theo dõi lưu lượng tin nhắn, số lượng người dùng/nhóm và quản lý vô hiệu hóa tài khoản vi phạm trong thời gian thực.
- **Sẵn sàng triển khai:** Đóng gói toàn bộ hệ thống bằng Docker và Docker Compose.

---

## 2. Công nghệ sử dụng (Tech Stack)

| Hạng mục | Công nghệ | Chi tiết |
|---|---|---|
| **Backend Framework** | ASP.NET Core Web API (.NET 8) | Clean Architecture, DI, Global Exception Handling |
| **Realtime Engine** | ASP.NET Core SignalR | WebSocket, Hub Lifecycle, Presence Tracker |
| **Database** | PostgreSQL 16 | EF Core 8 (Npgsql), Index tối ưu, Ràng buộc CHECK |
| **Bảo mật** | JWT + BCrypt.Net | Access Token (Role claims) & Refresh Token mã hóa SHA-256 |
| **Frontend Client** | React 19 + TypeScript + Vite | Khai báo kiểu chặt chẽ, hiệu năng cao |
| **State Management** | Zustand | State gọn nhẹ, thay thế Redux |
| **Styling** | Tailwind CSS v4 | Giao diện hiện đại, tối ưu responsive |
| **HTTP Client** | Axios Client | Interceptor tự động Refresh Token khi gặp lỗi 401 |
| **Đóng gói** | Docker & Docker Compose | Multi-stage build (.NET 8 SDK + Nginx Alpine) |
| **Kiểm thử** | xUnit + FluentAssertions + Moq | 53 unit tests bao phủ toàn bộ luồng nghiệp vụ |

---

## 3. Quyết định kiến trúc & Thiết kế CSDL

Thiết kế CSDL tuân thủ nghiêm ngặt các nguyên tắc nghiệp vụ tại CSDL:
1. **Chống trùng lặp cuộc trò chuyện 1-1:** Sử dụng cột `direct_key` dạng chuỗi ghép `minId_maxId` (ví dụ: `2_3`) kết hợp ràng buộc `UNIQUE`. Nhóm chat (`GROUP`) để `direct_key = NULL`.
2. **Quan hệ bạn bè 1 chiều duy nhất:** Bảng `friendships` sử dụng ràng buộc `CHECK("UserId" < "FriendId")` kết hợp `UNIQUE("UserId", "FriendId")` đảm bảo không bị tạo trùng 2 bản ghi A-B và B-A.
3. **Chống spam lời mời kết bạn:** Bảng `friend_requests` dùng `CHECK("SenderId" <> "ReceiverId")` và Partial Unique Index `UNIQUE("SenderId", "ReceiverId") WHERE "Status" = 'PENDING'`.
4. **Đảm bảo duy nhất 1 trạng thái tham gia nhóm:** Bảng `conversation_members` dùng Partial Unique Index `(ConversationId, UserId) WHERE "LeftAt" IS NULL`.
5. **Tối ưu truy vấn lịch sử tin nhắn:** Bảng `messages` tạo Composite Index trên `(ConversationId, CreatedAt DESC)` phục vụ phân trang nhanh chóng.

---

## 4. Danh sách tính năng (Features)

### 👤 Xác thực & Phân quyền (Authentication)
- Đăng ký tài khoản mới, mã hóa mật khẩu an toàn bằng BCrypt.
- Đăng nhập trả về JWT Access Token (chứa thông tin vai trò `ADMIN` hoặc `USER`) và Refresh Token.
- Tự động làm mới Access Token (Token Refreshing) qua Axios Interceptor mà không làm gián đoạn phiên làm việc.
- Đăng xuất thu hồi Refresh Token và ngắt kết nối SignalR an toàn.

### 👥 Bạn bè & Kết nối (Friend System)
- Tìm kiếm người dùng theo tên hoặc email (tự động loại trừ Admin để bảo mật).
- Gửi lời mời kết bạn, chấp nhận hoặc từ chối lời mời.
- Hiển thị danh sách bạn bè kèm trạng thái Online/Offline trực tiếp qua SignalR.
- Hủy kết bạn (vẫn bảo lưu lịch sử tin nhắn cũ).

### 💬 Trò chuyện & Hội thoại (Messaging & Group)
- Nhắn tin 1-1 (Private Chat) tự động tạo hoặc mở lại hội thoại tương ứng.
- Tạo nhóm chat (Group Chat) với nhiều thành viên, đặt tên nhóm.
- Mời thêm thành viên vào nhóm chat, đổi biệt danh (Nickname) trong nhóm.
- Rời nhóm (nếu là Owner, bắt buộc phải chuyển quyền Trưởng nhóm trước khi rời).
- Gửi tin nhắn Text, Emoji, Hình ảnh.
- Tải lịch sử tin nhắn có phân trang (Pagination).

### 👑 Quản trị viên (Admin Dashboard)
- Đăng nhập tài khoản Admin tự động chuyển luồng vào `/admin` Dashboard.
- Ngăn chặn người dùng thường truy cập trái phép bằng `AdminRoute` ở Frontend và `[Authorize(Roles = "ADMIN")]` ở Backend.
- **Thống kê:**
  - Tổng số người dùng, số tài khoản đang hoạt động, số tài khoản bị vô hiệu hóa, số đăng ký mới trong ngày.
  - Tổng số cuộc hội thoại, số cuộc chat 1-1, số nhóm chat.
  - Thống kê lưu lượng tin nhắn (hôm nay, theo loại văn bản/ảnh/emoji) và biểu đồ xu hướng 7 ngày.
  - Số lượng người dùng đang kết nối Realtime Online.
- **Quản lý người dùng:** Tìm kiếm, lọc theo trạng thái (`all`, `active`, `inactive`), phân trang, bật/tắt (vô hiệu hóa) tài khoản người dùng vi phạm.
- **Ngắt kết nối tức thời:** Khi admin vô hiệu hóa tài khoản, hệ thống lập tức thu hồi Refresh Token và bắn tín hiệu SignalR `ForceLogout` để ngắt kết nối và đá tài khoản ra màn hình đăng nhập ngay lập tức.

---

## 5. Tài khoản dùng thử (Seed Data)

Hệ thống đã tự động nạp sẵn dữ liệu mẫu trong `DbInitializer.cs` khi khởi chạy lần đầu:

| Email | Mật khẩu | Vai trò | Mô tả |
|---|---|---|---|
| `admin@chatrealtime.com` | `Admin@123` | **ADMIN** | Quản trị viên hệ thống (truy cập Dashboard `/admin`) |
| `alice@example.com` | `User@123` | **USER** | Người dùng mẫu (đã có bạn bè và nhóm chat) |
| `bob@example.com` | `User@123` | **USER** | Người dùng mẫu (bạn của Alice, chat 1-1) |
| `charlie@example.com` | `User@123` | **USER** | Thành viên nhóm *"Team Dev Realtime"* |
| `daisy@example.com` | `User@123` | **USER** | Thành viên nhóm *"Team Dev Realtime"* |
| `eric@example.com` | `User@123` | **USER** | Người dùng đã gửi lời mời kết bạn cho Alice |
| `spammer@example.com` | `User@123` | **USER** | Tài khoản bị vô hiệu hóa sẵn (để test Admin Dashboard) |

---

## 6. Hướng dẫn cài đặt & Khởi chạy

### Cách 1: Khởi chạy nhanh bằng Docker Compose (Khuyên dùng)

Yêu cầu máy tính đã cài đặt [Docker Desktop](https://www.docker.com/products/docker-desktop/).

1. **Khởi chạy toàn bộ hệ thống (PostgreSQL + Backend API + Frontend Web):**
   ```bash
   docker compose up --build -d
   ```

2. **Truy cập ứng dụng:**
   - **Frontend Web:** [http://localhost:3000](http://localhost:3000)
   - **Backend API & Swagger:** [http://localhost:7093/swagger](http://localhost:7093/swagger)
   - **PostgreSQL Database:** `localhost:5432` (User: `postgres`, Password: `postgres123`, DB: `messenger_db`)

3. **Dừng hệ thống:**
   ```bash
   docker compose down
   ```

---

### Cách 2: Khởi chạy môi trường Local Development

#### Yêu cầu tiên quyết:
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 20+](https://nodejs.org/)
- [PostgreSQL 16](https://www.postgresql.org/) đang chạy tại máy cục bộ (hoặc qua Docker Postgres).

#### Bước 1: Cấu hình CSDL Backend
Mở file `Messenger.Api/appsettings.json` và cập nhật chuỗi kết nối PostgreSQL của bạn:
```json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Port=5432;Database=messenger_db;Username=postgres;Password=your_password"
}
```

#### Bước 2: Chạy Backend API
```bash
cd Messenger.Api
dotnet run
```
API sẽ khởi chạy tại `https://localhost:7093` (Swagger UI: `https://localhost:7093/swagger`). Hệ thống sẽ tự động thực thi Migration và Seed dữ liệu mẫu khi khởi động.

#### Bước 3: Chạy Frontend Web
Mở một cửa sổ Terminal mới:
```bash
cd Messenger.Web
npm install
npm run dev
```
Truy cập giao diện Web Client tại: `http://localhost:5173`.

---

## 7. Cấu trúc thư mục dự án

```text
ChatRealtime/
├── docker-compose.yml              # Cấu hình khởi chạy Docker Compose
├── .dockerignore                   # Quy tắc bỏ qua file khi build Docker
├── .env.example                    # Mẫu biến môi trường
├── README.md                       # Tài liệu hướng dẫn dự án
├── Messenger.sln                   # Solution file của .NET
│
├── Messenger.Domain/               # Core Domain Entities & Enums
│   ├── Entities/                   # User, Role, Conversation, Message, Friendship...
│   └── Enums/                      # MessageType, ConversationType, MemberRole...
│
├── Messenger.Application/          # Tầng nghiệp vụ (Business Logic)
│   ├── Admin/                      # DTOs, Interfaces & Service quản trị Admin
│   ├── Auth/                       # DTOs, JWT & Dịch vụ xác thực
│   ├── Conversations/              # Quản lý cuộc trò chuyện 1-1 và nhóm chat
│   ├── Friends/                    # Dịch vụ kết bạn và danh sách bạn bè
│   ├── Users/                      # Profile & Tìm kiếm người dùng
│   └── Common/                     # Exceptions, Interfaces & Response chuẩn
│
├── Messenger.Infrastructure/       # Tầng hạ tầng & CSDL
│   ├── Configurations/             # Fluent API entity configurations (Index, Check constraints)
│   ├── Data/                       # ApplicationDbContext & DbInitializer (Data Seeding)
│   └── Security/                   # TokenService (JWT generation) & PasswordHasher
│
├── Messenger.Api/                  # Web API & SignalR Hub
│   ├── Controllers/                # AdminController, AuthController, ConversationsController...
│   ├── Hubs/                       # ChatHub (SignalR), PresenceTracker, Notification Services
│   ├── Middleware/                 # ExceptionHandlingMiddleware xử lý lỗi tập trung
│   ├── Dockerfile                  # Dockerfile đóng gói Backend API (.NET 8)
│   └── Program.cs                  # Cấu hình DI, Middleware, Swagger, CORS, SignalR
│
├── Messenger.UnitTests/            # Bộ kiểm thử Unit Test (53/53 tests passed)
│   ├── Application/Admin/          # Test nghiệp vụ thống kê và quản lý người dùng
│   ├── Application/Auth/           # Test đăng ký, đăng nhập, refresh token
│   ├── Application/Conversations/  # Test hội thoại và nhóm chat
│   └── Application/Friend/         # Test kết bạn và phản hồi lời mời
│
└── Messenger.Web/                  # Frontend Client (React 19 + TypeScript + Vite)
    ├── src/
    │   ├── api/                    # Axios Client cấu hình Interceptors
    │   ├── components/             # Reusable UI Components
    │   │   ├── admin/              # AdminNav, StatCards, ActivityTrend, UserTable
    │   │   ├── chat/               # ChatNav, ChatSidebar, ChatWindow
    │   │   └── contacts/           # FriendList, FriendRequests, SearchUsers
    │   ├── pages/                  # AdminDashboardPage, ChatPage, AuthPage
    │   ├── routes/                 # ProtectedRoute & AdminRoute phân quyền
    │   ├── services/               # AdminService, ConversationService, SignalRService...
    │   └── stores/                 # Zustand Stores (useAuthStore, useChatStore, useAdminStore)
    ├── nginx.conf                  # Cấu hình Nginx reverse proxy cho SPA
    └── Dockerfile                  # Dockerfile đóng gói Frontend Web (Node build + Nginx)
```

---

## 8. API Documentation (Swagger)

Khi khởi chạy ứng dụng, tài liệu Swagger UI được tích hợp sẵn tại `/swagger`.
Hỗ trợ kiểm thử trực tiếp tất cả các Endpoint với cơ chế JWT Authentication:
1. Nhấn nút **Authorize** ở góc phải Swagger UI.
2. Nhập: `Bearer <your_access_token>`.
3. Kiểm thử các nhóm API:
   - `/api/auth`: `register`, `login`, `refresh-token`, `logout`, `change-password`
   - `/api/users`: `me`, `search`
   - `/api/friends`: `request`, `request/{id}/respond`, `list`
   - `/api/conversations`: `private`, `group`, `{id}/messages`, `{id}/members`, `leave`, `transfer-owner`
   - `/api/admin`: `stats`, `users`, `users/{id}/toggle-status` (Yêu cầu Role `ADMIN`)

---

## 9. Giấy phép (License)
Dự án được xây dựng phục vụ mục đích học tập và ứng tuyển vị trí **Backend Developer**. Mọi đóng góp và mã nguồn đều tuân thủ nguyên tắc mã nguồn mở.
