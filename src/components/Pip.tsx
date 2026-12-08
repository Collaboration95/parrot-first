// Pip, the practice parrot. Owned by the design slice. See docs/DESIGN.md.
// Self-contained: geometry, colours and motion live here (no styles.css dependency).
import { useId } from 'react';
import type { PipPose } from '../types.ts';

const LABELS: Record<PipPose, string> = {
  perched: 'Pip the green parrot, perched and ready',
  headset: 'Pip in a big headset, listening',
  wing: 'Pip lifting a wing to offer a starter',
  echo: 'Pip proudly repeating your line',
  ready: 'Pip cheering you on',
  wave: 'Pip waving',
  still: 'Pip sitting quietly',
};

const LIVE = {
  ink: '#1E2B24',
  body: '#4CB866',
  shade: '#379A50',
  light: '#7FD394',
  belly: '#D7F1C6',
  wing: '#2F8A48',
  beak: '#FF9F43',
  cup: '#A6A3EC',
  cupDeep: '#7C78D6',
  blush: '#FFA6B6',
  mouth: '#7A2E2A',
  ground: '#1E2B24',
};

const STILL = {
  ...LIVE,
  ink: '#4F5752',
  body: '#A9B0AB',
  shade: '#959D98',
  light: '#BCC2BE',
  belly: '#DDE1DE',
  wing: '#8C948F',
  beak: '#BFC4C0',
};

// Geometry, viewBox 0 0 116 116. Pip faces the viewer; "left" = viewer's left.
const BODY = 'M58 30C78 30 90 47 90 67C90 87 76 100 58 100C40 100 26 87 26 67C26 47 38 30 58 30Z';
const CREST_A = 'M50 35C45 25 49 13 61 9C58 16 58 25 59 34Z';
const CREST_B = 'M57 34C57 24 63 16 74 15C72 22 69 29 65 36Z';
const TAIL = 'M68 92C78 95 87 102 92 110C83 111 72 107 64 99Z';
const WING_L = 'M40 73C40 66 30 64 25 70C20 77 21 89 27 96C29 98 31 97.5 32 95.5C37 89 40 81 40 73Z';
const WING_R = 'M76 73C76 66 86 64 91 70C96 77 95 89 89 96C87 98 85 97.5 84 95.5C79 89 76 81 76 73Z';
const FEATHER_L = 'M29 79C27.5 84 28 88 29.5 91';
const FEATHER_R = 'M87 79C88.5 84 88 88 86.5 91';
const SHOULDER_L = '32 70';
const SHOULDER_R = '84 70';
const BEAK_SHUT = 'M51.5 62C53 58.5 63 58.5 64.5 62C64.5 66 61.5 69.5 58 71C54.5 69.5 51.5 66 51.5 62Z';
const BEAK_TOP = 'M51.5 61C53 57.5 63 57.5 64.5 61C64 63.8 61.5 65.4 58 66.2C54.5 65.4 52 63.8 51.5 61Z';
const MOUTH = 'M53.2 65.6C56 67 60 67 62.8 65.6C62.3 71 60.5 74.5 58 74.5C55.5 74.5 53.7 71 53.2 65.6Z';
const BAND = 'M24.5 56C24.5 25 91.5 25 91.5 56';
const SPARKLE = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x + r * 0.22} ${y - r * 0.22} ${x + r} ${y}Q${x + r * 0.22} ${y + r * 0.22} ${x} ${y + r}Q${x - r * 0.22} ${y + r * 0.22} ${x - r} ${y}Q${x - r * 0.22} ${y - r * 0.22} ${x} ${y - r}Z`;

const CSS = `
.pip .pip-breathe{animation:pip-breathe 3.4s ease-in-out infinite;transform-box:view-box;transform-origin:58px 104px}
@keyframes pip-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(.99,1.022)}}
.pip .pip-blink{animation:pip-blink 5.2s infinite;transform-box:fill-box;transform-origin:center}
@keyframes pip-blink{0%,93%,100%{transform:scaleY(1)}95.5%{transform:scaleY(.12)}}
.pip .pip-beckon{animation:pip-beckon 1.5s ease-in-out infinite;transform-box:view-box;transform-origin:84px 70px}
@keyframes pip-beckon{0%,100%{transform:rotate(0)}50%{transform:rotate(-16deg)}}
.pip .pip-wavewing{animation:pip-wavewing 1.1s ease-in-out infinite;transform-box:view-box;transform-origin:32px 70px}
@keyframes pip-wavewing{0%,100%{transform:rotate(0)}50%{transform:rotate(18deg)}}
.pip .pip-proud{animation:pip-proud 1.3s ease-in-out infinite;transform-box:view-box;transform-origin:58px 104px}
@keyframes pip-proud{0%,100%{transform:scale(1)}40%{transform:scale(1.035,1.045)}}
.pip .pip-hop{animation:pip-hop 1.2s cubic-bezier(.3,0,.4,1) infinite}
@keyframes pip-hop{0%,55%,100%{transform:translateY(0)}25%{transform:translateY(-4px)}}
.pip .pip-shadow{animation:pip-shadow 1.2s cubic-bezier(.3,0,.4,1) infinite;transform-box:fill-box;transform-origin:center}
@keyframes pip-shadow{0%,55%,100%{transform:scale(1)}25%{transform:scale(.82)}}
.pip .pip-arc{animation:pip-arc 1.3s ease-in-out infinite}
.pip .pip-arc2{animation-delay:.2s}
@keyframes pip-arc{0%,100%{opacity:.35}40%{opacity:1}}
.pip .pip-twinkle{animation:pip-twinkle 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes pip-twinkle{0%,100%{transform:scale(.7)}50%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.pip *{animation:none!important}}
`;

export default function Pip({ pose, size = 116 }: { pose: PipPose; size?: number }) {
  const uid = 'pip' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const still = pose === 'still';
  const c = still ? STILL : LIVE;
  const headset = pose === 'headset' || pose === 'wing' || pose === 'echo';
  const open = pose === 'echo' || pose === 'ready';
  const a = (cls: string) => (still ? undefined : cls);

  // Whole-bird head tilt per pose.
  const tilt =
    pose === 'perched' ? 'rotate(-7 58 100)'
    : pose === 'headset' ? 'rotate(5 58 100)'
    : pose === 'wing' ? 'rotate(-3 58 100)'
    : undefined;

  // Wing rest/raised angles around each shoulder.
  const wingL = pose === 'echo' ? 146 : pose === 'ready' ? 128 : pose === 'wave' ? 140 : 0;
  const wingR = pose === 'echo' ? -146 : pose === 'ready' ? -128 : pose === 'wing' ? -132 : 0;
  const wingLAnim = pose === 'wave' ? 'pip-wavewing' : '';
  const wingRAnim = pose === 'wing' ? 'pip-beckon' : '';

  const outline = { stroke: c.ink, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

  const eyes = (() => {
    if (pose === 'echo') {
      return (
        <g fill="none" stroke={c.ink} strokeWidth={3.4} strokeLinecap="round">
          <path d="M40 59.5Q46 52 52 59.5" />
          <path d="M64 59.5Q70 52 76 59.5" />
        </g>
      );
    }
    if (still) {
      return (
        <g>
          <circle cx={46} cy={59} r={3.6} fill={c.ink} />
          <circle cx={70} cy={59} r={3.6} fill={c.ink} />
        </g>
      );
    }
    const big = pose === 'ready';
    return (
      <g className="pip-blink">
        {[46, 70].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={58} rx={6.3} ry={7.5} fill={c.ink} />
            <circle cx={x + 2.1} cy={54.9} r={big ? 3 : 2.6} fill="#fff" />
            <circle cx={x - 2.2} cy={61.3} r={1.15} fill="#fff" />
          </g>
        ))}
      </g>
    );
  })();

  // With the headset on, raised wings sit behind the body so the cups and face stay clear.
  const behindL = pose === 'echo';
  const behindR = pose === 'echo' || pose === 'wing';
  const spread = 10;
  const wing = (d: string, feather: string, angle: number, pivot: string, anim: string, dx: number) => (
    <g transform={angle ? `translate(${dx} ${-Math.abs(dx) / 2}) rotate(${angle} ${pivot})` : undefined}>
      <g className={anim ? a(anim) : undefined}>
        <path d={d} fill={c.wing} {...outline} />
        <path d={feather} fill="none" stroke={c.shade} strokeWidth={2} strokeLinecap="round" />
      </g>
    </g>
  );

  const bird = (
    <g transform={tilt}>
      {/* behind the body: tail, raised echo wings, crest, feet */}
      <path d={TAIL} fill={c.wing} {...outline} />
      {behindL && wing(WING_L, FEATHER_L, wingL, SHOULDER_L, wingLAnim, -spread)}
      {behindR && wing(WING_R, FEATHER_R, wingR, SHOULDER_R, wingRAnim, spread)}
      <path d={CREST_A} fill={c.body} {...outline} />
      <path d={CREST_B} fill={still ? c.body : c.beak} {...outline} />
      <ellipse cx={49} cy={pose === 'perched' ? 102 : 101.5} rx={5.2} ry={3.4} fill={c.beak} {...outline} />
      <ellipse cx={67} cy={pose === 'perched' ? 102 : 101.5} rx={5.2} ry={3.4} fill={c.beak} {...outline} />

      {/* body with flat two-tone shading, clipped to the silhouette */}
      <clipPath id={`${uid}-b`}>
        <path d={BODY} />
      </clipPath>
      <path d={BODY} fill={c.shade} />
      <g clipPath={`url(#${uid}-b)`}>
        <ellipse cx={54} cy={63} rx={33} ry={37} fill={c.body} />
        <ellipse cx={57} cy={88} rx={20} ry={15} fill={c.belly} />
        <ellipse cx={40} cy={42} rx={6} ry={3.4} fill={c.light} transform="rotate(-35 40 42)" />
      </g>
      <path d={BODY} fill="none" {...outline} strokeWidth={3.4} />

      {!still && (
        <g fill={c.blush}>
          <ellipse cx={37} cy={66.5} rx={4.2} ry={2.5} />
          <ellipse cx={79} cy={66.5} rx={4.2} ry={2.5} />
        </g>
      )}

      {eyes}

      {open ? (
        <g>
          <path d={MOUTH} fill={c.mouth} {...outline} strokeWidth={2.4} />
          <ellipse cx={58} cy={71.6} rx={2.6} ry={1.7} fill={c.blush} />
          <path d={BEAK_TOP} fill={c.beak} {...outline} strokeWidth={2.4} />
        </g>
      ) : (
        <path d={BEAK_SHUT} fill={c.beak} {...outline} strokeWidth={2.4} />
      )}

      {headset && (
        <g>
          <path d={BAND} fill="none" stroke={c.ink} strokeWidth={7} strokeLinecap="round" />
          <path d={BAND} fill="none" stroke={c.cup} strokeWidth={2.6} strokeLinecap="round" />
          <rect x={16} y={48} width={15} height={25} rx={7.5} fill={c.cup} {...outline} />
          <rect x={85} y={48} width={15} height={25} rx={7.5} fill={c.cup} {...outline} />
          <path d="M27 53v15M89 53v15" stroke={c.cupDeep} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      )}

      {!behindL && wing(WING_L, FEATHER_L, wingL, SHOULDER_L, wingLAnim, 0)}
      {!behindR && wing(WING_R, FEATHER_R, wingR, SHOULDER_R, wingRAnim, 0)}

      {headset && (
        <g>
          <path d="M22 72C23 80 31 83 42 79" fill="none" stroke={c.ink} strokeWidth={3} strokeLinecap="round" />
          <circle cx={44} cy={78.2} r={3.4} fill={c.cup} stroke={c.ink} strokeWidth={2.4} />
        </g>
      )}
    </g>
  );

  const motion =
    still ? undefined
    : pose === 'echo' ? 'pip-proud'
    : pose === 'ready' ? 'pip-hop'
    : 'pip-breathe';

  return (
    <svg
      className="pip"
      width={size}
      height={size}
      viewBox="0 0 116 116"
      role="img"
      aria-label={LABELS[pose]}
      data-pose={pose}
    >
      {!still && <style>{CSS}</style>}

      {pose === 'perched' ? (
        <g>
          <path d="M18 106H100" stroke={c.ink} strokeWidth={9} strokeLinecap="round" />
          <path d="M18 106H100" stroke="#C98B52" strokeWidth={4.2} strokeLinecap="round" />
        </g>
      ) : (
        <ellipse
          className={pose === 'ready' ? 'pip-shadow' : undefined}
          cx={58}
          cy={106.5}
          rx={25}
          ry={3.6}
          fill={c.ground}
          opacity={still ? 0.08 : 0.12}
        />
      )}

      {pose === 'echo' && (
        <g fill="none" stroke={c.wing} strokeWidth={3} strokeLinecap="round">
          <path className="pip-arc" d="M33 23Q26 21 22 26" />
          <path className="pip-arc pip-arc2" d="M31 14Q20 11 14 20" />
          <path className="pip-arc" d="M83 23Q90 21 94 26" />
          <path className="pip-arc pip-arc2" d="M85 14Q96 11 102 20" />
        </g>
      )}

      {pose === 'ready' && (
        <g fill={c.beak} stroke={c.ink} strokeWidth={1.6} strokeLinejoin="round">
          <path className="pip-twinkle" d={SPARKLE(17, 24, 6)} />
          <path className="pip-twinkle" d={SPARKLE(100, 18, 4.5)} style={{ animationDelay: '.5s' }} />
        </g>
      )}

      <g className={motion}>{bird}</g>
    </svg>
  );
}
