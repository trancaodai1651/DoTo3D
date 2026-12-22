# Clicker Móc Khóa Thú

Mở **Clicker Móc Khóa Thú** trên Dashboard hoặc vào `/#/pet-clicker`. Chọn mèo, thỏ hoặc gấu, nhập tên một hay hai dòng, chỉnh chiều rộng mặt, màu và độ khít hốc MX. Module nhớ bản nháp khi chuyển tab trong cùng phiên. Các mẫu thú được dựng từ hình học riêng. Video cho thấy cơ cấu tham chiếu gồm mặt thú rời, switch MX và đế tên có khoen. [Video TikTok](https://www.tiktok.com/@dinostudio_in3d/video/7716922827869572372)

## In và lắp

- **3MF đa màu** tạo hai vật thể trên bàn in Bambu Studio, gồm đế dựng đứng và nắp úp mặt xuống. Kiểm tra ánh xạ màu và đúng máy in trong slicer.
- Bảng màu mặc định gồm năm màu. Với AMS bốn khe, đặt màu tên trùng màu tai và mõm để dùng chung một cuộn.
- **STL riêng (ZIP)** chứa `01-mx-body.stl` và `02-mx-cap.stl`. Mỗi file đã được hợp khối, bỏ thông tin màu và tự đặt trên Z = 0.
- Lắp switch cơ kiểu MX vào đế, gắn nắp lên trục chữ thập và xỏ khoen qua lỗ Ø4,2 mm. Mức chỉnh hốc từ −2% đến +3% theo XY. Cần in thử với switch, nhựa và máy in thực tế để chốt độ khít.
- Chữ dùng font Anton đóng gói, hỗ trợ tên tiếng Việt. Tách dòng hoặc tăng chiều rộng nếu chữ quá nhỏ. Mặt thú dùng lớp màu phẳng dày 0,8 mm, tên cao 0,9 mm.

## Bàn giao kỹ thuật

- `index.tsx` là entrypoint lazy-load. Preview dùng Three.js từ Clicker Lab, hỗ trợ lắp ráp và tách nắp, cùng cơ chế lưu file native của Tauri.
- `geometry.worker.ts` tải WASM và hai dưỡng MX đóng gói của Clicker Lab. Worker tái sử dụng dưỡng và được hủy khi rời module. Hình học chạy cục bộ, không gọi API.
- `geometry.ts` giữ trục lắp switch ở mốc gốc. Hành trình thiết kế 4 mm và dung sai thành khoang được tách riêng khỏi thông số chỉnh hốc MX. Giữ màu trong mesh preview và 3MF, đồng thời tạo hai khối hợp nhất cho STL từ cùng hình học.
- `packages/geometry/test/petClicker.test.ts` kiểm tra các mẫu ở ba kích thước, tên có dấu, thể tích từng vùng màu, hành trình nắp, hai vật thể 3MF và cao độ đáy STL.
- QA trên Bambu Studio đã nhập và slice thành công mẫu gấu rộng 48 mm trên cấu hình Bambu Lab A1, đầu phun 0,4 mm, lớp 0,2 mm. Hai STL đã xuất và kiểm tra cao độ đáy riêng.
- Bản Windows 0.1.20 được cung cấp dưới dạng bộ cài NSIS x64. Nếu kho GitHub chưa có khóa ký Tauri, workflow xuất bộ cài và SHA-256 để người dùng cài trực tiếp. Luồng phát hành đã ký và `latest.json` dùng khóa cập nhật hiện hành.
