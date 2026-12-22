import { useMemo } from 'react';
import { useI18n } from '../../lib/i18n';
import {
  DESKTOP_INSTALLERS,
  DESKTOP_RELEASE_ROOT,
} from '../../pages/downloads/DesktopDownloadButton';
import {
  detectUserPlatform,
  type DetectedPlatform,
} from '../models/platform.model';

export type { DetectedPlatform };
export { detectUserPlatform };

export interface DownloadAssetItem {
  id: 'windows' | 'macos';
  title: string;
  subtitle: string;
  description: string;
  href: string;
  badge: string;
  recommended: boolean;
}

export function useDownloadsController() {
  const { language } = useI18n();
  const isVi = language === 'vi';

  const platform = useMemo<DetectedPlatform>(() => {
    const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
    return detectUserPlatform(ua);
  }, []);

  const assets = useMemo<DownloadAssetItem[]>(
    () => [
      {
        id: 'windows',
        title: isVi ? 'DoTo3D cho Windows' : 'DoTo3D for Windows',
        subtitle: 'Windows 10 / 11 · x64 NSIS Installer',
        description: isVi
          ? 'Ứng dụng desktop Tauri tốc độ cao, hỗ trợ lưu file 3MF/STL trực tiếp, Clicker Lab, MeKey Studio, Flex Lamp, Model Maker và MakerWorld China.'
          : 'Native Tauri desktop app for Windows x64 with direct 3MF/STL saving, Clicker Lab, MeKey Studio, Flex Lamp, Model Maker, and MakerWorld China.',
        href: DESKTOP_INSTALLERS.windows,
        badge: 'v0.1.19+ · .exe',
        recommended: platform === 'windows',
      },
      {
        id: 'macos',
        title: isVi ? 'DoTo3D cho macOS' : 'DoTo3D for macOS',
        subtitle: 'Universal DMG · Apple Silicon & Intel',
        description: isVi
          ? 'Gói DMG Universal tương thích cả chip Apple M-series và Intel. Mở file DMG và kéo ứng dụng vào thư mục Applications để sử dụng offline.'
          : 'Universal macOS DMG supporting both Apple Silicon and Intel Macs. Open the disk image and drag DoTo3D into Applications for full offline capability.',
        href: DESKTOP_INSTALLERS.macos,
        badge: 'Universal · .dmg',
        recommended: platform === 'macos',
      },
    ],
    [isVi, platform],
  );

  const copy = useMemo(
    () =>
      isVi
        ? {
            eyebrow: 'TRUNG TÂM TẢI ỨNG DỤNG',
            title: 'Làm việc mượt mà cả trên Web lẫn Desktop.',
            intro:
              'Tải bản cài đặt DoTo3D Desktop chính thức. Tất cả bộ cài được ký số và phát hành tự động qua GitHub Releases.',
            downloadLabel: 'Tải xuống ngay',
            recommendedLabel: 'Khuyên dùng cho máy này',
            releaseLabel: 'Mở trang GitHub Releases',
            backLabel: 'Về bảng điều khiển',
            updaterTitle: 'Cập nhật ký số tự động (từ bản 0.1.19)',
            updaterNote:
              'Ứng dụng Desktop tự kiểm tra bản mới, xác minh chữ ký và cài đặt khi bạn đồng ý. Nếu bộ cài chưa xuất hiện ngay sau khi phát hành, GitHub Actions đang hoàn tất đóng gói.',
          }
        : {
            eyebrow: 'DOWNLOAD CENTER',
            title: 'Create seamlessly on Web and Desktop.',
            intro:
              'Download the official DoTo3D Desktop application. All installers are signed and published automatically via GitHub Releases.',
            downloadLabel: 'Download now',
            recommendedLabel: 'Recommended for your OS',
            releaseLabel: 'View GitHub Releases',
            backLabel: 'Back to Hub',
            updaterTitle: 'Signed auto-updates (since v0.1.19)',
            updaterNote:
              'The desktop app checks for updates, verifies signatures, and installs only with your confirmation. If an installer is temporarily missing right after a tag push, GitHub Actions is still building it.',
          },
    [isVi],
  );

  return {
    isVi,
    platform,
    assets,
    copy,
    releaseRoot: DESKTOP_RELEASE_ROOT,
  };
}
