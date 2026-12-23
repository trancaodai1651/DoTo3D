# HANDOVER.md — Tài liệu Bàn giao Dự án DoTo3D

> **Ngày cập nhật:** 2026-12-22
>
> **Tên hệ thống:** DoTo3D — Modular MVC 3D Studio & Parametric Toolbox
>
> **Kiến trúc:** Monorepo (pnpm workspaces) · React 19 + TypeScript + Vite + Three.js + Manifold WASM + Fastify MVC + Tauri 2 Desktop

---

## 1. Thông tin đăng nhập mặc định

- **Trang đăng nhập:** `/#/login` (tự động chuyển hướng mọi route khi chưa đăng nhập)
- **Tài khoản:** `admin`
- **Mật khẩu:** `Dai1651`
- **Cơ chế phiên:** Lưu phiên trong `localStorage` (nếu bật *Ghi nhớ đăng nhập*) hoặc `sessionStorage` theo key `doto3d-auth-session`.
- **File quản lý Auth:** `apps/web/src/modules/auth/auth.model.ts`, `useAuthController.tsx`, `LoginView.tsx`.

---

## 2. Danh sách Module hoạt động (12 Module 3D + Auth + Dashboard + Downloads)

Mỗi trang được đóng gói thành một **module độc lập**, **lazy-load** riêng chunk và bọc trong `ModuleBoundary` (`ErrorBoundary + Suspense`) để cô lập lỗi runtime:

| # | Module ID | Route | Mô tả chức năng |
| :-: | :--- | :--- | :--- |
| 0 | `auth` | `/login` | Đăng nhập hệ thống DoTo3D |
| 1 | `dashboard` | `/` | Bảng điều khiển: tìm kiếm không dấu, lọc danh mục, ghim, mở gần đây |
| 2 | `downloads` | `/downloads` | Trung tâm tải ứng dụng DoTo3D Desktop (Windows NSIS & macOS Universal DMG) |
| 3 | `makerworld` | `/makerworld` | Dán link MakerWorld China, xem cấu hình bàn in, tài liệu, vật tư & tải 3MF |
| 4 | `clicker-lab` | `/clicker` | Biến ảnh, SVG, icon, chữ thành Clicker switch MX đa màu xuất 3MF / STL |
| 5 | `clicker-generator` | `/Clicker-Generator` | Giao diện chuẩn Clicker Generator |
| 6 | `mekey-studio` | `/mekey-studio` | Tạo hàng loạt móc khóa chữ đa màu, xếp bàn in tự động, xuất 3MF |
| 7 | `flex-keychain` | `/flex-keychain` | Móc khóa chữ khớp nối linh hoạt |
| 8 | `multi-color` | `/multi-color` | Tách ảnh màu phẳng thành lớp hình học AMS nhiều màu |
| 9 | `svg-layers` | `/svg-layers` | Tách đường vector SVG thành các lớp 3D độc lập |
| 10 | `image-vectorizer` | `/image-vectorizer` | Chuyển ảnh bitmap (PNG/JPG) thành vector SVG |
| 11 | `parametric-model-maker` | `/parametric-model-maker` | Chữ 3D lượn sóng, trình soạn thảo OpenSCAD trực tiếp, thư viện font & xuất 3MF/STL |
| 12 | `flex-organizer` | `/flex-organizer` | Khay chia ngăn theo kích thước milimet & vách ngăn |
| 13 | `flex-lamp` | `/flex-lamp` | Tạo chao đèn in 3D từ họa tiết, ảnh đơn sắc hoặc nhập STL/OBJ/GLB |
| 14 | `pet-clicker` | `/pet-clicker` | Sáu mặt thú MX, đế theo viền tên, giữ để bấm, xem tách switch, xuất PNG, 3MF và STL |

---

## 3. Tính năng giao diện & UX nổi bật

1. **Thanh Tab kiểu Windows 11 File Explorer (`ExplorerTabBarView`)**:
   - Nhấn mở bất kỳ chức năng nào sẽ tự động mở một tab mới trên thanh tab trên cùng (bo tròn góc trên + bo cong đáy tab đang chọn, hỗ trợ đóng `×`, nhấn chuột giữa để đóng, nút `+` mở tab mới).
   - Tự động lưu danh sách tab đang mở trong `sessionStorage` (`doto3d-explorer-tabs`).
2. **Nền giao diện mặc định theo hệ thống (`System` / `Light` / `Dark`)**:
   - Mặc định đọc `prefers-color-scheme` của hệ điều hành và tự cập nhật khi hệ thống đổi chế độ sáng/tối.
   - Nút đổi nhanh trên thanh công cụ chuyển vòng: **Hệ thống → Sáng → Tối**.
   - Đồng bộ toàn bộ màu sắc, font (`Plus Jakarta Sans`, `Space Grotesk`, `JetBrains Mono`) vào cả Shadow DOM của Clicker Lab, MeKey Studio, Flex Lamp và Model Maker.
3. **Chuyển nhanh module (`Ctrl+K`) & Ngăn kéo danh mục (`☰`)**:
   - Tìm kiếm tiếng Việt có dấu hoặc không dấu (ví dụ gõ `moc khoa` vẫn tìm ra `Móc khóa`).

---

## 4. Hướng dẫn vận hành, Build & Test

### Cài đặt & chạy phát triển (Dev)
```powershell
corepack enable
corepack pnpm install

# Terminal 1: Web UI (http://localhost:5173)
corepack pnpm dev

# Terminal 2: Fastify API (http://127.0.0.1:8787) — cần khi dùng MakerWorld proxy / Orders API
corepack pnpm dev:api
```

### Kiểm tra chất lượng & Test chuẩn
```powershell
# Kiểm tra kiểu TypeScript toàn bộ 4 package
corepack pnpm typecheck

# Chạy toàn bộ 15 file test Geometry/Web MVC/Auth/Tabs + 6 test API MVC
corepack pnpm test

# Build bản production Web & API
corepack pnpm --filter @hometown/web build
corepack pnpm --filter @hometown/api build

# Build ứng dụng Desktop (Windows NSIS / macOS DMG)
corepack pnpm tauri:build
```

---

## 5. Tài liệu tra cứu nhanh (Đọc trước khi sửa code)

- **[FILE_INDEX.md](./FILE_INDEX.md)** — Tra cứu chức năng → đúng đường dẫn file cần sửa (không cần quét toàn dự án).
- **[DIRECTORY_STRUCTURE.md](./DIRECTORY_STRUCTURE.md)** — Cây thư mục đầy đủ của toàn bộ monorepo.
- **[PROJECT_MEMORY.md](./PROJECT_MEMORY.md)** — Bộ nhớ dự án: quyết định kiến trúc, quy ước và ràng buộc kỹ thuật bắt buộc giữ.
- **[Clicker Móc Khóa Thú](./apps/web/src/modules/pet-clicker/README.md)** — Cách thiết kế, in, lắp và bảo trì module mới.
- **Windows 0.1.20** được build từ commit `4d7729c`. Runner sạch đã cài, mở và gỡ ứng dụng. File tải công khai trả HTTP 200, có ProductVersion `0.1.20` và SHA-256 khớp tệp đính kèm. Đây là bộ cài trực tiếp do kho chưa có khóa ký Tauri. [GitHub Release](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.20) · [Kết quả đóng gói](https://github.com/trancaodai1651/DoTo3D/actions/runs/51035685092)

## 6. Bàn giao Clicker Móc Khóa Thú 0.1.22

Chọn mẫu bằng tên để nạp đầy đủ màu và chữ. Chọn hình con vật ở bảng bên để giữ tên đang nhập. Kiểm tra dáng chính diện, giữ để bấm, xoay mô hình và xem tách chi tiết. Với máy bốn khe màu, bật gộp màu nắp và chọn **Tách 3MF**.

- Bốn mẫu theo hai video gồm dê Hải Đăng, nhím Uyên Nhím, ngựa MUN và mèo Hồng Vân. Vẫn có thỏ và gấu. Tên dùng Nunito 1000 có dấu tiếng Việt, cao nổi 1 mm. Lỗ khoen Ø3,6 mm nằm giữa đỉnh và có mặt vát phía sau.
- Đã chạy typecheck, build web và API. 134 kiểm thử geometry đạt, một kiểm thử có sẵn bỏ qua, 6 kiểm thử API đạt. Có kiểm tra lỗ xuyên, tách vật thể, vùng màu, hành trình 4 mm và mặt đáy STL.
- Xem [hướng dẫn module](./apps/web/src/modules/pet-clicker/README.md) để chọn cách in. Chưa in vật lý hoặc đo mẫu gốc. Cần in thử và kiểm tra độ khít thật trước sản xuất hàng loạt.
- Tag 0.1.21 chỉ dùng để đối chiếu. Đã dừng phát hành trước khi có bộ cài do lỗi xuất G-code nắp nhím và ngựa. Từ 0.1.22, tệp cấu hình 3MF Bambu có đủ phần tử khởi tạo và kết thúc cho từng màu.
- Kiểm tra trên Bambu Studio 2.9.2.65 với cấu hình dự án A1 0,4 mm, lớp 0,2 mm. Cả 12 file 3MF của 4 mẫu mặc định đã cắt lớp và xuất G-code cục bộ, gồm 4 file ghép, 4 đế và 4 nắp giới hạn bốn màu. Cả 8 STL đặt đáy ở Z = 0 và mỗi cạnh thuộc hai tam giác. Không gửi lệnh đến máy in.

### Phát hành Windows 0.1.22

- [Mã nguồn 08da628](https://github.com/trancaodai1651/DoTo3D/commit/08da62824907ccb2cea3db3d4380cf0f4cbfb486) trên `main` và tag `v0.1.22`. [CI](https://github.com/trancaodai1651/DoTo3D/actions/runs/51045326180) và [đóng gói Windows](https://github.com/trancaodai1651/DoTo3D/actions/runs/51045326166) đã đạt. Máy chạy Windows của GitHub đã cài, kiểm tra phiên bản, mở ứng dụng và gỡ thành công.
- [Bộ cài Windows x64](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.22/DoTo3D-Windows-x64.exe) cài trực tiếp, chưa ký cập nhật Tauri. Tải lại công khai trả HTTP 200, ProductVersion 0.1.22, SHA-256 `b627bc8d2ac9a12691e284959e2938c56c804bd86a36d42e34f87bf6e295214e`, trùng [tệp kiểm tra](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.22/DoTo3D-Windows-x64.exe.sha256).
- [Gói mẫu](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.22/DoTo3D-Pet-Clicker-0.1.22.zip) đã tải lại và đối chiếu SHA-256 với bản kiểm thử. Giải nén và mở `Xem-mau.html` để chọn mẫu và xem hướng dẫn lắp. Ảnh là kết xuất từ ứng dụng.

## 7. Bàn giao Clicker Móc Khóa Thú 0.1.23

- Mở [hướng dẫn module](./apps/web/src/modules/pet-clicker/README.md). Đã đối chiếu lại bốn mẫu với hai video, tách sừng và tóc dê, nâng má và bụng nhím, đổi mặt và mõm MUN, thêm râu và đệm chân mèo. Mẫu có bo mép và phù điêu thay đổi được. Bấm một vùng hoặc vào **Bo & nổi**.
- Nhập ảnh PNG, JPG, WebP, chọn nhóm màu, thêm logo một màu và tên tối đa ba dòng. Bộ sưu tập cá nhân lưu trên máy và có thể thêm, mở, đổi tên, cập nhật, xóa sau xác nhận. Không đồng bộ giữa thiết bị. Dùng nền trong suốt hoặc nền đồng màu. Ảnh được chuyển thành phù điêu bốn màu trở xuống.
- Đã kiểm tra WebGL, nhấn chọn mặt và tăng lên 3 mm, chuyển mẫu, thay đổi kích thước cửa sổ, xoay, phóng, xem tách và xuất PNG. Đã thử nhập ảnh, chọn nét logo, lưu mẫu, đổi tên và đọc lại sau tải trang. Thao tác xóa được kiểm tra bằng kho tạm trong test.
- Typecheck, build web, build web cho desktop, build API đạt. 136 kiểm thử geometry và 6 API đạt, một bài bỏ qua. Tám STL của bốn mẫu và hai STL của mẫu nhập ảnh kèm tên ba dòng và logo đều có đáy Z = 0, mỗi cạnh thuộc hai tam giác. Bambu Studio đã cắt lớp 12 dự án 3MF của bốn mẫu và một dự án tùy biến, không gửi lệnh đến máy in.
- Khi in bản nổi, để mặt nắp hướng lên và bật hỗ trợ bên dưới. Đã xác minh cấu hình A1 đầu 0,4 mm và lớp 0,2 mm, đế 2 màu và nắp 4 màu trong gói AMS4. Bản phẳng giữ hướng úp cũ. Chưa có CAD gốc, chưa in vật lý, chưa xác nhận độ khít MX trên máy thật.


### Phát hành Windows 0.1.23

- [Mã nguồn 14b3471](https://github.com/trancaodai1651/DoTo3D/commit/14b3471cf4c896495b88eb8a781ad146ed8e3a29) đã đẩy lên main và tag v0.1.23. [CI main](https://github.com/trancaodai1651/DoTo3D/actions/runs/51233677004), [CI tag](https://github.com/trancaodai1651/DoTo3D/actions/runs/51233677050) và [đóng gói Windows](https://github.com/trancaodai1651/DoTo3D/actions/runs/51233676934) đều thành công. Bản Windows được cài, kiểm tra phiên bản, mở và gỡ tự động trên máy chạy của GitHub.
- [Bản phát hành](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.23) đã được đặt làm bản mới nhất. [Bộ cài Windows x64](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.23/DoTo3D-Windows-x64.exe) tải lại công khai HTTP 200, ProductVersion 0.1.23, SHA-256 `845bd0325472f664a950ac4abb405b95101b3cb0877eac675349f4a5e15e8f09` trùng [tệp đối chiếu](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.23/DoTo3D-Windows-x64.exe.sha256). Cài thủ công, chưa có chữ ký cập nhật Tauri.
- [Gói mẫu in](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.23/DoTo3D-Pet-Clicker-0.1.23.zip) tải lại HTTP 200, SHA-256 `404894bdb5594ab753290627dc8ddd75141e5dd8fa673e907785328d4e8c61bc` khớp bản gốc. Giải nén rồi mở `Xem-mau.html`. Trình xem 3D đọc đúng bốn dự án 3MF nhúng trong gói. Ảnh từ video chỉ có trên bảng so sánh nội bộ.
- Thử tiếp với giao diện biên dịch cho desktop qua trình duyệt, tên M, Na, Mít và trường hợp chỉ có logo. Cắt lớp thêm hai 3MF tách đế và nắp phẳng của mẫu chỉ có logo. Tổng số dự án thử cắt lớp ở bản cuối là 15. Chưa kiểm tra bằng máy in thật.

## 8. Bàn giao Clicker Móc Khóa Thú 0.1.24

- Thanh cập nhật Windows chuyển thành biểu tượng bên trái nút Tải app trong thanh công cụ. Thông báo có thời hạn. Kiểm tra khung 760 × 640, khung rộng, chọn mẫu, đổi phông, thêm dòng, kéo kích thước, xoay, phóng, đặt lại góc, tách đế và nắp trên giao diện web. Phiên desktop debug riêng dừng tại đăng nhập. Chưa thử toàn bộ điều khiển sau đăng nhập trên WebView2.
- Xem [hướng dẫn module](./apps/web/src/modules/pet-clicker/README.md). Thử cụm chữ dài, ví dụ Nguyễn Hoàng, Nhím, Minh. Hình thú 40 mm đứng độc lập, chữ có chiều cao tham chiếu riêng. Nới đế bằng viền ngoài hoặc phần nối tên. Hai ô mặc định, tối đa sáu dòng. Đọc được dòng thứ ba của mẫu cũ.
- Bo & nổi có tùy chọn vát liên tục từ chân mảng nổi. Kiểm tra độ dốc ở nhiều lát cắt. Chọn **Đế MX** để quan sát hốc khoét tới sàn 1,6 mm quanh khung giữ bốn cạnh. Giữ lỗ khoen Ø3,6 mm và hành trình MX 4 mm. Tùy chỉnh độ khít trước khi in thử. Chưa đo dung sai, độ bền hoặc lượng nhựa tiêu thụ trên bản in thật.
- Kho ảnh lưu mẫu đã tách màu. Phông tự thêm và ảnh ở IndexedDB, mẫu và bộ màu ở localStorage, bản nháp ở sessionStorage. Đổi mẫu rồi tải lại vẫn chọn được ảnh, tệp phông và bộ màu. Đã thử 29 phông kèm theo với chữ H, kiểm tra tên Việt với Nunito và Anton. Phông Windows được lấy từ danh sách tệp thực qua lệnh Rust. Chưa xác nhận danh sách qua giao diện Windows sau đăng nhập.
- Kiểm tra typecheck và build web, web desktop, API đạt. 141 kiểm thử Vitest đạt, một bỏ qua do thiếu dữ liệu ngoài, 6 kiểm thử API và 3 kiểm thử Rust đạt. Bốn mẫu xuất được 12 dự án 3MF gộp hoặc tách, Bambu Studio 2.9.2.65 cắt lớp thành công ở 0,2 mm. 8 STL có đáy Z = 0 và mỗi cạnh thuộc đúng hai tam giác. Chọn in nắp ngửa với hỗ trợ bên dưới.

## 9. Phát hành Pet Clicker 0.1.25

- Kế thừa mục 8. CI main và tag 0.1.24 đạt. Đã dừng đóng gói 0.1.24 trước khi phát hành vì khi dùng cùng infill 20%, phần thành trong làm lượng dây tính theo G-code tăng 0,2–3,8% trên bốn đế thử.
- Bản 0.1.25 xuất tùy chọn **Tiết kiệm nhựa đế 3MF** mặc định bật. `slicerLayout.ts` khai báo lightBase và `threemfExport.ts` chỉ ghi sparse_infill_density 12% trên object đế Bambu khi bật. Kiểm tra tệp 3MF tải từ giao diện với cả hai trạng thái. STL, nắp và các module khác không bị đổi thông số.
- Đã thử riêng thanh cập nhật và chọn phông trên giao diện với phản hồi desktop mô phỏng. Ở 760 × 640 nút cập nhật nằm trong thanh công cụ, phía trên tiêu đề. Trên Windows thật mới kiểm tra lệnh Rust liệt kê thư mục và khởi động tới màn hình đăng nhập.

### Kết quả bàn giao Windows 0.1.25

- [Mã nguồn b612985](https://github.com/trancaodai1651/DoTo3D/commit/b61298566fa6ef10ef7d25df788306769f9a4afd) có trên main và tag v0.1.25. [CI main](https://github.com/trancaodai1651/DoTo3D/actions/runs/51282225038), [CI tag](https://github.com/trancaodai1651/DoTo3D/actions/runs/51282225261) và [đóng gói, cài, mở, gỡ Windows](https://github.com/trancaodai1651/DoTo3D/actions/runs/51282225437) đều đạt. Typecheck, build web, desktop, API đạt. 141 kiểm thử Vitest, 6 API và 3 Rust đạt, một kiểm thử bỏ qua do thiếu fixture ngoài.
- [Bản phát hành](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.25) dùng [bộ cài x64](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.25/DoTo3D-Windows-x64.exe) thủ công, không có chữ ký updater Tauri. Tải lại HTTP 200, ProductVersion 0.1.25 và SHA-256 `b7c4ba458a266561541417a6c18159aa0a5b10cb19e9a3daaa9033e81e62f456` khớp tệp đối chiếu.
- [Gói bốn mẫu](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.25/DoTo3D-Pet-Clicker-0.1.25.zip) tải lại HTTP 200, SHA-256 `bf7f0fa91021c37b6ed411734387039369eb2a66191647cdcb209d443730de5e`. Giải nén, mở Xem-mau.html và bấm Xoay 3D. Kiểm tra đủ bốn mô hình. Trang So-sanh.html và khung hình tham khảo chỉ lưu nội bộ.
- 12 dự án 3MF của bản cuối cắt lớp thành công, 8 STL kín, đáy Z = 0. Bambu Studio 2.9.2.65, máy A1, đầu phun 0,4 mm, lớp 0,2 mm. Đối chiếu riêng đế tách, cùng hình ngoài và nội dung, chỉ thay lòng đế và infill. Bảng ghi tổng chiều dài dây các màu theo G-code, chưa in thực tế.

| Đế | Trước khoét 20% | Khoét rộng 20% | Khoét rộng 12% | Giảm so với trước khoét 20% |
| --- | ---: | ---: | ---: | ---: |
| Hải Đăng | 4,542 m | 4,715 m | 4,332 m | 4,6% |
| Uyên Nhím | 4,747 m | 4,758 m | 4,301 m | 9,4% |
| MUN | 3,802 m | 3,911 m | 3,650 m | 4,0% |
| Hồng Vân | 4,544 m | 4,644 m | 4,201 m | 7,5% |

## 10. Windows và Pet Clicker 0.1.26

- Kiểm tra Windows 0.1.25 sau khi nâng từ 0.1.23. Đã thử chọn Times New Roman Bold cho tên có dấu, nhập ảnh chó PNG, xem mô hình và kho ảnh. Danh sách chỉ hiện tên tệp như timesbd. Bản 0.1.26 bổ sung tên Windows cùng ô tìm theo tên và mã tệp. Registry chỉ cung cấp nhãn, không dùng đường dẫn từ registry để đọc file.
- Chọn các nút tên để lấy nét chữ và độ bo mới. Mặt dê có sừng mảnh và tai rủ, nhím có yếm che chân gai, ngựa có vành trong tai và đuôi rộng, mèo bỏ vệt đỏ trên tay. Nét và màu được dựng theo ảnh, chưa có CAD gốc để xác định trùng khít. Khung xem từ trên cao hơn, không giảm chiều cao cơ khí.
- Kiểm tra lại bằng cách đổi rộng mặt, viền ngoài và Bo & nổi, đối chiếu số đo sau khi báo sẵn sàng. Kiểm tra kho ảnh sau khởi động lại và chọn phông có dấu. Ảnh minh họa nội bộ không phát hành trong ZIP.
- Đã chạy typecheck, 141 kiểm thử Vitest đạt, 1 bỏ qua, 6 API và 4 Rust đạt. Đã xem bốn mẫu, thử đổi kích thước khung, xoay, thu phóng. Bambu Studio cắt lớp 12/12 dự án 3MF, 8/8 STL có hai tam giác trên mỗi cạnh và đáy Z = 0. Chưa lắp thử switch hoặc đo lượng dây với bộ hình mới. Không áp dụng bảng đo 0.1.25 cho bản này.

## 11. Bản vá Pet Clicker 0.1.27

- Khi thử thêm sau 0.1.26, nắp MUN rộng 47,5 mm với bo 0,8 mm có hai cạnh STL được dùng bốn lần tại giao điểm móng và tay. Dùng phép mở hình thái bán kính 0,04 mm trên phần nổi trước khi bo, vẫn giữ khoảng lùi 0,055 mm trên cạnh thẳng. Thêm ca hồi quy trong petClicker.test.ts. Không thay đổi dưỡng MX.
- So chính diện với video thứ hai, chỉnh vị trí mắt và tóc dê, tăng độ dày nét Nunito, cỡ chữ theo mẫu lần lượt 10 / 9 / 9,5 / 9,5 mm. Mở mẫu bằng nút tên. Kho ảnh, bộ sưu tập và ID phông giữ nguyên. Chưa xác minh bằng bản in.

### Nghiệm thu Windows 0.1.27

- [Bản phát hành v0.1.27](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.27) trỏ tới 05293d6, thay thế 0.1.26. [Quy trình GitHub](https://github.com/trancaodai1651/DoTo3D/actions/runs/51291441295) đã tạo bộ cài Windows x64, kiểm tra khởi động và công bố. Dùng cài đặt trực tiếp, không có gói ký cho Tauri updater.
- Đã tải lại qua HTTP 200. Bộ cài SHA-256 `aa4cba187c145cff22ae234bb9aaeb2977836be35f500407598d11b9b69fcd44`. [Gói mẫu](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.27/DoTo3D-Pet-Clicker-0.1.27.zip) SHA-256 `987721c7e13f224dceeb1668b77d7aa2481ec46c1f548f7f1992d27e964215c4`. ZIP có 32 file, giải nén rồi mở Xem-mau.html. Bốn mô hình tương tác đọc đúng dữ liệu 3MF. Trang So-sanh.html và ảnh gốc chỉ lưu cục bộ trong Downloads/DoTo3D-0.1.27.
- Typecheck, web build, desktop build, API build đều đạt. Vitest 142 đạt và 1 bỏ qua, API 6 đạt, Rust 4 đạt. Chạy thêm 12 ca ở mặt 30 và 64 mm bo 1,4 mm, mặt 47,5 mm bo 0,8 mm. Bốn ca với tệp Windows Times New Roman Bold, Arial Bold, Tahoma Bold, Segoe UI Bold đạt. Cắt lớp Bambu 12/12 dự án và kiểm 8/8 STL kín ở mặt bàn Z = 0.
- Đã cài trực tiếp, xác nhận ProductVersion, khởi động và kiểm tra qua WebView2. Ảnh PNG thử nhập trên 0.1.25 vẫn chọn được sau nâng cấp. Mở lại ảnh 47,5 mm, lọc timesbd trong 331 phông, chọn Times New Roman Bold, dựng tên Uyên Nhím có dấu thành công. Bản nháp đã lưu trước nâng cấp còn trong bộ sưu tập.
- Đổi 40 → 47,5 mm và bo 1,3 → 0,8 mm ngay trong phần mềm. Đọc thông số sau khi dựng xong như bảng dưới. Riêng MUN xuất thêm ZIP từ cửa sổ Windows. STL nắp có 69.027 cạnh, đế có 24.198 cạnh, mỗi cạnh thuộc hai tam giác, Z nhỏ nhất bằng 0.

| Mẫu | Kích thước mặc định (mm) | Sau thay đổi (mm) |
| --- | --- | --- |
| Hải Đăng | 44,5 × 65,5 × 23,4 | 52,0 × 70,0 × 23,4 |
| Uyên Nhím | 44,5 × 67,9 × 23,2 | 52,0 × 74,0 × 23,2 |
| MUN | 44,5 × 51,0 × 23,6 | 52,0 × 56,4 × 23,6 |
| Hồng Vân | 44,5 × 63,3 × 23,2 | 52,0 × 68,2 × 23,2 |

Đối chiếu hai góc dê và ba mẫu còn lại. Dáng tóc, nét chữ và viền đế, nhịp gai nhím, đuôi ngựa, mảng lông mèo và màu vật liệu còn phụ thuộc hình tham chiếu và góc chụp. Chưa có CAD gốc hay bản in đối chứng.

## 12. Pet Clicker 0.1.28 · Bốn mẫu, Windows và macOS

Đối chiếu [bốn mẫu trên khay](https://www.tiktok.com/@dinostudio_in3d/video/7716922827869572372) và [cận cảnh Hải Đăng](https://www.tiktok.com/@dinostudio_in3d/video/7715807824634187009). Bấm tên ở hàng trên để nạp trọn mẫu. Phông DoTo Round tự vẽ theo ảnh. Nét chữ H của phông cao theo thông số cỡ chữ, chiều cao phần nổi mặc định 1,2 mm. Mép trên chữ bo 0,56 mm khi viền đế bo 1,4 mm. Giữ nguyên ID phông cũ trong thiết kế đã lưu.

| Mẫu | Cỡ H | Kích thước lắp ráp (mm) | Chi tiết đã sửa |
| --- | ---: | --- | --- |
| Hải Đăng | 11 | 44,5 × 68,2 × 23,4 | Nét Đ, dấu hỏi, chân g, sừng, tóc, tai, móng, cằm và miệng |
| Uyên Nhím | 9,25 | 44,5 × 65,7 × 23,2 | Gai không đều, yếm rộng, tai, mũi, tay lệch |
| MUN | 10,75 | 44,5 × 53,4 × 23,6 | Bờm, đuôi, lòng tai hồng, mõm, móng và lỗ mũi |
| Hồng Vân | 9,5 | 44,5 × 62,2 × 23,2 | Thu hai dòng theo vị trí dấu và đuôi g, thêm vằn tay, chỉnh trán, mắt, râu và miệng |

- Xem [hướng dẫn](./apps/web/src/modules/pet-clicker/README.md). So sánh PNG của WebGL và mô hình trong 3MF. Ảnh tham chiếu chỉ lưu cục bộ. Dáng cong, nét, màu và tỷ lệ dựa trên video có phối cảnh. Chưa có CAD, phông gốc hoặc phép đo trên bản in. Chưa thử lắp công tắc thật.
- Tám STL xuất từ giao diện có Z nhỏ nhất bằng 0, không có cạnh hở hay trùng. Bambu Studio 2.9.2.65 cắt lớp thành công 12 dự án gồm bốn bộ đầy đủ màu, bốn đế hai màu và bốn nắp bốn màu ở lớp 0,2 mm. Nắp nổi in ngửa và bật hỗ trợ bên dưới. Đã kiểm tra riêng trường hợp lỗi khoen dê ở đầu cung bo và móng ngựa ở 47,5 mm.
- Typecheck, build web, API đạt. 146 bài Vitest đạt, một bài clickerExportTopology bỏ qua, 6 bài API và 4 bài Rust đạt. Giữ kiểm tra thể tích đơn sắc so với các vùng màu, lỗ 3,6 mm và hành trình 4 mm.

### Phát hành Windows và macOS 0.1.28

- [Mã nguồn 0056bb9](https://github.com/trancaodai1651/DoTo3D/commit/0056bb9e71441a909be8267f3e5e8d5eec92abba) đã đẩy lên main và tag v0.1.28. [CI main](https://github.com/trancaodai1651/DoTo3D/actions/runs/51323434662), [CI tag](https://github.com/trancaodai1651/DoTo3D/actions/runs/51323435345) và [đóng gói cả hai hệ điều hành](https://github.com/trancaodai1651/DoTo3D/actions/runs/51323435218) thành công. Bản web cho desktop build đạt. Đã kiểm tra trong Chromium với tài nguyên desktop, bản nháp Nunito 1000 và bộ màu cũ chưa có trimColor, áp dụng mẫu mới và lưu bộ màu mới.
- [Bản phát hành v0.1.28](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.28) được đánh dấu mới nhất. Ba tệp dưới đây cùng các tệp SHA-256 đã tải lại qua HTTP 200 và khớp digest GitHub. Cài thủ công, chưa có chữ ký updater Tauri.
- [Windows x64](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.28/DoTo3D-Windows-x64.exe) · SHA-256 `610218e1de169523ed12900936c7d278669d9c6fdf01cda67258d833c72439bc`. Máy chạy Windows đã cài, kiểm tra phiên bản, mở và gỡ ứng dụng. Bộ cài tải lại báo ProductVersion 0.1.28.
- [macOS Universal](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.28/DoTo3D-macOS-universal.dmg) · SHA-256 `475e13cb26f935c99349779127b0ce583f18725548c80be838dcaccf79e5a0b8`. Máy chạy macOS đã gắn DMG chỉ đọc, kiểm tra phiên bản và lipo x86_64 + arm64, sao chép ứng dụng, chạy 10 giây. Chưa thử trên máy Intel riêng hoặc mở trực tiếp sau khi tải qua Gatekeeper. Ký ad hoc, chưa có Developer ID hay công chứng Apple, macOS có thể chặn.
- [Gói bốn mẫu](https://github.com/trancaodai1651/DoTo3D/releases/download/v0.1.28/DoTo3D-Pet-Clicker-0.1.28.zip) · SHA-256 `2e5c4458bac98ef056f3da6e120e3d6e6d3287aa98a6568dc37219d75d13645e`. Đã giải nén và kiểm tra bốn mô hình 3MF ở góc chính diện và nghiêng trong `Xem-mau.html`. Gói gồm 32 tệp, không chứa ảnh TikTok. Mở `So-sanh.html` trong thư mục Downloads/DoTo3D-0.1.28 trên máy làm việc để xem khung hình cạnh bản dựng mới, bản 0.1.27, góc chính diện và cận cảnh dê.
