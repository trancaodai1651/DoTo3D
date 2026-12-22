# DoTo3D

Modular MVC 3D creation platform with Windows 11 File Explorer-style tabbed workspaces, isolated lazy-loaded modules, automatic system theming, and built-in authentication.

## Quick Documentation Lookup

- **[HANDOVER.md](./HANDOVER.md)** — Tài liệu bàn giao dự án & thông tin đăng nhập.
- **[PROJECT_MEMORY.md](./PROJECT_MEMORY.md)** — Bộ nhớ kỹ thuật, quy ước MVC, UI/UX và ràng buộc hệ thống.
- **[DIRECTORY_STRUCTURE.md](./DIRECTORY_STRUCTURE.md)** — Cây thư mục đầy đủ toàn dự án.
- **[FILE_INDEX.md](./FILE_INDEX.md)** — Bảng tra cứu chức năng từng file (cần sửa gì mở đúng file đó).

## Quick start

```bash
corepack enable
corepack pnpm install
corepack pnpm dev
```

Run the API in a second terminal when needed:

```bash
corepack pnpm dev:api
```

## Verification commands

```bash
corepack pnpm typecheck
corepack pnpm test
corepack pnpm --filter @hometown/web build
corepack pnpm --filter @hometown/api build
```
