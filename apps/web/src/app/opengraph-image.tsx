import { ImageResponse } from 'next/og';
import { brand } from '@jobtrack/ui/tokens';
import { site } from '@/lib/site';
export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 90,
        background: brand.milk,
        color: brand.graphite,
      }}
    >
      <div style={{ display: 'flex', width: 120, height: 14, background: brand.orange }} />
      <div style={{ display: 'flex', fontSize: 96, marginTop: 36 }}>{site.name}</div>
      <div style={{ display: 'flex', fontSize: 44, color: brand.grey }}>
        Every application, from wishlist to offer
      </div>
    </div>,
    size,
  );
}
