# DIRECTORY_STRUCTURE.md — Cấu trúc Thư mục Dự án DoTo3D

```text
DoTo3D/
├── AGENTS.md                         # Hướng dẫn định tuyến phạm vi cho AI Agent
├── ARCHITECTURE.md                   # Tổng quan kiến trúc Modular MVC
├── HANDOVER.md                       # Tài liệu bàn giao dự án
├── PROJECT_MEMORY.md                 # Bộ nhớ dự án, quy ước và ràng buộc kỹ thuật
├── DIRECTORY_STRUCTURE.md            # File này — sơ đồ cấu trúc thư mục
├── FILE_INDEX.md                     # Bảng tra cứu chức năng từng file (Tra nhanh 1 bước)
├── README.md                         # Giới thiệu & lệnh chạy nhanh
├── package.json                      # Workspace scripts (dev, build, test, typecheck)
├── pnpm-workspace.yaml               # Khai báo monorepo packages
├── tsconfig.base.json                # Cấu hình TypeScript nền
│
├── .github/workflows/                # CI/CD GitHub Actions
│   ├── ci.yml                        # Typecheck + Test + Build Web & API
│   ├── deploy-pages.yml              # Build & deploy tĩnh lên GitHub Pages (/DoTo3D/)
│   └── release-desktop.yml           # Build & ký số Windows NSIS + macOS Universal DMG
│
├── apps/
│   ├── web/                          # Ứng dụng Frontend React + Vite + Three.js
│   │   ├── index.html                # HTML gốc & Google Fonts (Plus Jakarta Sans, Space Grotesk, JetBrains Mono)
│   │   ├── vite.config.ts            # Cấu hình Vite, proxy /api/makerworld, Manifold CSP plugin
│   │   ├── build/
│   │   │   └── manifoldCspPlugin.ts  # Plugin vá Manifold WASM tương thích CSP Tauri
│   │   ├── public/
│   │   │   ├── doto3d-icon.svg       # Biểu tượng chính thức DoTo3D
│   │   │   ├── clicker-assets/       # Model 3MF switch MX, blocks, fonts, icon mẫu
│   │   │   ├── flex-lamp-assets/     # Model GLB đèn MH001 & ảnh card chế độ
│   │   │   └── parametric-maker-assets/ # Fonts, thư viện OpenSCAD & preset mẫu
│   │   └── src/
│   │       ├── main.tsx              # Entrypoint mount React & nạp thứ tự CSS chuẩn
│   │       ├── App.tsx               # Khung ứng dụng gốc (Router + i18n + Auth + Shell)
│   │       ├── mvc/                  # ★ LÕI MVC DÙNG CHUNG & HỆ THỐNG UI/UX ĐỒNG BỘ
│   │       │   ├── index.ts          # Barrel export toàn bộ MVC core
│   │       │   ├── models/           # Pure TS Models (toolRegistry, theme, tabs, navigation, platform)
│   │       │   ├── controllers/      # Hooks/Context (AppShell, Dashboard, Downloads, MakerWorld)
│   │       │   ├── views/            # Giao diện chuẩn (TabBar Win11, AppShell, CommandPalette, Dashboard, Downloads, MakerWorld, ModuleBoundary, CSS Design System)
│   │       │   └── routes/           # AppRouter động bọc từng module trong ModuleBoundary
│   │       ├── modules/              # ★ MỖI TRANG LÀ 1 MODULE ĐỘC LẬP (Lazy-loaded & Cô lập lỗi)
│   │       │   ├── registry.ts       # Bảng đăng ký module lazy-load
│   │       │   ├── auth/             # Module đăng nhập (admin / Dai1651)
│   │       │   ├── dashboard/        # Module trang chủ / bảng điều khiển
│   │       │   ├── downloads/        # Module tải bản Desktop
│   │       │   ├── makerworld/       # Module MakerWorld China
│   │       │   ├── clicker-lab/      # Module Clicker Lab
│   │       │   ├── clicker-generator/# Module Clicker Generator
│   │       │   ├── pet-clicker/      # 6 mẫu, hốc MX rỗng, vát nổi, kho ảnh, phông, bộ màu, logo, PNG / 3MF / STL
│   │       │   ├── mekey-studio/     # Module MeKey Studio
│   │       │   ├── multi-color/      # Module Multi Color
│   │       │   ├── svg-layers/       # Module SVG Layers
│   │       │   ├── image-vectorizer/ # Module Image Vectorizer
│   │       │   ├── flex-keychain/    # Module Flex Keychain Text
│   │       │   ├── flex-organizer/   # Module Flex Organizer
│   │       │   ├── flex-lamp/        # Module Flex Lamp
│   │       │   └── parametric-model-maker/ # Module Model Maker (OpenSCAD)
│   │       ├── clicker/              # Engine hình học, ảnh, Shadow DOM UI & export 3MF/STL cho nhóm Clicker/Flex/Vector
│   │       ├── flexLamp/             # Engine hình học & worker tạo chao đèn Flex Lamp
│   │       ├── pages/                # Cài đặt chi tiết từng workspace (clicker, downloads, flex-lamp, makerworld, mekey-studio, parametric-model-maker, public-tools, admin, storefront)
│   │       ├── components/           # Thành phần dùng chung kế thừa (Shell, LampViewer, Cart/Catalog Context)
│   │       └── lib/                  # Tiện ích (i18n, api, downloadFile, supabase, cart, project)
│   │
│   └── desktop/                      # Vỏ ứng dụng Desktop Tauri 2
│       └── src-tauri/
│           ├── Cargo.toml            # Dependencies Rust
│           ├── tauri.conf.json       # Cấu hình cửa sổ DoTo3D, CSP, NSIS/DMG, Updater
│           └── src/
│               ├── main.rs           # Entrypoint nhị phân desktop
│               ├── lib.rs            # Tauri commands (desktop_status, save_export_file)
│               ├── makerworld.rs     # Gọi trực tiếp MakerWorld China & lưu 3MF native
│               └── updates.rs        # Kiểm tra & cài đặt bản cập nhật có chữ ký
│
├── services/
│   └── api/                          # ★ BACKEND FASTIFY MVC
│       ├── src/
│       │   ├── app.ts                # Factory createApiApp() (dùng chung cho server & test)
│       │   ├── index.ts              # Khởi chạy HTTP server (mặc định port 8787)
│       │   ├── mvc/
│       │   │   ├── models/           # Facade xuất model domain
│       │   │   ├── controllers/      # health, catalog, order, admin controllers
│       │   │   └── routes/           # Đăng ký toàn bộ HTTP endpoints
│       │   ├── catalog.ts            # Dữ liệu catalog & tính giá server-side
│       │   ├── order.ts              # Nghiệp vụ tạo/truy vấn/cập nhật đơn hàng & xác thực Admin
│       │   ├── admin.ts              # Thống kê overview, geometry & cấu hình cửa hàng
│       │   ├── makerworld.ts         # Proxy an toàn tới MakerWorld China
│       │   ├── db.ts                 # Kết nối Supabase / chế độ memory fallback
│       │   ├── email.ts              # Gửi email SMTP
│       │   ├── email-template.ts     # Mẫu email xác nhận đơn hàng
│       │   ├── env.ts                # Nạp biến môi trường .env
│       │   └── seed.ts               # Script seed dữ liệu mẫu
│       └── test/
│           └── apiMvc.test.ts        # Integration test Fastify API MVC
│
├── packages/
│   ├── types/src/index.ts            # Schema Zod & TypeScript types dùng chung
│   └── geometry/
│       ├── vitest.config.ts          # Cấu hình Vitest (testTimeout 30s cho WASM)
│       ├── src/index.ts              # Thư viện hình học thuần TS (STL/3MF/FDM validation)
│       └── test/                     # 15 file test tự động (Geometry, Clicker, Model Maker, MakerWorld, Web MVC/Auth/Tabs)
│
├── scripts/                          # Script hỗ trợ build & phát hành
│   ├── create-updater-manifest.mjs   # Tạo file latest.json có chữ ký cho Tauri Updater
│   ├── sync-parametric-maker-assets.mjs # Đồng bộ asset font/thư viện cho Model Maker
│   └── validate-parametric-export.mjs # Kiểm tra file export Model Maker
│
├── supabase/migrations/              # Lược đồ SQL Postgres & chính sách RLS
└── docs/                             # Tài liệu tham khảo bổ sung (PROJECT-MAP, MAKERWORLD-CHINA, QA)
```
