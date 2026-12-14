<p align="center">
  <img src="icon-192.png" width="88" alt="PDF Reader">
</p>

# PDF Reader

Trình đọc và ghi chú PDF trên Windows, xây dựng bằng Electron. Mở đề bài và giáo trình ở hai tab, tô sáng đoạn cần nhớ rồi lưu một bản có ghi chú. Ứng dụng xử lý tài liệu trên máy của bạn.

**Phiên bản 2.0.0** · Windows 10/11 x64 · [Bản phát hành](https://github.com/baohoang-clgt29/pdf-reader/releases) · [Nhật ký thay đổi](CHANGELOG.md) · [GPL-3.0-only](LICENSE)

## Cài đặt trên Windows

[**Tải PDF Reader cho Windows x64**](https://github.com/baohoang-clgt29/pdf-reader/releases/latest) · [Dùng thử trên web](https://baohoang-clgt29.github.io/pdf-reader/)

1. Trong **Assets**, tải tệp `PDFReader-Setup-2.0.0.exe`. Nếu chưa có bản phát hành, dùng bản web hoặc chạy mã nguồn theo hướng dẫn bên dưới.
2. Lưu các ghi chú và đóng bản PDF Reader cũ. Chạy bộ cài một lần để cài mới hoặc nâng cấp bản Electron.
3. Mở PDF Reader từ Start hoặc Desktop. Để gỡ, vào **Settings → Apps → Installed apps → PDF Reader**.

Bộ cài chưa được ký số. Có thể đối chiếu kết quả `Get-FileHash .\PDFReader-Setup-2.0.0.exe` với tệp `.sha256` trong cùng bản phát hành.

Để mở PDF bằng cách nhấp đúp, nhấp chuột phải vào một tệp PDF, chọn **Open with → Choose another app → PDF Reader (Electron) → Always**. Khi ứng dụng đang chạy, mỗi tài liệu mới sẽ mở trong một tab cùng cửa sổ.

## Sử dụng

- **Đọc tài liệu** — Xem từng trang, cuộn liên tục hoặc xem hai trang cạnh nhau. Tìm tiếng Việt có dấu hoặc không dấu.
- **Ghi chú** — Chọn văn bản để sao chép hoặc tô sáng. Dùng công cụ chữ để thêm ghi chú và công cụ tẩy để chỉnh sửa.
- **Quản lý tài liệu** — Ghim tệp thường dùng, đổi giữa tab ngang và dọc, đánh dấu trang và quay lại vị trí đọc.
- **Tùy chỉnh** — Chọn giao diện theo Windows, màu nhấn, độ sáng và màu trang PDF trong Cài đặt.

Khi lưu lần đầu, ứng dụng gợi ý tên có hậu tố `_ghi-chu.pdf`. Giữ tên mới để bảo toàn bản gốc. Bản 2.0 chưa hỗ trợ lưu thay đổi vào PDF có mật khẩu. Lịch sử tài liệu gần đây lưu đường dẫn tệp trên máy. Dùng nút × ở trang chủ để bỏ một mục khỏi danh sách.

| Phím tắt | Thao tác |
| --- | --- |
| Ctrl + O / Ctrl + F | Mở tài liệu / tìm kiếm |
| Ctrl + S / Ctrl + Shift + S | Lưu / lưu thành bản khác |
| Ctrl + Tab / Ctrl + Shift + Tab | Tab tiếp theo / tab trước |
| Ctrl + W / Ctrl + Shift + T | Đóng tab / mở lại tab vừa đóng |
| H / E / T / V | Tô sáng / tẩy / thêm chữ / chọn chữ |
| B / F / F1 | Đánh dấu trang / tập trung / trợ giúp |

## Chạy từ mã nguồn

Cài Git và Node.js kèm npm. Mở PowerShell rồi chạy các lệnh sau. Lần chạy đầu cần Internet để tải Electron.

```powershell
git clone https://github.com/baohoang-clgt29/pdf-reader.git
Set-Location pdf-reader
npx.cmd --yes electron@45.7.0 .
```

Đóng bản đã cài trước khi thử mã nguồn để tránh chuyển yêu cầu mở tệp sang cửa sổ đang chạy. Lệnh trên chạy ứng dụng trực tiếp. Bộ cài và trình cập nhật Windows được đóng gói riêng.

## Kiểm tra và đóng gói

Trên Windows x64 có Node.js 22, PowerShell 7 và NSIS 3, chạy từ thư mục gốc của dự án.

```powershell
node verify.cjs
pwsh -File .\build.ps1
```

Dùng thư mục làm việc sạch hoặc di chuyển `dist/runtime` cũ trước khi build lại. Script kiểm tra mã, tải Electron từ GitHub, kiểm tra SHA-256 và tạo bộ cài kèm mã kiểm tra trong `dist/`. GitHub Actions còn thử cài trên máy Windows sạch, đối chiếu tệp, kiểm tra đăng ký Open with và thực hiện vòng mở, xuất, đọc lại PDF.

## Cấu trúc mã nguồn

| Tệp | Vai trò |
| --- | --- |
| `main.cjs` | Quản lý cửa sổ và hàng đợi mở PDF từ Windows |
| `preload.cjs` | Cầu nối giữa giao diện và tiến trình chính |
| `index.html` | Trình đọc, công cụ ghi chú và thư viện PDF nhúng |
| `desktop.js`, `desktop.css` | Trang chủ, bố cục tab và giao diện Windows |
| `history.cjs`, `save.cjs` | Danh sách gần đây và ghi tệp PDF |

## Báo lỗi

Tạo [issue](https://github.com/baohoang-clgt29/pdf-reader/issues/new) kèm phiên bản Windows, phiên bản ứng dụng, các bước tái hiện và kết quả mong đợi. Che thông tin cá nhân trước khi gửi ảnh chụp màn hình.

## Giấy phép

Mã do Hoàng Gia Bảo sở hữu được phát hành theo [GNU GPL phiên bản 3](LICENSE) (`GPL-3.0-only`). Các thành phần bên thứ ba như [Electron](https://github.com/electron/electron), [PDF.js](https://github.com/mozilla/pdf.js) và [pdf-lib](https://github.com/Hopding/pdf-lib) có giấy phép riêng. Giữ lại các thông báo bản quyền và giấy phép áp dụng khi phân phối.

Xem thêm [văn bản đầy đủ GNU GPL phiên bản 3](https://www.gnu.org/licenses/gpl-3.0.txt) để biết các điều kiện phân phối mã nguồn và bộ cài Windows.
