# STUDY WITH GIAHUNG — Góc Tự Học Trắng Đen Vũ Trụ 2D

Trang web tự học một file (`index.html`) chạy trực tiếp trên **GitHub Pages** — không cần backend, không cần cài đặt thư viện.

## Tính năng chính
- **Tải đề & Tạo phần học**: Hỗ trợ file Word (`.docx`), PDF (`.pdf`), `.txt` hoặc dán trực tiếp. Tự xóa tiêu đề thừa (*Phần I/II/III, Thí sinh trả lời..., HẾT, Trang X/Y...*) và tách chuẩn:
  - **Trắc nghiệm 4 lựa chọn**: `Câu X` + chữ hoa `A, B, C, D`.
  - **Đúng / Sai 2 lựa chọn**: `Câu X` + chữ thường `a) b) c) d)` hoặc `a. b. c. d.`.
- **Copy đề + Prompt 8 bước**: Gán đáp án một dòng dạng `1-A, 2-B, ..., 152-aĐ/bS/cĐ/dĐ` bằng nút **Tách câu hỏi & Gán đáp án**.
- **Màn hình học tập riêng (Bắt đầu học)**: Chứa 3 nút chuyển **Học Đúng/Sai**, **Học Trắc Nghiệm**, **Lý Thuyết Trọng Tâm**, phản hồi màu **xanh (đúng) / đỏ (sai)**, tự chuyển câu 5 giây (có đếm ngược & nút bật/tắt), đồng hồ bấm giờ, nhạc nền dịu nhẹ & âm thanh đúng/sai (Web Audio API) với nút tắt tiếng.
- **Tổng kết & Chấm điểm**: Thang điểm 10, danh sách câu sai, nút **Làm Lại Câu Sai** và **Học Lại Đề**.
- **Đăng nhập, nhớ ID máy & Lưu phần học**: Lưu riêng theo tài khoản trên thiết bị (`localStorage`), kèm **Xuất / Nhập `.json`** để chia sẻ bộ đề qua Zalo/Messenger.
- **Bảng xếp hạng & Chuỗi ngày học**: Mặc định chạy cục bộ trên máy, có ô dán URL **Google Apps Script** hoặc **Firebase Realtime DB (`.json`)** khi muốn mở online cho cả lớp.

## Cách đưa lên GitHub Pages (2 phút)
1. Giải nén file `.zip` này.
2. Tạo một Repository mới trên GitHub (ví dụ: `study-with-giahung`), chọn chế độ **Public**.
3. Bấm **Add file → Upload files**, kéo thả toàn bộ file `index.html`, `.nojekyll`, `README.md` vào rồi bấm **Commit changes**.
4. Vào **Settings → Pages**:
   - Mục **Source**: chọn `Deploy from a branch`.
   - Mục **Branch**: chọn `main` và thư mục `/ (root)`, bấm **Save**.
5. Đợi khoảng 1–2 phút, mở đường link dạng `https://<ten-github>.github.io/study-with-giahung/`.

## Bật Bảng xếp hạng Online (Tùy chọn)
- Tạo một **Firebase Realtime Database** (chế độ Test hoặc Rule đọc/ghi cho đường dẫn bảng điểm) và copy đường dẫn kết thúc bằng `.json` (ví dụ `https://your-project-default-rtdb.firebaseio.com/leaderboard.json`), hoặc một **Google Apps Script Web App URL**.
- Dán URL vào ô **Kết nối online** ngay trong mục **Bảng xếp hạng** trên trang web và bấm **Lưu & Kết nối**.
