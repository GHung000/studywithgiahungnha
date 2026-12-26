# STUDY WITH GIAHUNG — GitHub Pages Package

Gồm đầy đủ trang học sinh (`index.html`) và trang quản trị (`admin.html`) kết nối trực tiếp **Firebase Realtime Database**.

## Các file trong gói
- `index.html`: Trang học sinh (Tải đề, Prompt 8 bước, Màn hình học tập trung, Nhạc nền, Bảng xếp hạng online, Thông báo & Kho đề chung).
- `admin.html`: Trang quản trị (Thống kê, Sửa/Thêm/Xóa điểm, Xuất CSV, Thông báo toàn trang, Kho đề chung Online, Khóa/Mở bảng điểm).
- `.nojekyll`: Đảm bảo GitHub Pages phục vụ file tĩnh sạch.

## Quyền Firebase Rules (bắt buộc để Admin hoạt động đủ 5 tính năng)
Vào **Firebase → Realtime Database → Rules**, dán đoạn này rồi bấm **Publish**:
```json
{
  "rules": {
    "leaderboard": { ".read": true, ".write": true },
    "announcement": { ".read": true, ".write": true },
    "shared_sets": { ".read": true, ".write": true },
    "settings": { ".read": true, ".write": true }
  }
}
```

## Đường dẫn sau khi tải lên GitHub Pages
- Trang học sinh: `https://<ten-github>.github.io/<ten-repo>/`
- Trang Admin: `https://<ten-github>.github.io/<ten-repo>/admin.html`
