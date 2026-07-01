# Dating Planner App ❤️

Một ứng dụng Next.js (App Router) được thiết kế sang trọng, giúp bạn gái dễ dàng lên lịch hẹn hò và chọn món ăn cô ấy muốn. Kết quả lựa chọn sẽ được tự động gửi trực tiếp về Telegram của bạn.

## Hướng dẫn cài đặt và khởi chạy

### 1. Yêu cầu hệ thống
- Đã cài đặt **Node.js** (phiên bản 18 trở lên) và **npm/yarn/pnpm**.

### 2. Cài đặt các gói phụ thuộc
Mở terminal tại thư mục dự án và chạy lệnh sau để cài đặt các thư viện cần thiết:
```bash
npm install
# Hoặc yarn install / pnpm install
```

### 3. Cấu hình Telegram Notification
1. **Tạo Telegram Bot:**
   - Tìm kiếm `@BotFather` trên Telegram và gõ `/newbot`.
   - Đặt tên và username cho bot của bạn. Sau đó copy chuỗi **Token** (ví dụ: `123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ`).
2. **Lấy Chat ID của bạn:**
   - Tìm kiếm `@GetIDBot` hoặc `@userinfobot` trên Telegram và gõ `/start` để lấy số ID cá nhân của bạn (ví dụ: `987654321`).
3. **Cập nhật cấu hình:**
   - Mở file `.env.local` ở thư mục gốc của dự án.
   - Điền thông tin Token và Chat ID của bạn vào:
     ```env
     TELEGRAM_BOT_TOKEN=123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ
     TELEGRAM_CHAT_ID=987654321
     ```

*Lưu ý: Nếu bạn chưa điền cấu hình Telegram, ứng dụng sẽ chạy ở **Chế độ thử nghiệm (Mock mode)**. Ứng dụng vẫn hoạt động bình thường và hiển thị một khung xem trước tin nhắn sẽ gửi đi để bạn kiểm tra giao diện.*

### 4. Chạy dự án ở chế độ phát triển (Development)
Khởi động máy chủ thử nghiệm:
```bash
npm run dev
# Hoặc yarn dev / pnpm dev
```
Sau đó truy cập [http://localhost:3000](http://localhost:3000) trên trình duyệt của bạn (hoặc thiết bị di động của bạn gái) để trải nghiệm.

### 5. Build dự án cho sản phẩm (Production)
```bash
npm run build
npm run start
```
