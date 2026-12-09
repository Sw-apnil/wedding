export const FREE_PROMO_LABEL = "Free till 15 Dec 2026";

export function isFreeLaunchActive(): boolean {
  return process.env.NEXT_PUBLIC_DISABLE_FREE_PROMO !== "true";
}
