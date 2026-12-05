import { bugOn } from './config';

/** 83_250 -> "1:23.250"; 3_723_004 -> "1:02:03.004". Milliseconds always show: a frame is 33 ms. */
export function timecode(ms: number): string {
  if (bugOn('timecode-rounds')) {
    // Rounds to the second, so 1.5 s shows as "0:02.000": a whole half-second of film moves.
    ms = Math.round(ms / 1000) * 1000;
  }
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const rest = String(ms % 1000).padStart(3, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}.${rest}` : `${m}:${ss}.${rest}`;
}

/** 30000/1001 -> "29.97 fps"; 60/1 -> "60 fps". */
export function frameRate(numerator: number, denominator: number): string {
  const fps = numerator / denominator;
  return `${Number.isInteger(fps) ? fps : fps.toFixed(2)} fps`;
}
