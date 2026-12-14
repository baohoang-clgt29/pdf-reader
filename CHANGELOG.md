# Nhật ký thay đổi

Các phiên bản dưới đây ghi lại quá trình chuyển PDF Reader từ ứng dụng web sang Electron trên Windows. Ngày ghi theo thời điểm tạo bản dựng.

## 2.0.1 — 2026-12-14

- Khôi phục bút viết tay (P) với màu và độ dày riêng. Biểu tượng T dùng để nhập chữ.
- Tính cả trang chỉ có nét bút khi xuất các trang đã ghi chú.
- Thêm kiểm thử tự động cho nét bút, hoàn tác, làm lại, xuất, mở lại và tẩy nét trên Windows.

## 2.0.0 — 2026-12-14

### Giao diện

- Tích hợp tab ngang vào thanh tiêu đề và cho phép chuyển sang tab dọc.
- Thiết kế lại trang chủ với linh vật mèo pixel, danh sách gần đây, tài liệu ghim và thư mục đã lưu.
- Thêm thanh điều hướng thu gọn, thanh trượt thu phóng và tùy chọn màu nhấn.
- Hỗ trợ đổi giao diện theo chế độ sáng hoặc tối của Windows.

### Đọc và ghi chú

- Hiển thị bản xem trước khi trỏ chuột vào tab đã kết xuất trang.
- Thêm nút sao chép và tô sáng ngay cạnh văn bản được chọn.
- Lưu danh sách tài liệu gần đây trên máy. Ảnh thu nhỏ của danh sách này chỉ được giữ trong phiên chạy.

### Cập nhật

- Bộ cài Windows x64 dùng chung cho cài mới và nâng cấp. Thêm lối tắt Start, trình gỡ cài đặt và kiểm tra tự động bằng GitHub Actions.

## 1.2.0 — 2026-12-14

- Dùng hộp thoại lưu của Windows cho tài liệu và các trang xuất riêng.
- Ghi dữ liệu vào tệp tạm trước khi thay thế tệp đích. Giữ trạng thái chưa lưu khi người dùng hủy hoặc thao tác ghi thất bại.
- Sửa lỗi khôi phục tab cuối và phân biệt vị trí đọc của các tài liệu trùng tên.
- Giới hạn lịch sử mở lại ở 10 tab và 96 MiB dữ liệu PDF gốc. Loại tài liệu có mật khẩu khỏi lịch sử mở lại tab.
- Thêm Ctrl + W, Ctrl + 1–9 và bảng phím tắt F1.
- Chặn lưu thay đổi vào PDF có mật khẩu.

## 1.1.0 — 2026-12-14

- Đăng ký PDF Reader trong danh sách Open with của Windows.
- Mở nhiều PDF theo hàng đợi trong cùng cửa sổ.
- Chuyển về tab đang mở khi nhận lại cùng đường dẫn từ Windows.

## 1.0.0 — 2026-12-14

- Đóng gói trình đọc PDF web thành ứng dụng Windows x64 với Electron 45.7.0.
- Giữ các công cụ đọc, tìm kiếm, ghi chú, in và xuất trang của bản web.
- Thêm bộ cài cho người dùng Windows và lối tắt trên Desktop.

## Trước 1.0.0

Mã nguồn bắt đầu với một ứng dụng web hỗ trợ cài đặt dưới dạng PWA.
