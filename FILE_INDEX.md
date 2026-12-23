# FILE_INDEX.md — Bảng Tra cứu Nhanh Chức năng Từng File

> **Cách dùng:** Khi cần sửa hoặc nâng cấp một tính năng cụ thể, **tra đúng bảng bên dưới** và mở trực tiếp file tương ứng — không cần quét toàn bộ dự án.

---

## 1. Cần sửa gì → Mở ngay file nào? (Quick Lookup)

| Nhu cầu thay đổi | File cần mở trực tiếp |
| :--- | :--- |
| Đổi tài khoản / mật khẩu / logic đăng nhập | `apps/web/src/modules/auth/auth.model.ts` |
| Đổi giao diện trang Đăng nhập (`/login`) | `apps/web/src/modules/auth/LoginView.tsx` |
| Sửa hành vi Tab Windows 11 (mở, đóng, lưu tab) | `apps/web/src/mvc/models/tabs.model.ts` + `apps/web/src/mvc/views/ExplorerTabBarView.tsx` |
| Sửa giao diện thanh trên cùng (Topbar, Drawer, Logout) | `apps/web/src/mvc/views/AppShellView.tsx` |
| Sửa bảng tìm kiếm nhanh `Ctrl+K` | `apps/web/src/mvc/views/CommandPaletteView.tsx` |
| Đổi màu sắc, font chữ, Dark/Light, style Tab Windows 11 | `apps/web/src/mvc/views/design-system.css` |
| Đồng bộ CSS cho từng workspace 3D bên trong | `apps/web/src/mvc/views/unified-workspaces.css` |
| Đổi logic Nền theo hệ thống (System / Light / Dark) | `apps/web/src/mvc/models/theme.model.ts` + `apps/web/src/mvc/controllers/useAppShellController.tsx` |
| Thêm / ẩn / đổi mô tả module trên Dashboard | `apps/web/src/mvc/models/toolRegistry.model.ts` |
| Thêm / gỡ một trang module mới vào Router | `apps/web/src/modules/registry.ts` + tạo `apps/web/src/modules/<id>/index.tsx` |
| Sửa màn hình báo lỗi cô lập khi module crash | `apps/web/src/mvc/views/ModuleBoundary.tsx` |
| Sửa giao diện Dashboard (`/`) | `apps/web/src/mvc/views/DashboardView.tsx` + `useDashboardController.ts` |
| Sửa trang Tải ứng dụng (`/downloads`) | `apps/web/src/mvc/views/DownloadsView.tsx` + `useDownloadsController.ts` + `DesktopDownloadButton.tsx` |
| Sửa trang MakerWorld China (`/makerworld`) | `apps/web/src/mvc/views/MakerworldView.tsx` + `useMakerworldController.ts` + `apps/web/src/pages/makerworld/client.ts` |
| Sửa giao diện & Shadow DOM của Clicker Lab / Vector / Flex | `apps/web/src/ClickerWorkspacePage.tsx` + `apps/web/src/clicker/ui/index.ts` |
| Sửa MeKey Studio (`/mekey-studio`) | `apps/web/src/pages/mekey-studio/MekeyStudioPage.tsx` + `mekey-parity.css` + `geometry.worker.ts` |
| Sửa Clicker Móc Khóa Thú (`/pet-clicker`) | `apps/web/src/modules/pet-clicker/index.tsx`, `model.ts`, `artwork.ts` (đường viền 6 thú), `geometry.ts`, `geometry.worker.ts`, `lettering.ts`, `assets.ts`, `DesignControls.tsx`, `pet-clicker.css`, `apps/desktop/src-tauri/src/fonts.rs` |
| Sửa Flex Lamp (`/flex-lamp`) | `apps/web/src/FlexLampWorkspacePage.tsx` + `apps/web/src/pages/flex-lamp/flex-lamp.css` + `apps/web/src/flexLamp/geometry.ts` |
| Sửa Model Maker / OpenSCAD (`/parametric-model-maker`) | `apps/web/src/pages/parametric-model-maker/ParametricModelMakerPage.tsx` + `workspace-ui.css` + `wavyGeometry.ts` |
| Sửa từ điển song ngữ VI / EN | `apps/web/src/lib/i18n.tsx` |
| Sửa API Endpoint / Controller / Route backend | `services/api/src/mvc/routes/index.ts` + `services/api/src/mvc/controllers/*.ts` |
| Sửa Desktop Tauri / lưu file native / Auto-updater | `apps/desktop/src-tauri/tauri.conf.json` + `apps/desktop/src-tauri/src/lib.rs` + `updates.rs` + `makerworld.rs` |

---

## 2. Chi tiết File Frontend — Lõi MVC (`apps/web/src/mvc/`)

| File | Vai trò & Export chính |
| :--- | :--- |
| `apps/web/src/mvc/index.ts` | Barrel export toàn bộ Models, Controllers, Views, Router |
| `apps/web/src/mvc/models/toolRegistry.model.ts` | `TOOL_REGISTRY` (12 module), `TOOL_CATEGORIES`, `findToolByPath`, `filterTools`, `normalizeSearchText`, `getCategoryCounts` |
| `apps/web/src/mvc/models/theme.model.ts` | `DEFAULT_THEME_PREFERENCE` (`'system'`), `detectSystemTheme`, `resolveEffectiveTheme`, `cycleThemePreference`, `applyThemeToDocument` |
| `apps/web/src/mvc/models/tabs.model.ts` | Quản lý tab kiểu Windows 11: `createHomeTab`, `openOrActivateTab`, `closeWorkspaceTab`, `loadTabsState`, `saveTabsState` |
| `apps/web/src/mvc/models/navigation.model.ts` | Lưu/đọc lịch sử mở gần đây (`doto3d-recent-tools`) và module ghim (`doto3d-pinned-tools`) |
| `apps/web/src/mvc/models/platform.model.ts` | `detectUserPlatform(userAgent)` nhận diện Windows / macOS / Other |
| `apps/web/src/mvc/controllers/useAppShellController.tsx` | `AppShellProvider`, `useAppShellController`: quản lý Theme theo hệ thống, Tabs Win11, Drawer, Command Palette (`Ctrl+K`), Recents, Pins |
| `apps/web/src/mvc/controllers/useDashboardController.ts` | Logic tìm kiếm, lọc theo danh mục, lọc đã ghim, chế độ lưới trên Dashboard |
| `apps/web/src/mvc/controllers/useDownloadsController.ts` | Danh sách bộ cài Windows/macOS, gợi ý theo hệ điều hành và nội dung song ngữ |
| `apps/web/src/mvc/controllers/useMakerworldController.ts` | State & API gọi `stats`, `resolve`, `download` 3MF từ MakerWorld China, timer cooldown |
| `apps/web/src/mvc/views/ExplorerTabBarView.tsx` | Thanh Tab kiểu Windows 11 File Explorer (bo góc, đường cong đáy tab active, nút `+`, đóng `×`, chuột giữa) |
| `apps/web/src/mvc/views/AppShellView.tsx` | Khung ứng dụng thống nhất: Tab Strip + Thanh địa chỉ/tìm kiếm + Drawer danh mục + Theme/Ngôn ngữ/Đăng xuất |
| `apps/web/src/mvc/views/CommandPaletteView.tsx` | Hộp thoại chuyển nhanh module bằng phím tắt `Ctrl+K` |
| `apps/web/src/mvc/views/ModuleBoundary.tsx` | `ModuleBoundary`: ErrorBoundary + Suspense cô lập lỗi cho từng module trang |
| `apps/web/src/mvc/views/DashboardView.tsx` | Giao diện Trang chủ DoTo3D |
| `apps/web/src/mvc/views/DownloadsView.tsx` | Giao diện Trung tâm tải bản Desktop |
| `apps/web/src/mvc/views/MakerworldView.tsx` | Giao diện MakerWorld China |
| `apps/web/src/mvc/views/ToolIcon.tsx` | Ánh xạ `ToolIconId` sang icon `lucide-react` |
| `apps/web/src/mvc/views/design-system.css` | Hệ thống Design Tokens (`--ff-*`), Dark/Light, Windows 11 Tabs, Login, Dashboard, Reusable Primitives |
| `apps/web/src/mvc/views/unified-workspaces.css` | Lớp CSS đồng bộ hóa toàn bộ workspace 3D (Clicker, MeKey, Flex Lamp, Model Maker) khớp thanh chrome 84px |
| `apps/web/src/mvc/routes/AppRouter.tsx` | Bảo vệ route theo trạng thái đăng nhập & tự động mount từng module từ `ISOLATED_PAGE_MODULES` vào `ModuleBoundary` |

---

## 3. Chi tiết File Các Module Cô lập (`apps/web/src/modules/`)

| File | Chức năng |
| :--- | :--- |
| `apps/web/src/modules/registry.ts` | Danh sách khai báo `ISOLATED_PAGE_MODULES` (`React.lazy`) |
| `apps/web/src/modules/auth/auth.model.ts` | Xác thực `admin`/`Dai1651` và lưu/xóa session |
| `apps/web/src/modules/auth/useAuthController.tsx` | `AuthProvider`, `useAuthController` (`login`, `logout`, `isAuthenticated`) |
| `apps/web/src/modules/auth/LoginView.tsx` | Màn hình đăng nhập DoTo3D |
| `apps/web/src/modules/dashboard/index.tsx` | Entrypoint cô lập của Dashboard |
| `apps/web/src/modules/downloads/index.tsx` | Entrypoint cô lập của Downloads |
| `apps/web/src/modules/makerworld/index.tsx` | Entrypoint cô lập của MakerWorld China |
| `apps/web/src/modules/clicker-lab/index.tsx` | Entrypoint cô lập của Clicker Lab |
| `apps/web/src/modules/clicker-generator/index.tsx` | Entrypoint cô lập của Clicker Generator |
| `apps/web/src/modules/pet-clicker/index.tsx` | 6 mẫu thú MX, đế rỗng, tên tối đa 6 dòng, phông DoTo Round (`scripts/build-pet-font.py`, `apps/web/public/clicker-assets/fonts/DoTo-Round.ttf`) và bộ màu, PNG, 3MF ghép/tách và STL. Xem `StudioControls.tsx`, `collection.ts`, `image.ts` cho ảnh, logo và bộ sưu tập, `fillet.ts` và `relief.ts` cho bo mép và vùng nổi |
| `apps/web/src/modules/mekey-studio/index.tsx` | Entrypoint cô lập của MeKey Studio |
| `apps/web/src/modules/multi-color/index.tsx` | Entrypoint cô lập của Multi Color |
| `apps/web/src/modules/svg-layers/index.tsx` | Entrypoint cô lập của SVG Layers |
| `apps/web/src/modules/image-vectorizer/index.tsx` | Entrypoint cô lập của Image Vectorizer |
| `apps/web/src/modules/flex-keychain/index.tsx` | Entrypoint cô lập của Flex Keychain Text |
| `apps/web/src/modules/flex-organizer/index.tsx` | Entrypoint cô lập của Flex Organizer |
| `apps/web/src/modules/flex-lamp/index.tsx` | Entrypoint cô lập của Flex Lamp |
| `apps/web/src/modules/parametric-model-maker/index.tsx` | Entrypoint cô lập của Model Maker (OpenSCAD) |

---

## 4. Chi tiết Engine 3D & Workspace Chuyên sâu (`apps/web/src/`)

| Khu vực / File | Vai trò chính |
| :--- | :--- |
| `apps/web/src/main.tsx`, `App.tsx` | Bootstrap React, thứ tự nạp CSS chuẩn và cây Provider (`HashRouter → LanguageProvider → AuthProvider → AppShellProvider`) |
| `apps/web/src/ClickerWorkspacePage.tsx` | Host Shadow DOM cho Clicker Lab, Flex Keychain, Flex Organizer, Multi Color, SVG Layers, Image Vectorizer (đồng bộ Dark/Light) |
| `apps/web/src/clicker/app/` (`model.ts`, `view.ts`, `controller.ts`) | Lõi MVC nội bộ của Clicker Engine |
| `apps/web/src/clicker/core/engine.ts` | Quản lý Web Worker hình học Clicker & vòng đời build mesh |
| `apps/web/src/clicker/geometry/*` | Xây dựng khối 3D clicker, hybrid, blocks, flex keychain, extrude layers, import 3MF |
| `apps/web/src/clicker/image/*` | Giải mã ảnh, tách nền, lượng tử hóa màu (`quantize.ts`), dò biên (`trace.ts`), font chữ & icon |
| `apps/web/src/clicker/export/*` | Xuất file `3MF` đa màu (`threemfExport.ts`), `STL` (`stlExport.ts`), cấu hình flush slicer |
| `apps/web/src/clicker/features/*` | 6 sub-feature chuyên biệt: `blocks`, `flexKeychain`, `flexOrganizer`, `imageVectorizer`, `multiColor`, `svgLayers` |
| `apps/web/src/clicker/viewer/viewer.ts` | Three.js WebGL viewport dùng chung cho Clicker & MeKey Studio |
| `apps/web/src/FlexLampWorkspacePage.tsx` + `src/flexLamp/*` | Giao diện 3D + thuật toán dựng chao đèn họa tiết/ảnh + gắn cổ socket MH001 |
| `apps/web/src/pages/mekey-studio/*` | Giao diện tạo móc khóa chữ hàng loạt (`MekeyStudioPage.tsx`), model dữ liệu, worker dựng khối 3D & CSS đồng bộ |
| `apps/web/src/pages/parametric-model-maker/*` | Giao diện Model Maker (`ParametricModelMakerPage.tsx`), CodeMirror OpenSCAD (`CodeEditor.tsx`), 3D Viewer (`ModelViewer.tsx`), thư viện font (`FontLibrary.tsx`), worker Wavy & SCAD, xuất 3MF/STL |
| `apps/web/src/pages/makerworld/client.ts` | Chuẩn hóa link MakerWorld China (`parseChinaUrl`), kiểm tra link an toàn (`safeLink`) và gọi API/Tauri |
| `apps/web/src/pages/downloads/*` | Nút tải theo OS (`DesktopDownloadButton.tsx`) & hộp thoại tự cập nhật Desktop (`DesktopUpdater.tsx`) |
| `apps/web/src/lib/*` | `i18n.tsx` (từ điển VI/EN), `downloadFile.ts` (lưu file browser hoặc native Tauri), `api.ts`, `supabase.ts` |

---

## 5. Backend Fastify MVC (`services/api/`), Packages & Desktop

| File | Vai trò chính |
| :--- | :--- |
| `services/api/src/app.ts` | `createApiApp()` khởi tạo Fastify + CORS + Helmet + Rate Limit + MVC Routes |
| `services/api/src/index.ts` | Khởi chạy server lắng nghe `API_PORT` (mặc định `8787`) |
| `services/api/src/mvc/routes/index.ts` | Đăng ký toàn bộ route (`/health`, `/api/products`, `/api/orders`, `/api/admin/*`, `/api/makerworld/*`) |
| `services/api/src/mvc/controllers/*.ts` | `health.controller.ts`, `catalog.controller.ts`, `order.controller.ts`, `admin.controller.ts` |
| `services/api/src/mvc/models/index.ts` | Facade gom các model domain (`catalog`, `order`, `admin`, `db`) |
| `services/api/src/makerworld.ts` | Proxy cố định & kiểm tra an toàn cho API MakerWorld China |
| `services/api/test/apiMvc.test.ts` | Integration test tự động kiểm tra mọi endpoint API MVC |
| `packages/types/src/index.ts` | Schema Zod & types chia sẻ giữa Web, API, Geometry |
| `packages/geometry/src/index.ts` | Thư viện xử lý hình học thuần TS, kiểm tra FDM, xuất STL/3MF |
| `packages/geometry/test/webMvc.test.ts` | Unit test cho Tool Registry, System Theme, Auth (`admin`/`Dai1651`), Windows 11 Tabs, Navigation |
| `packages/geometry/test/*.test.ts` | 14 bộ test tự động cho Clicker, Model Maker, MakerWorld, Manifold CSP, Desktop Download, Updater Manifest |
| `apps/desktop/src-tauri/src/lib.rs` | Lệnh Tauri Desktop (`desktop_status`, `save_export_file`) |
| `apps/desktop/src-tauri/src/makerworld.rs` | Lệnh Rust gọi trực tiếp MakerWorld China & lưu file 3MF xuống ổ cứng |
| `apps/desktop/src-tauri/src/updates.rs` | Kiểm tra & cài đặt bản cập nhật ký số Tauri Updater |
| `scripts/create-updater-manifest.mjs` | Tạo `latest.json` chứa chữ ký số cho Windows & macOS Universal |
