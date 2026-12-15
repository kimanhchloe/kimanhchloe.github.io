# kimanhchloe.github.io

Website cá nhân của Kim-Anh Le: https://kimanhchloe.github.io/

Mỗi tab là một trang HTML riêng, viết tay, không dùng Jekyll hay template.

## Cập nhật nội dung

Mở file cần sửa, bấm biểu tượng bút chì để sửa trực tiếp trên GitHub, rồi bấm **Commit changes**. Trang sẽ tự cập nhật sau khoảng 1 phút.

- **Thêm tin mới:** mở `updates.html`, sao chép một khối `<li>...</li>`, dán lên đầu danh sách rồi sửa ngày và nội dung.
- **Thêm bài báo:** mở `research.html`, sao chép một khối `<li class="paper">...</li>`. Trạng thái: `published` (đã xuất bản), `working` (working paper), `progress` (đang thực hiện).
- **CV, slide:** tải file PDF vào thư mục `files/`. Nếu giữ đúng tên `CV.pdf` thì các nút tải CV tự dùng bản mới.
- **Menu:** nằm ở đầu mỗi trang. Khi thêm hoặc đổi tên tab, sửa ở cả bốn trang.

## Các file

- `index.html`: About, chỉ gồm research interests
- `research.html`: các bài báo
- `updates.html`: tin mới
- `contact.html`: liên hệ
- `style.css`: giao diện chung của các trang
- `paths.js`: hình mô phỏng ở trang About
- `404.html`: trang báo lỗi khi mở link không tồn tại
- `files/`: CV và các file PDF nghiên cứu
- `.nojekyll`: báo GitHub Pages phục vụ file nguyên bản
