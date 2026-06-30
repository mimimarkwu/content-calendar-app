import type { PlatformConfig } from "./types";

// Default platform set. Big 3 are first-class; the rest live under "Others".
// Users can promote/demote and reorder these in Settings (data-driven).
export const DEFAULT_PLATFORMS: PlatformConfig[] = [
  { id: "youtube", name: "YouTube", iconKey: "youtube", isFirstClass: true, order: 0 },
  { id: "instagram", name: "Instagram", iconKey: "instagram", isFirstClass: true, order: 1 },
  { id: "tiktok", name: "TikTok", iconKey: "tiktok", isFirstClass: true, order: 2 },
  { id: "linkedin", name: "LinkedIn", iconKey: "linkedin", isFirstClass: false, order: 3 },
  { id: "x", name: "X / Twitter", iconKey: "x", isFirstClass: false, order: 4 },
  { id: "facebook", name: "Facebook", iconKey: "facebook", isFirstClass: false, order: 5 },
  { id: "threads", name: "Threads", iconKey: "threads", isFirstClass: false, order: 6 },
  { id: "pinterest", name: "Pinterest", iconKey: "pinterest", isFirstClass: false, order: 7 },
  { id: "snapchat", name: "Snapchat", iconKey: "snapchat", isFirstClass: false, order: 8 },
  { id: "twitch", name: "Twitch", iconKey: "twitch", isFirstClass: false, order: 9 },
  { id: "bluesky", name: "Bluesky", iconKey: "bluesky", isFirstClass: false, order: 10 },
];

export function getPlatform(
  platforms: PlatformConfig[],
  id: string,
): PlatformConfig | undefined {
  return platforms.find((p) => p.id === id);
}

export function firstClass(platforms: PlatformConfig[]): PlatformConfig[] {
  return platforms.filter((p) => p.isFirstClass).sort((a, b) => a.order - b.order);
}

export function others(platforms: PlatformConfig[]): PlatformConfig[] {
  return platforms.filter((p) => !p.isFirstClass).sort((a, b) => a.order - b.order);
}
