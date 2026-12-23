# PROJECT_MEMORY.md — Bộ nhớ Kỹ thuật & Quy ước Dự án DoTo3D

> **Mục đích:** Ghi lại toàn bộ quyết định kiến trúc, quy ước cốt lõi và các "bẫy" kỹ thuật đã xử lý để bất kỳ dev hoặc AI agent nào tiếp nhận sau này đều nắm ngay bối cảnh trong 1 phút mà không phá hỏng tính năng cũ.

---

## 1. Bối cảnh & Phạm vi hiện tại

- **Tên thương hiệu duy nhất:** `DoTo3D` (không sử dụng bất kỳ tên thương hiệu cũ nào khác).
- **10 chức năng đã bị loại bỏ vĩnh viễn** (không khôi phục hay thêm lại trừ khi có yêu cầu mới): `hunyuan-3d`, `price-reader`, `split-3mf`, `stl-cutter`, `block-cars`, `home-item`, `module-studio`, `paramacraft`, `tulip-creator`, `product-studio`.
- **12 chức năng 3D lõi:** `makerworld`, `clicker-lab`, `clicker-generator`, `pet-clicker`, `mekey-studio`, `flex-keychain`, `multi-color`, `svg-layers`, `image-vectorizer`, `parametric-model-maker`, `flex-organizer`, `flex-lamp`.

---

## 2. Quy tắc Kiến trúc Bắt buộc (Modular MVC & Cô lập Lỗi)

1. **Tách lớp MVC rõ ràng ở Frontend (`apps/web/src/mvc/`)**:
   - `models/`: Pure TypeScript (không import React/JSX/DOM trực tiếp để Vitest chạy trực tiếp không cần jsdom).
   - `controllers/`: React hooks & Context (`useAppShellController`, `useDashboardController`, `useDownloadsController`, `useMakerworldController`).
   - `views/`: Giao diện thuần túy sử dụng Design Tokens `--ff-*`.
   - `routes/`: Định tuyến động từ `ISOLATED_PAGE_MODULES`.
2. **Mỗi trang là một Module cô lập (`apps/web/src/modules/<module-id>/`)**:
   - Mọi trang được khai báo trong `apps/web/src/modules/registry.ts` bằng `React.lazy()`.
   - `AppRouter.tsx` bọc từng module trong `<ModuleBoundary moduleId={...}>` (`ErrorBoundary + Suspense`).
   - **Lợi ích:** Lỗi runtime trong 1 module chỉ hiện thẻ báo lỗi trong khu vực nội dung của module đó; thanh Tab Windows 11, Topbar, Auth và các module khác vẫn chạy bình thường.
3. **WebGL Context Lifecycle cho Tab kiểu Windows 11**:
   - Trình duyệt giới hạn tối đa ~8–16 ngữ cảnh WebGL đồng thời.
   - Do đó, thanh tab (`ExplorerTabBarView`) giữ danh sách các tab đã mở trong state + `sessionStorage`, nhưng **chỉ mount module của tab đang active** để tránh rò rỉ bộ nhớ GPU / lỗi mất WebGL context.
4. **Backend Fastify MVC (`services/api/src/`)**:
   - `app.ts` xuất hàm `createApiApp()` dùng chung cho cả server runtime (`index.ts`) và integration tests (`test/apiMvc.test.ts` qua `app.inject()`).
   - Tách riêng `mvc/models/`, `mvc/controllers/`, `mvc/routes/`.

---

## 3. Quy ước UI / UX & Hệ thống Theme

- **Design Tokens duy nhất:** định nghĩa tại `apps/web/src/mvc/views/design-system.css` (`--ff-*`), tự ánh xạ sang các biến cũ (`--bg`, `--surface`, `--line`, `--text`, `--muted`, `--accent`).
- **Chiều cao thanh Chrome cố định:**
  - `--ff-tabbar-height: 40px` (Thanh Tab Windows 11 File Explorer)
  - `--ff-toolbar-height: 44px` (Thanh địa chỉ + Tìm kiếm + Công cụ)
  - `--ff-topbar-height: 84px` (Tổng chiều cao cố định phía trên)
  - Mọi workspace toàn màn hình 3D phải đặt `top: var(--ff-topbar-height)` và `height: calc(100dvh - var(--ff-topbar-height))` trong `unified-workspaces.css`.
- **Nền mặc định theo hệ thống:** `DEFAULT_THEME_PREFERENCE = 'system'` (`theme.model.ts`), tự động theo dõi `window.matchMedia('(prefers-color-scheme: dark)')`.
- **Shadow DOM của Clicker Lab (`ClickerWorkspacePage.tsx`)**:
  - Clicker chạy bên trong Shadow DOM nên CSS bên ngoài không xuyên vào được.
  - Phải giữ đồng bộ `data-theme={theme}` trên host `.clicker-runtime` và giữ `.sidebar-sticky-footer { position: static; }` bên trong `runtimeOverrides` để không đè che khung tải ảnh trên viewport thấp.
- **MeKey Studio (`MekeyStudioPage.tsx`)**:
  - Đã nối trực tiếp `theme` từ `useAppShellController()` và `language` từ `useI18n()` — không tạo state `dark`/`language` cục bộ riêng rẽ.

---

## 4. Ràng buộc Kỹ thuật & Bẫy đã xử lý

1. **Encoding UTF-8 tiếng Việt trên Windows PowerShell 5.1**:
   - Không bao giờ dùng `Get-Content` / `Set-Content` mặc định của PowerShell 5.1 cho file có dấu tiếng Việt (sẽ gây lỗi mojibake). Luôn dùng `[System.IO.File]::ReadAllText(..., UTF8)` hoặc tool sửa file trực tiếp.
2. **Manifold WASM & CSP (`apps/web/build/manifoldCspPlugin.ts`)**:
   - Tauri Desktop chạy CSP nghiêm ngặt không cho `unsafe-eval`. Plugin `manifoldCspPlugin` vá `manifold-3d` lúc build và được kiểm tra tự động bởi `packages/geometry/test/manifoldCsp.test.ts`. Không xóa plugin này.
3. **Null-guard khi unmount Clicker (`apps/web/src/clicker/ui/index.ts`)**:
   - Hàm `update(state)` kiểm tra `if (!getClickerDocument().getElementById('layout')) return;` và null-check `exportSlicer` / `exportTopOrientation` / `exportSupports` để tránh crash khi chuyển tab lúc asset đang tải bất đồng bộ.
4. **Tauri Desktop & GitHub Pages Base Path (`apps/web/vite.config.ts`)**:
   - Build Desktop dùng `base: './'`, build GitHub Pages dùng `base: '/DoTo3D/'`, dev dùng `base: '/'`.
5. **LocalStorage / SessionStorage Keys chuẩn hóa**:
   - `doto3d-auth-session`: phiên đăng nhập (`admin`)
   - `doto3d-ui-theme`: tùy chọn giao diện (`system` | `light` | `dark`)
   - `doto3d-explorer-tabs`: danh sách tab Windows 11 đang mở (`sessionStorage`)
   - `doto3d-recent-tools`: 6 module mở gần nhất
   - `doto3d-pinned-tools`: danh sách module đã ghim trên Dashboard
   - `hometown-language`: ngôn ngữ (`vi` | `en`)
   - `doto3d-pet-clicker-draft`: bản nháp móc khóa thú trong `sessionStorage`.

## 5. Clicker Móc Khóa Thú và phát hành Windows

- `/pet-clicker` dùng `ModuleBoundary`, worker Manifold, viewport Clicker và lưu Tauri chung. Mặt thú và đế là hai chi tiết riêng. Dưỡng socket có mặt tựa tại Z = 0 và dưỡng stem giữ cao độ theo tài sản MX sẵn có.
- Khi sửa hình học, kiểm tra preview lắp ráp/tách nắp, hai vật thể 3MF đa màu, hai STL hợp nhất và thể tích giao sau khi ép nắp xuống 4 mm. Nắp in úp mặt phẳng để giữ các mảng màu chung cao độ. Độ khít thực tế cần được xác nhận bằng mẫu in.
- Repo đích phát hành là `trancaodai1651/DoTo3D`. Từ 0.1.28, workflow tạo cả NSIS x64 và DMG Universal cài thủ công khi repo thiếu khóa ký updater. Khi có khóa tương ứng với public key trong Tauri, workflow giữ luồng Windows/macOS đã ký và tạo `latest.json`.
- Từ 0.1.22, đối chiếu mẫu in với cả [bộ bốn mẫu](https://www.tiktok.com/@dinostudio_in3d/video/7716922827869572372) và [quá trình lắp Hải Đăng](https://www.tiktok.com/@dinostudio_in3d/video/7715807824634187009). Giữ bố cục khoen ở giữa đỉnh, mặt thú có tay giơ lên, đế bám viền chữ tròn Nunito 1000, tên tối đa hai dòng. Mặc định dê Hải Đăng, có nhím Uyên Nhím, ngựa MUN, mèo Hồng Vân và hai mẫu thỏ, gấu. Các số đo do dự án chọn theo dưỡng MX, chưa có CAD gốc.
- `artwork.ts` là nguồn đường viền chung cho hình thu nhỏ, nắp đa màu và khắc đơn sắc. Chia vùng in từ trước ra sau để không chồng vật liệu. Worker lấy URL tuyệt đối từ trang vì bản desktop dùng đường dẫn tương đối. Switch mua ngoài chỉ hiện khi tách, không kèm vào file in.
- Mỗi khi hoàn tất một thay đổi sản phẩm DoTo3D, kiểm tra các đầu ra liên quan và chạy bốn lệnh chuẩn trong AGENTS.md. Cập nhật `HANDOVER.md`, `PROJECT_MEMORY.md`, hướng dẫn module và chỉ mục khi có thay đổi. Ghi rõ phần đã kiểm chứng, giới hạn, commit đã push và bản Windows trên GitHub. Với đợt phát hành, xác minh bộ cài, SHA-256, link tải và trạng thái cài thử. Tệp build ở GitHub Releases, không commit vào Git.
- Bambu Studio 2.9 có thể báo `invalid vector subscript` lúc xuất G-code nắp nhím/ngựa nếu thiếu `filament_start_gcode` cho các cuộn sau cuộn đầu. Từ 0.1.22, `threemfExport.ts` cấp mảng đầu và cuối trống theo số màu thực tế của từng file Bambu. Phải cắt lớp thử cả 3MF gộp lẫn nắp và đế riêng khi thay đổi cấu hình.
- Đã phát hành [Windows 0.1.22](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.22) từ `08da628` kèm gói mẫu có `Xem-mau.html`. 0.1.21 dừng trước phát hành. Xem mục 6 của HANDOVER.md để đối chiếu số liệu kiểm thử, liên kết và SHA-256. Khi sửa STL, kiểm tra tam giác sau khi tọa độ làm tròn về float32 và đếm cạnh trực tiếp trên tệp đã xuất.

### Pet Clicker từ 0.1.23

- Mục 7 của HANDOVER.md thay thế hướng dẫn cũ về giới hạn hai dòng và nắp luôn úp. Giữ tên 1–3 dòng hoặc trống, logo tùy chọn, chọn trực tiếp vùng 3D, bo viền trên bằng lưới tam giác và độ nổi từng vùng. Những chi tiết ghép cặp dùng chung cao độ. Không thay đổi dưỡng MX, hành trình 4 mm, khoen giữa Ø3,6 mm.
- Nắp nổi mặc định xuất ngửa, hỗ trợ cho 3MF có nắp, cần tự bật hỗ trợ khi dùng STL. Nắp phẳng xuất úp, không hỗ trợ. Kiểm tra cả hai đường đi và lưới STL sau float32. Mẫu lưu trong localStorage tại `doto3d-pet-collection-v1`. Bản nháp vẫn ở sessionStorage. Ảnh xử lý cục bộ thành đường viền và tối đa bốn nhóm màu, logo in theo màu tên.
- Bảng đối chiếu dùng khung hình gốc lưu cục bộ riêng. Không đưa ảnh TikTok, bản lưu riêng hay bộ cài vào Git. Khi bàn giao cần kèm kết quả xuất thử, kiểm tra cắt lớp nếu đổi mesh và xác minh bản phát hành Windows.

- Đã phát hành [v0.1.23](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.23), nguồn `14b3471`. Bộ cài trực tiếp x64 và gói mẫu đã tải lại, khớp SHA-256. Xem mục 7 trong HANDOVER.md. Gói mẫu có `Xem-mau.html` cho phép xoay bốn mô hình từ 3MF, xem chính diện và thử bấm. Kết quả kiểm tra gồm 142 bài đạt, một bỏ qua, 15 dự án cắt lớp và 10 STL kín.

### Pet Clicker 0.1.24

Giữ hình thú độc lập khi sửa tên. Đo chữ theo H, hai ô ban đầu và thêm tới sáu dòng, chuyển thirdLine sang extraLines khi mở mẫu cũ. Giữ riêng độ rộng hình, độ dày viền và phần nối tên. Hốc bên dưới mặt thú rỗng đến đáy 1,6 mm ngoài bốn vách dưỡng switch. Tùy chọn vát từ chân dùng cùng mesh trên preview và khi xuất. Có góc xem riêng đế và nắp. Xem HANDOVER.md mục 8 và README module.

Lưu ảnh đã tách màu và tệp phông trên máy bằng IndexedDB. Giữ 32 cặp màu, bộ màu người dùng và bộ sưu tập thiết kế độc lập. Phông Windows dùng ID trong danh sách được Rust liệt kê. Nút cập nhật nằm trong thanh công cụ, tránh thanh ngang phủ nội dung. Kiểm tra cả màn hình nhỏ, phông, hình học, cắt lớp, Git và Windows khi phát hành.

### 0.1.25 thay thế bản thử 0.1.24

Cắt lớp thử cho thấy chỉ khoét rỗng quanh MX có thể tốn dây hơn do tăng số vách trong. Mở dạng project Bambu, mặc định ghi infill 12% riêng object đế Pet Clicker. Có thể tắt ở phần thiết kế. Không áp đặt infill lên nắp hoặc module khác. Kiểm chứng bằng tổng chiều dài dây các màu ở đầu G-code vì cấu hình thử không cho số gram hợp lệ. Xem HANDOVER.md mục 9.

Đã công bố [Windows v0.1.25](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.25) từ b612985. Bộ cài thủ công và gói mẫu tải lại khớp SHA-256, không có chữ ký updater. Đế 3MF rỗng với infill 12% giảm 4,0–9,4% dây dự kiến so với đế cùng cỡ chưa khoét ở 20% trong phép thử Bambu. Lắp vật lý và giao diện khi đã đăng nhập Windows còn cần xác nhận. Xem bảng đo và giới hạn ở mục 9 HANDOVER.md.

## Pet Clicker 0.1.26 · Windows và hình dáng bốn mẫu

Bấm tên phía trên để nạp bộ mặc định mới. Bo viền 1,3 mm, dấu và nét Nunito được chừa khoảng theo hàng. Nhím và ngựa dùng bảng tên góc tròn bao trọn nhãn. Dê và mèo ôm theo nét chữ. Không đổi kích thước cơ khí MX theo góc nhìn. Giữ bản nháp 0.1.25 và bộ sưu tập đã có bằng ID phông cũ. Windows đọc tên hiển thị từ registry, chỉ mở TTF/OTF theo ID thuộc hai thư mục phông đã kiểm tra. Ảnh trong kho là dữ liệu đã tách mảng lưu cục bộ. Xem mục 10 HANDOVER.md.

Bản vá 0.1.27 kiểm tra thêm nắp MUN rộng 47,5 mm, bo 0,8 mm để bắt lỗi cạnh STL gấp đôi. Giữ phép mở 0,04 mm trước khi bo phần nổi và phép đếm cạnh sau ghi Float32. Xem HANDOVER.md mục 11.

[Windows 0.1.27](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.27) từ 05293d6 đã được cài và kiểm tra trực tiếp trên Windows. Xem HANDOVER.md mục 11 cho số đo, tệp và kiểm thử. Giới hạn phép mở 0,04 mm tại tay và móng của ngựa, dê. Đã kiểm tra nhập ảnh trên 0.1.25, mở lại trên 0.1.27 và tìm phông thật trong Windows. Bản mới dùng cỡ chữ 10 / 9 / 9,5 / 9,5 mm. Ảnh tham chiếu và bộ cài nằm ngoài Git. Chưa có kiểm chứng lắp switch thực tế.

## Pet Clicker 0.1.28 · Phông riêng và bốn mẫu đối chiếu

Bấm tên để nạp DoTo Round. Bản nháp dùng phông cũ vẫn giữ ID cũ. Nguồn phông ở `scripts/build-pet-font.py`, TTF đã đóng gói trong `apps/web/public/clicker-assets/fonts`. Giữ khoảng hở các dấu khi thu dòng. Màu phụ `trimColor` dành cho tai MUN và vằn tay Hồng Vân. Bộ màu cũ không có khóa này vẫn dùng được. Khi in nắp AMS4 bật gộp trước khi tách. Khoét phần dưới khoen bằng mặt phẳng 45° sau khi bo, tránh cắt trùng thành ở cao độ bắt đầu bo. Luôn thử cả MUN 47,5 mm bo 0,8 mm và dê 40 mm bo 1,4 mm. Xem HANDOVER.md mục 12.

Đã phát hành [0.1.28](https://github.com/trancaodai1651/DoTo3D/releases/tag/v0.1.28) từ `0056bb9` trên main. NSIS Windows x64, DMG macOS Universal và ZIP mẫu khớp SHA-256 công khai. Cài thủ công. Workflow kiểm tra cài, mở, gỡ trên Windows và gắn DMG, kiểm tra hai kiến trúc, mở trên máy chạy macOS. Mac ký ad hoc, chưa có công chứng Apple và chưa chạy riêng trên Intel. Xem HANDOVER.md mục 12 cho phép thử và giới hạn.
