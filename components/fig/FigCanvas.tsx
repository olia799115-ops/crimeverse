/**
 * Shows a slice of a Figma frame (1920 px wide) at the exact design size,
 * scaled to the viewport with CSS zoom (--fz is set in the root layout).
 */
export default function FigCanvas({ y0 = 0, h, full, id, children }: { y0?: number; h: number; full: number; id: string; children: React.ReactNode }) {
  return (
    <div className="fig" data-fig={id} style={{ height: h }}>
      <div className="fig-inner" style={{ top: -y0, height: full }}>{children}</div>
    </div>
  );
}
