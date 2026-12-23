# Project map

## Isolated Page Modules (`apps/web/src/modules/`)

| Module | Route chính | Boundary | Ghi chú |
| --- | --- | --- | --- |
| Auth | `/login` | `apps/web/src/modules/auth` | Đăng nhập bảo vệ toàn hệ thống |
| Dashboard | `/` | `apps/web/src/modules/dashboard` | Bảng điều khiển tìm kiếm & phân loại module |
| Downloads | `/downloads` | `apps/web/src/modules/downloads` | Bộ cài Desktop Windows/macOS |
| MakerWorld China | `/makerworld` | `apps/web/src/modules/makerworld` | Xem cấu hình bàn in và tải file 3MF |
| Clicker Lab | `/clicker` | `apps/web/src/modules/clicker-lab` | Tạo clicker MX từ ảnh/SVG/icon/chữ |
| Clicker Generator | `/Clicker-Generator` | `apps/web/src/modules/clicker-generator` | Giao diện chuẩn Clicker Generator |
| Clicker Móc Khóa Thú | `/pet-clicker` | `apps/web/src/modules/pet-clicker` | 6 mẫu hoặc kho ảnh, đế rỗng MX, vát nổi, tên tới 6 dòng, phông Windows, bộ màu, logo, bộ sưu tập, PNG, 3MF ghép/tách và STL |
| MeKey Studio | `/mekey-studio` | `apps/web/src/modules/mekey-studio` | Tạo hàng loạt móc khóa chữ đa màu 3MF |
| Multi Color | `/multi-color` | `apps/web/src/modules/multi-color` | Tách ảnh màu phẳng thành lớp AMS |
| SVG Layers | `/svg-layers` | `apps/web/src/modules/svg-layers` | Dựng khối các lớp vector SVG |
| Image Vectorizer | `/image-vectorizer` | `apps/web/src/modules/image-vectorizer` | Chuyển ảnh bitmap sang vector SVG |
| Flex Keychain | `/flex-keychain` | `apps/web/src/modules/flex-keychain` | Móc khóa chữ khớp nối |
| Flex Organizer | `/flex-organizer` | `apps/web/src/modules/flex-organizer` | Khay chia ngăn theo kích thước mm |
| Flex Lamp | `/flex-lamp` | `apps/web/src/modules/flex-lamp` | Chao đèn từ hoa văn, ảnh hoặc model 3D |
| Model Maker | `/parametric-model-maker` | `apps/web/src/modules/parametric-model-maker` | Chữ lượn sóng, OpenSCAD, font và xuất 3MF/STL |

## Data and build

- `apps/web`: React, TypeScript, Vite, Three.js, Manifold WASM.
- `apps/desktop`: Tauri 2 shell, Rust commands, NSIS/DMG packaging.
- `services/api`: Fastify Modular MVC API service.
- `packages/*`: shared types and geometry engines.
- `supabase/migrations`: SQL schema and RLS policies.
