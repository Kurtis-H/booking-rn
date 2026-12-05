import { frameRate, timecode } from '../src/timecode';

describe('timecode', () => {
  it('shows minutes, seconds and milliseconds', () => {
    expect(timecode(0)).toBe('0:00.000');
    expect(timecode(1_500)).toBe('0:01.500');
    expect(timecode(83_250)).toBe('1:23.250');
  });

  it('adds hours for a long game', () => {
    expect(timecode(5_400_000)).toBe('1:30:00.000');
    expect(timecode(3_723_004)).toBe('1:02:03.004');
  });
});

describe('frame rate', () => {
  it('shows broadcast rates to two places and whole rates as they are', () => {
    expect(frameRate(30_000, 1_001)).toBe('29.97 fps');
    expect(frameRate(60_000, 1_001)).toBe('59.94 fps');
    expect(frameRate(60, 1)).toBe('60 fps');
  });
});
