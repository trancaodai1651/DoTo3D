# Web agent guide

Mỗi trang là một module độc lập nằm trong `src/modules/<module>/` và được bọc trong `ModuleBoundary`. Geometry dùng chung nằm trong `src/clicker` và `src/flexLamp`.

- Sửa route/layout trong `src/mvc/` hoặc `src/modules/<module>/`.
- Sau thay đổi React/TypeScript: chạy `corepack pnpm --filter @hometown/web typecheck` và `corepack pnpm --filter @hometown/web build`.
- Khi sửa canvas/Three.js: kiểm tra resize, pixel ratio, camera center và thao tác orbit/pan/zoom trong browser.
- Khi sửa download: kiểm tra cả URL ổn định và fallback về GitHub Releases.
