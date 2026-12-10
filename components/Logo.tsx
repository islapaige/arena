// Our logo: the coral clothesline drawing (public/logo.png).
const BASE = "/arena"; // same as basePath in next.config.ts

export function Logo({ width = 240, alt = "" }: { width?: number; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${BASE}/logo.png`} alt={alt} width={width} height={Math.round((width * 478) / 800)} style={{ display: "block", height: "auto", maxWidth: "100%" }} />;
}
