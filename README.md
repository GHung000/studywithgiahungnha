# STUDY WITH GIAHUNG (GitHub Pages)

- **Trang học sinh:** `https://ghung000.github.io/studywithgiahungnha/`
- **Trang quản trị (Admin):** `https://ghung000.github.io/studywithgiahungnha/admin.html`
- **Đăng nhập Admin:** Sử dụng mật khẩu quản trị riêng (được bảo vệ dưới dạng mã băm SHA-256 trong `admin.html`).

## 1. Firebase Realtime Database Rules
Vào Firebase Console (`study-with-giahung` -> **Realtime Database** -> **Rules**), dán nội dung sau và bấm **Publish**:

```json
{
  "rules": {
    "leaderboard": { ".read": true, ".write": true },
    "announcement": { ".read": true, ".write": true },
    "shared_sets": { ".read": true, ".write": true },
    "settings": { ".read": true, ".write": true },
    "schedules": { ".read": true, ".write": true }
  }
}
```

## 2. Bật Đăng nhập Gmail (Firebase Authentication)
1. Vào Firebase Console -> **Security / Build** -> **Authentication** -> **Get started**.
2. Chọn **Sign-in method** -> **Google** -> Bật **Enable**, chọn email hỗ trợ rồi bấm **Save**.
3. Chuyển sang tab **Settings** -> **Authorized domains** -> thêm `ghung000.github.io`.
4. Vào **Project Settings** -> **General** -> **Your apps** -> thêm Web App (`</>`) để lấy `apiKey`.
5. Mở `index.html`, tìm `FIREBASE_AUTH_CONFIG` và dán `apiKey` của bạn vào.

## 3. Tự động gửi email nhắc lịch học (Google Apps Script — Chống spam)
1. Truy cập https://script.google.com/ -> **New project**.
2. Dán mã `sendStudyReminders()` được cung cấp trong hướng dẫn vào `Code.gs`.
3. Vào biểu tượng đồng hồ **Triggers** -> **Add Trigger** -> chọn hàm `sendStudyReminders`, loại **Time-driven** -> **Hour timer** -> **Every hour**.
4. Mỗi học sinh chỉ nhận **tối đa 1 email tổng hợp/ngày** cho các lịch học trong ngày hôm đó.
