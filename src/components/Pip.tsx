// STUB. Owned by the design slice.
import type { PipPose } from '../types.ts';

export default function Pip({ pose, size = 116 }: { pose: PipPose; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 116 116" role="img" aria-label={`Pip, ${pose}`}>
      <circle cx="58" cy="62" r="40" fill="#2F9E44" />
    </svg>
  );
}
