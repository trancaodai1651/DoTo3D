# MakerWorld China: vì sao có thể tải 3MF?

Kiểm tra ngày 07/11/2026. Trang tham chiếu: <https://mwc.3dhubvn.net/>.

## Luồng thực tế quan sát được

Trang phục vụ frontend DMbuddy. JavaScript công khai gọi các endpoint cùng máy chủ:

1. `GET /api/v1/makerworld/public/china/stats`: số lượt và hạn mức.
2. `POST /api/v1/makerworld/public/china/resolve` với `{ "url": "https://makerworld.cn/zh/models/..." }`: lấy `model_id`, thông tin thiết kế và `instances` có `profileId`.
3. `POST /api/v1/makerworld/public/china/download` với `{ "model_id": 123, "profile_id": 456 }`: nhận dữ liệu nhị phân 3MF. Các mã ở đây chỉ minh họa.

Trình duyệt nhận file từ backend của DMbuddy, không tự lấy file bằng HTML của trang. Backend riêng của website không công khai trong bundle; không thể khẳng định tài khoản hoặc cách cấu hình nội bộ của họ chỉ từ frontend.

Tài liệu và client nguồn mở Bambuddy mô tả cơ chế: lấy metadata, dùng phiên Bambu Cloud đúng khu vực để xin URL tải có chữ ký, sau đó lấy 3MF từ CDN. URL có chữ ký cấp quyền cho một tài nguyên trong thời gian hữu hạn; nó không phải mật khẩu tài khoản. Frontend công khai của trang tham chiếu không chứa token Bambu cần cho luồng tải của backend.

Nguồn kỹ thuật: [tài liệu MakerWorld của Bambuddy](https://wiki.bambuddy.cool/features/makerworld/), [client nguồn mở hiện tại](https://github.com/maziggy/bambuddy/tree/main/backend/app/services/model_providers/makerworld). FormaForgeDT triển khai giao diện và adapter riêng; không chép backend riêng của website.

## Giới hạn 20 file/ngày

Response `stats` và giao diện xác nhận `daily_limit: 20`, `remaining_downloads`, `resets_at`; đây là quota **chung toàn website**, đặt lại lúc 00:00 UTC+7. Lượt tải lỗi không trừ theo thông báo của website. Quota do máy chủ thực thi. Sửa JavaScript hoặc nhân bản giao diện không xóa được quota.

Kiểm tra runtime cùng ngày: xem được mẫu `752566`, profile `35386466`; thao tác tải thật trả thông báo Bambu đang tạm chặn máy chủ DMbuddy bằng **HTTP 418** (challenge chống lạm dụng). Đã dừng thử lại theo thông báo upstream. Vì vậy chưa có file 3MF tải thành công qua máy chủ dùng chung trong lượt kiểm tra này; không coi metadata hoặc build thành công là bằng chứng tải thành công.

FormaForgeDT hỗ trợ hai đường:

- **Dùng chung**: gọi đúng API của trang tham chiếu; giữ nguyên quota, hiển thị lượt còn lại và lỗi upstream, không xoay IP hoặc né hạn mức. Browser cần API FormaForgeDT vì upstream không trả CORS cho domain khác; desktop gọi qua Rust.
- **Cá nhân trên desktop**: dùng access token Bambu China của chính người dùng. Metadata từ `https://api.bambulab.cn/v1/design-service/design/{model_id}`; tìm instance có `profileId` đã chọn, xin URL qua `instance/{instance_id}/f3mf?type=download`, tải từ CDN cho phép. Không đặt quota 20 cục bộ. Quyền tài khoản, CAPTCHA, khu vực, giới hạn MakerWorld và thay đổi API vẫn áp dụng. Không cam kết tải mọi mẫu hoặc tải không giới hạn. Cần tài khoản China hợp lệ để kiểm thử thành công đường này.

Token chỉ ở RAM của trang, xóa khi rời trang; native gửi bearer tới Bambu China, không gửi cho DMbuddy/CDN, không lưu log hoặc Git. File lưu qua hộp thoại native, kiểm tra đầu ZIP và giới hạn 512 MB; file đích chỉ thay sau khi tải xong. Tuân thủ giấy phép của tác giả khi dùng/chia sẻ mẫu.

## Chạy và phát hành

`corepack pnpm dev:api` (port 8787), `corepack pnpm dev:web`, mở `/#/makerworld`. Vite proxy `/api/makerworld` sang backend. Web production đặt `VITE_API_URL` tới backend đã triển khai; GitHub Pages tự nó không chạy API. Desktop không cần backend FormaForgeDT cho tính năng này.

App từ 0.1.19 kiểm tra feed GitHub Releases sau khởi động và mỗi 4 giờ, có nút kiểm tra thủ công. Có bản mới thì hiện thông báo. Chỉ khi chọn **Đồng ý cập nhật**, app tải gói, xác minh chữ ký Tauri, cài đặt và khởi động lại. Chọn **Để sau** không tải/cài. App 0.1.18 trở về trước cần cài 0.1.19 một lần vì chưa có updater.

Hướng dẫn chính thức: [Tauri Updater](https://v2.tauri.app/plugin/updater/). Chữ ký updater xác thực gói cập nhật; đây không phải chứng thư Authenticode/Apple notarization.
