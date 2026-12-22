# DoTo3D agent guide

## Quy tắc đọc nhanh (Tiết kiệm tối đa token — Không dò toàn dự án)

1. **Mở [FILE_INDEX.md](./FILE_INDEX.md) đầu tiên** để tìm đúng đường dẫn file cần sửa theo chức năng.
2. **Đọc [PROJECT_MEMORY.md](./PROJECT_MEMORY.md)** để nắm các quyết định kiến trúc & ràng buộc kỹ thuật.
3. Khi cần xem tổng quan cấu trúc hoặc thông tin bàn giao, xem [DIRECTORY_STRUCTURE.md](./DIRECTORY_STRUCTURE.md) và [HANDOVER.md](./HANDOVER.md).
4. Mỗi trang chạy như một module độc lập dưới `apps/web/src/modules/` được bọc trong `ModuleBoundary` để cô lập lỗi runtime.
5. Thanh tab cửa sổ kiểu Windows 11 được quản lý tại `apps/web/src/mvc/models/tabs.model.ts` và `apps/web/src/mvc/views/ExplorerTabBarView.tsx`; chiều cao chrome là `--ff-topbar-height: 84px`.
6. Geometry preview và geometry export là hai đường đi khác nhau: luôn kiểm tra cả preview Three.js và file xuất nếu lỗi liên quan mesh.
7. Không đưa secret, service-role key hoặc file build desktop lớn vào Git.

## Lệnh kiểm tra chuẩn

```powershell
corepack pnpm typecheck
corepack pnpm test
corepack pnpm --filter @hometown/web build
corepack pnpm --filter @hometown/api build
```
