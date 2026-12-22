# Clicker Móc Khóa Thú

Mở **Clicker Móc Khóa Thú** trên Dashboard hoặc vào `/#/pet-clicker`. Bản 0.1.21 dựng lại mẫu theo [bốn thành phẩm](https://www.tiktok.com/@dinostudio_in3d/video/7716922827869572372) và [quy trình làm mẫu dê](https://www.tiktok.com/@dinostudio_in3d/video/7715807824634187009). Đây là bản dựng theo hình quan sát được. Video không cung cấp CAD hay kích thước đo thực tế.

## Chọn mẫu

| Nút mẫu | Mặt bấm | Đế và chữ |
| --- | --- | --- |
| Hải Đăng | Dê sừng cong | Đỏ, chữ kem |
| Uyên Nhím | Nhím giơ tay | Vàng, chữ đỏ |
| MUN | Ngựa có bờm | Hồng, chữ vàng |
| Hồng Vân | Mèo cam có đệm chân | Hồng, chữ kem |

Nút tên nạp lại cả mẫu, gồm kích thước mặt 40 mm và độ khít mặc định. Chọn bằng hình con vật để giữ tên, kích thước và màu đế hiện tại. Có thêm thỏ và gấu. Đổi màu ở bảng bên, chọn một trong tám cặp đế và chữ hoặc chọn riêng từng màu. Tên hỗ trợ hai dòng, bỏ trống cả hai nếu chỉ cần hình thú. Bản nháp lưu trong phiên làm việc.

**Giữ để bấm** mô phỏng hành trình 4 mm. **Tách chi tiết** cho xem vị trí tương đối của nắp, switch MX mua ngoài và đế. Kéo để xoay, chuột phải để dịch, cuộn để thu phóng, chọn **Vừa khung** để về góc ban đầu. Nút **PNG** lưu ảnh theo góc hiện tại.

## In và lắp

1. Mở **3MF đa màu** dưới dạng dự án Bambu Studio để giữ các khối vật liệu. Đế đặt lưng xuống bàn in, chữ nổi 1 mm. Nắp úp phẳng, lớp màu dày 0,8 mm. Chọn đúng máy, đầu phun, nhựa và ánh xạ từng cuộn. File gộp có thể cần đến 7 màu.
2. Nếu chỉ có 4 khe, bật **Gộp hồng và đỏ trên nắp** rồi chọn **Tách 3MF**. Giải nén và in lần lượt `01-mx-body.3mf` (tối đa hai màu) và `02-mx-cap.3mf` (tối đa bốn màu khi đã bật gộp). Màu đỏ ở lưỡi và đệm chân sẽ dùng màu hồng của mũi.
3. **STL riêng (ZIP)** cung cấp hai vật thể đơn sắc có đáy tại Z = 0. Nắp khắc nét sâu 0,4 mm để giữ biểu cảm. Kiểm tra lớp đầu và khả năng bắc cầu trong slicer.
4. Ấn switch MX vào hốc đế và gắn nắp lên trục chữ thập. Luồn dây qua lỗ Ø3,6 mm giữa đỉnh. Thử bấm và nhả. Độ khít hốc điều chỉnh theo XY từ −2% đến +3%. Tăng khi quá chặt. Cần in thử theo dung sai máy, nhựa và switch trước khi sản xuất.

## Bàn giao kỹ thuật

- `model.ts` giữ mẫu, màu, bản nháp và kiểu dữ liệu. `artwork.ts` chứa các đường nét gốc dùng chung cho hình thu nhỏ và mesh. `lettering.ts` đo tên theo đường bao, hỗ trợ dấu tiếng Việt NFC với Nunito 1000 đóng gói từ [Google Fonts](https://github.com/google/fonts/tree/main/ofl/nunito) theo SIL OFL 1.1. Giấy phép nằm cạnh phông trong `public/clicker-assets/fonts`.
- `index.tsx` dùng ModuleBoundary của shell và Three.js dùng chung với chế độ xem chính diện. Các module khác tiếp tục dùng chế độ CAD. `geometry.worker.ts` khởi tạo Manifold, lưu dưỡng socket và stem, chỉ tải mesh switch khi tách nắp. Worker lấy URL tuyệt đối của tài sản từ trang để tương thích với Tauri.
- `geometry.ts` chia các vùng theo thứ tự từ trước ra sau, giữ mặt nắp phẳng. Vách dày 1,9 mm, khe nắp 0,35 mm mỗi bên. Khoen vát 45° ở mặt sau. Tên có đế mở rộng theo đường viền, lấp lỗ bên dưới nét và nối các cụm rời. Dưỡng MX đặt tại gốc XY, mặt tựa Z = 0.
- `packages/geometry/test/petClicker.test.ts` kiểm tra 6 con vật, chữ có dấu, tên trống, kích thước 30–48 mm, số khối, lỗ xuyên, nắp khi ép hết, thể tích vùng màu, 3MF gộp và tách, số màu và đáy STL. Các kiểm thử số không thay thế việc lắp thử thực tế.
