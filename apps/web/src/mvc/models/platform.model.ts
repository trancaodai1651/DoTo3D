export type DetectedPlatform = 'windows' | 'macos' | 'other';

export function detectUserPlatform(userAgent: string): DetectedPlatform {
  if (/Windows/i.test(userAgent)) return 'windows';
  if (
    /Macintosh|Mac OS X/i.test(userAgent) &&
    !/iPhone|iPad|iPod/i.test(userAgent)
  ) {
    return 'macos';
  }
  return 'other';
}
