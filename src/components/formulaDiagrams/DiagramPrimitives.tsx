import React from 'react';

export const INK = 'var(--color-text)';
export const INK2 = 'var(--color-text-2)';
export const MUTED = 'var(--color-text-3)';
export const LINE = 'var(--color-border-strong)';
export const GOLD = 'var(--color-gold-accent)';
export const GOLD_INK = 'var(--color-gold-ink)';
export const GOLD_SOFT = 'var(--color-gold-soft)';
export const RED = 'var(--color-error)';
export const RED_SOFT = 'var(--color-error-soft)';
export const GREEN = 'var(--color-success)';
export const GREEN_SOFT = 'var(--color-success-soft)';
export const BG = 'var(--color-surface)';

export function DiagramDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      <marker id={`${idPrefix}-arr-ink`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={INK} />
      </marker>
      <marker id={`${idPrefix}-arr-gold`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={GOLD} />
      </marker>
      <marker id={`${idPrefix}-arr-red`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={RED} />
      </marker>
      <marker id={`${idPrefix}-arr-green`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={GREEN} />
      </marker>
    </defs>
  );
}

/** Italic symbol with clean subscript, e.g. <Sym x={10} y={20} main="u" sub="BE" /> */
export function Sym({
  x,
  y,
  main,
  sub,
  tail,
  color = INK,
  size = 12,
  anchor = 'start',
  bold = true,
  italic = true,
}: {
  x: number | string;
  y: number | string;
  main: string;
  sub?: string;
  tail?: string;
  color?: string;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  bold?: boolean;
  italic?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontSize={size}
      fontWeight={bold ? 700 : 500}
      textAnchor={anchor}
      fontFamily="Georgia, 'Times New Roman', serif"
    >
      <tspan fontStyle={italic ? 'italic' : 'normal'}>{main}</tspan>
      {sub && (
        <tspan dy={size * 0.25} fontSize={size * 0.72} fontStyle="normal">
          {sub}
        </tspan>
      )}
      {tail && (
        <tspan dy={sub ? -size * 0.25 : 0} fontStyle="normal" fontFamily="var(--font-sans)">
          {tail}
        </tspan>
      )}
    </text>
  );
}

/** Chinese/UI label inside SVG */
export function Txt({
  x,
  y,
  children,
  color = INK,
  size = 11.5,
  anchor = 'start',
  bold = false,
}: {
  x: number | string;
  y: number | string;
  children: React.ReactNode;
  color?: string;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  bold?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontSize={size}
      fontWeight={bold ? 700 : 500}
      textAnchor={anchor}
      fontFamily="var(--font-sans)"
    >
      {children}
    </text>
  );
}

/** Standard GB rectangular resistor (horizontal or vertical) centered at (cx, cy) */
export function Res({
  cx,
  cy,
  horiz = true,
  w = 34,
  h = 12,
  stroke = INK,
}: {
  cx: number;
  cy: number;
  horiz?: boolean;
  w?: number;
  h?: number;
  stroke?: string;
}) {
  const rw = horiz ? w : h;
  const rh = horiz ? h : w;
  return (
    <rect
      x={cx - rw / 2}
      y={cy - rh / 2}
      width={rw}
      height={rh}
      fill={BG}
      stroke={stroke}
      strokeWidth={1.7}
    />
  );
}

/** Standard capacitor (two parallel plates) centered at (cx, cy) */
export function Cap({
  cx,
  cy,
  horiz = true,
  gap = 6,
  len = 18,
  stroke = INK,
}: {
  cx: number;
  cy: number;
  horiz?: boolean;
  gap?: number;
  len?: number;
  stroke?: string;
}) {
  if (horiz) {
    return (
      <g stroke={stroke} strokeWidth={1.9}>
        <line x1={cx - gap / 2} y1={cy - len / 2} x2={cx - gap / 2} y2={cy + len / 2} />
        <line x1={cx + gap / 2} y1={cy - len / 2} x2={cx + gap / 2} y2={cy + len / 2} />
      </g>
    );
  }
  return (
    <g stroke={stroke} strokeWidth={1.9}>
      <line x1={cx - len / 2} y1={cy - gap / 2} x2={cx + len / 2} y2={cy - gap / 2} />
      <line x1={cx - len / 2} y1={cy + gap / 2} x2={cx + len / 2} y2={cy + gap / 2} />
    </g>
  );
}

/** Ground symbol with top stem at (x, y) */
export function Gnd({ x, y, stroke = INK }: { x: number; y: number; stroke?: string }) {
  return (
    <g stroke={stroke} strokeWidth={1.6}>
      <line x1={x} y1={y} x2={x} y2={y + 8} />
      <line x1={x - 10} y1={y + 8} x2={x + 10} y2={y + 8} />
      <line x1={x - 6.5} y1={y + 12} x2={x + 6.5} y2={y + 12} />
      <line x1={x - 3} y1={y + 16} x2={x + 3} y2={y + 16} />
    </g>
  );
}

/** Wire junction dot */
export function Dot({ x, y, r = 2.8, fill = INK }: { x: number; y: number; r?: number; fill?: string }) {
  return <circle cx={x} cy={y} r={r} fill={fill} />;
}

/** Open terminal circle */
export function Term({ x, y, r = 3.2, stroke = INK }: { x: number; y: number; r?: number; stroke?: string }) {
  return <circle cx={x} cy={y} r={r} fill={BG} stroke={stroke} strokeWidth={1.7} />;
}

/** Standard diode centered at (cx, cy), dir = 'right' | 'left' | 'up' | 'down' */
export function Diode({
  cx,
  cy,
  dir = 'right',
  zener = false,
  stroke = INK,
}: {
  cx: number;
  cy: number;
  dir?: 'right' | 'left' | 'up' | 'down';
  zener?: boolean;
  stroke?: string;
}) {
  const rot = dir === 'right' ? 0 : dir === 'down' ? 90 : dir === 'left' ? 180 : -90;
  return (
    <g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={stroke} strokeWidth={1.7} fill={BG}>
      <polygon points="-9,-8 -9,8 9,0" />
      <line x1="9" y1="-8.5" x2="9" y2="8.5" />
      {zener && (
        <>
          <line x1="9" y1="-8.5" x2="5.5" y2="-11.5" />
          <line x1="9" y1="8.5" x2="12.5" y2="11.5" />
        </>
      )}
    </g>
  );
}

/** Standard NPN or PNP BJT centered at (cx, cy). Leads: B at (cx-20, cy), C at (cx+12, cy-22), E at (cx+12, cy+22) */
export function Bjt({
  cx,
  cy,
  pnp = false,
  mirror = false,
  stroke = INK,
}: {
  cx: number;
  cy: number;
  pnp?: boolean;
  mirror?: boolean;
  stroke?: string;
}) {
  const sx = mirror ? -1 : 1;
  return (
    <g transform={`translate(${cx},${cy}) scale(${sx},1)`} stroke={stroke} strokeWidth={1.7} fill="none">
      <circle cx="2" cy="0" r="19" fill={BG} />
      <line x1="-20" y1="0" x2="-5" y2="0" />
      <line x1="-5" y1="-11" x2="-5" y2="11" strokeWidth={2.3} />
      <line x1="-5" y1="-5" x2="12" y2="-15" />
      <line x1="12" y1="-15" x2="12" y2="-22" />
      <line x1="-5" y1="5" x2="12" y2="15" />
      <line x1="12" y1="15" x2="12" y2="22" />
      {pnp ? (
        <polygon points="-3.5,5.8 3.5,5.5 0.5,11.2" fill={stroke} stroke="none" />
      ) : (
        <polygon points="10.8,14.2 3.5,13.6 6.6,8.2" fill={stroke} stroke="none" />
      )}
    </g>
  );
}

/**
 * Standard N-channel Enhancement MOSFET (3 separate dashed channel segments per user requirement)
 * Leads: G at (cx-22, cy), D at (cx+12, cy-22), S at (cx+12, cy+22)
 */
export function EMosN({ cx, cy, stroke = INK }: { cx: number; cy: number; stroke?: string }) {
  return (
    <g transform={`translate(${cx},${cy})`} stroke={stroke} strokeWidth={1.7} fill="none">
      <circle cx="2" cy="0" r="20" fill={BG} />
      <line x1="-22" y1="0" x2="-8" y2="0" />
      <line x1="-8" y1="-12" x2="-8" y2="12" strokeWidth={2} />
      <line x1="-3" y1="-13" x2="-3" y2="-6.5" strokeWidth={2.2} />
      <line x1="-3" y1="-3" x2="-3" y2="3" strokeWidth={2.2} />
      <line x1="-3" y1="6.5" x2="-3" y2="13" strokeWidth={2.2} />
      <line x1="-3" y1="-10" x2="12" y2="-10" />
      <line x1="12" y1="-10" x2="12" y2="-22" />
      <line x1="-3" y1="10" x2="12" y2="10" />
      <line x1="12" y1="10" x2="12" y2="22" />
      <line x1="-3" y1="0" x2="12" y2="0" />
      <line x1="12" y1="0" x2="12" y2="10" />
      <polygon points="-2.5,0 4,-3.5 4,3.5" fill={stroke} stroke="none" />
    </g>
  );
}

/** Standard N-channel Depletion MOSFET (solid channel + insulated gate) */
export function DMosN({ cx, cy, stroke = INK }: { cx: number; cy: number; stroke?: string }) {
  return (
    <g transform={`translate(${cx},${cy})`} stroke={stroke} strokeWidth={1.7} fill="none">
      <circle cx="2" cy="0" r="20" fill={BG} />
      <line x1="-22" y1="0" x2="-8" y2="0" />
      <line x1="-8" y1="-12" x2="-8" y2="12" strokeWidth={2} />
      <line x1="-3" y1="-13" x2="-3" y2="13" strokeWidth={2.4} />
      <line x1="-3" y1="-10" x2="12" y2="-10" />
      <line x1="12" y1="-10" x2="12" y2="-22" />
      <line x1="-3" y1="10" x2="12" y2="10" />
      <line x1="12" y1="10" x2="12" y2="22" />
      <line x1="-3" y1="0" x2="12" y2="0" />
      <line x1="12" y1="0" x2="12" y2="10" />
      <polygon points="-2.5,0 4,-3.5 4,3.5" fill={stroke} stroke="none" />
    </g>
  );
}

/** Standard N-channel JFET (gate arrow pointing IN directly onto channel) */
export function JfetN({ cx, cy, stroke = INK }: { cx: number; cy: number; stroke?: string }) {
  return (
    <g transform={`translate(${cx},${cy})`} stroke={stroke} strokeWidth={1.7} fill="none">
      <circle cx="2" cy="0" r="20" fill={BG} />
      <line x1="-22" y1="0" x2="-4" y2="0" />
      <polygon points="-4,0 -11,-3.6 -11,3.6" fill={stroke} stroke="none" />
      <line x1="-4" y1="-13" x2="-4" y2="13" strokeWidth={2.4} />
      <line x1="-4" y1="-10" x2="12" y2="-10" />
      <line x1="12" y1="-10" x2="12" y2="-22" />
      <line x1="-4" y1="10" x2="12" y2="10" />
      <line x1="12" y1="10" x2="12" y2="22" />
    </g>
  );
}

/** Standard Op-Amp triangle. Inputs at (x, cy-13) and (x, cy+13); output at (x+w, cy). */
export function OpAmp({
  x,
  cy,
  w = 56,
  h = 54,
  minusTop = true,
  label,
  stroke = INK,
}: {
  x: number;
  cy: number;
  w?: number;
  h?: number;
  minusTop?: boolean;
  label?: string;
  stroke?: string;
}) {
  const half = h / 2;
  return (
    <g>
      <polygon
        points={`${x},${cy - half} ${x},${cy + half} ${x + w},${cy}`}
        fill={BG}
        stroke={stroke}
        strokeWidth={1.8}
      />
      <text x={x + 7} y={cy - 9} fontSize={13} fontWeight={700} fill={minusTop ? RED : GREEN}>
        {minusTop ? '−' : '+'}
      </text>
      <text x={x + 7} y={cy + 16} fontSize={13} fontWeight={700} fill={minusTop ? GREEN : RED}>
        {minusTop ? '+' : '−'}
      </text>
      {label && (
        <text x={x + w * 0.56} y={cy + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill={INK2}>
          {label}
        </text>
      )}
    </g>
  );
}

/** Controlled diamond current source centered at (cx, cy), vertical leads +/-18 */
export function ControlledCurrentSource({
  cx,
  cy,
  dir = 'down',
  stroke = GOLD,
}: {
  cx: number;
  cy: number;
  dir?: 'down' | 'up';
  stroke?: string;
}) {
  return (
    <g transform={`translate(${cx},${cy})`} stroke={stroke} strokeWidth={1.7} fill={BG}>
      <polygon points="0,-16 14,0 0,16 -14,0" />
      <line x1="0" y1="-8" x2="0" y2="8" />
      {dir === 'down' ? (
        <polygon points="0,10 -4,3 4,3" fill={stroke} stroke="none" />
      ) : (
        <polygon points="0,-10 -4,-3 4,-3" fill={stroke} stroke="none" />
      )}
    </g>
  );
}
