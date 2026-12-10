import { pct } from '@/lib/format';
import { C, linearScale, TICK_FONT, useWidth } from './scales';

interface ProbabilityScaleProps {
  pre: number;
  post?: number;
  /** colour of the post-test marker: after a positive (orange) or negative (blue) result */
  postKind?: 'positive' | 'negative';
  testThreshold?: number;
  treatThreshold?: number;
  preLabel?: string;
  postLabel?: string;
}

/**
 * 0–100% probability line with optional Pauker–Kassirer zones
 * (no test / test / treat) and pre- and post-test markers.
 */
export function ProbabilityScale({ pre, post, postKind = 'positive', testThreshold, treatThreshold, preLabel = 'Before', postLabel = 'After' }: ProbabilityScaleProps) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const m = { l: 14, r: 14 };
  const x = linearScale(0, 1, m.l, width - m.r);
  const barY = 58;
  const barH = 14;
  const zones =
    testThreshold !== undefined && treatThreshold !== undefined
      ? [
          { from: 0, to: testThreshold, label: 'No test, no treatment', fill: 'color-mix(in srgb, var(--neg) 16%, var(--card))' },
          { from: testThreshold, to: treatThreshold, label: 'Test', fill: 'var(--sunken)' },
          { from: treatThreshold, to: 1, label: 'Treat without testing', fill: 'color-mix(in srgb, var(--pos) 18%, var(--card))' },
        ]
      : [{ from: 0, to: 1, label: '', fill: 'var(--sunken)' }];
  const postColor = postKind === 'positive' ? C.pos : C.neg;
  const close = post !== undefined && Math.abs(x(post) - x(pre)) < 90;
  const label = (px: number, text: string, y: number) => {
    const anchor = px < 60 ? 'start' : px > width - 60 ? 'end' : 'middle';
    return (
      <text x={px} y={y} textAnchor={anchor} fontSize={13} fontWeight={600} fill={C.ink} className="tnum">
        {text}
      </text>
    );
  };
  const desc = `Probability scale. ${preLabel}: ${pct(pre)}.${post !== undefined ? ` ${postLabel}: ${pct(post)}.` : ''}${
    testThreshold !== undefined && treatThreshold !== undefined ? ` Testing threshold ${pct(testThreshold)}, treatment threshold ${pct(treatThreshold)}.` : ''
  }`;
  return (
    <div ref={ref} className="w-full">
      <svg width={width} height={zones.length > 1 ? 128 : 104} role="img" aria-label={desc} className="viz-mark block overflow-visible">
        {zones.map((z) => (
          <rect key={z.from} x={x(z.from)} y={barY} width={Math.max(0, x(z.to) - x(z.from))} height={barH} fill={z.fill} />
        ))}
        <rect x={x(0)} y={barY} width={x(1) - x(0)} height={barH} fill="none" stroke="var(--line)" rx={3} />
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={barY + barH} y2={barY + barH + 4} stroke={C.axis} />
            <text x={x(t)} y={barY + barH + 17} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
              {t * 100}%
            </text>
          </g>
        ))}
        {zones.length > 1 &&
          zones.map((z) => {
            const w = x(z.to) - x(z.from);
            const fits = w > z.label.length * 6.4;
            return fits ? (
              <text key={z.label} x={(x(z.from) + x(z.to)) / 2} y={barY + barH + 36} textAnchor="middle" fontSize={11.5} fill={C.ink2}>
                {z.label}
              </text>
            ) : null;
          })}
        {zones.length > 1 &&
          [testThreshold!, treatThreshold!].map((t, i) => (
            <line key={i} x1={x(t)} x2={x(t)} y1={barY - 4} y2={barY + barH + 4} stroke={C.ink2} strokeWidth={1.5} strokeDasharray="3 2" />
          ))}
        {post !== undefined && Math.abs(x(post) - x(pre)) > 12 && (
          <path
            d={`M${x(pre)} ${barY - 6} Q ${(x(pre) + x(post)) / 2} ${barY - 30}, ${x(post)} ${barY - 8}`}
            fill="none"
            stroke={C.ink2}
            strokeWidth={1.5}
            markerEnd="url(#arrow)"
          />
        )}
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={C.ink2} />
          </marker>
        </defs>
        <circle cx={x(pre)} cy={barY + barH / 2} r={7} fill={C.gray} stroke={C.card} strokeWidth={2} />
        {label(x(pre), `${preLabel} ${pct(pre)}`, close && post !== undefined && post < pre ? 16 : 34)}
        {post !== undefined && (
          <>
            <circle cx={x(post)} cy={barY + barH / 2} r={8} fill={postColor} stroke={C.card} strokeWidth={2} />
            {label(x(post), `${postLabel} ${pct(post)}`, close && post >= pre ? 16 : 34)}
          </>
        )}
      </svg>
    </div>
  );
}
