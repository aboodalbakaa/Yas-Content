export function buildDestination(template: string, code: string, campaignSlug: string): string {
  const withCode = template.replaceAll("{code}", encodeURIComponent(code));
  const url = new URL(withCode);
  url.searchParams.set("utm_source", "yas");
  url.searchParams.set("utm_medium", "influencer");
  url.searchParams.set("utm_campaign", campaignSlug);
  url.searchParams.set("ref", code);
  return url.toString();
}

export const BOT_UA = /bot|crawl|spider|preview|facebookexternalhit/i;

export function trackingUrl(appUrl: string, code: string): string {
  return `${appUrl.replace(/\/$/, "")}/r/${code}`;
}
