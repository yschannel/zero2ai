import { describe, expect, it } from 'vitest';
import { DRIPS, DURATION, FRONT_END, FRONT_START, bananaAt, dripAt, frontAt, phaseOf, toDigit } from './math.js';

describe('亮度变数字', () => {
  it('0 最暗，9 最亮，不会越界', () => {
    expect([0, 0.05, 0.1, 0.55, 0.99, 1].map(toDigit)).toEqual([0, 0, 1, 5, 9, 9]);
  });
});

describe('香蕉的形状', () => {
  it('柄在右上，尾巴在左下', () => {
    const stem = bananaAt(0.8, 0.04), tip = bananaAt(0.06, 0.66);
    expect(stem.d).toBeLessThan(1);
    expect(stem.t).toBeLessThan(0.1);
    expect(tip.d).toBeLessThan(1);
    expect(tip.t).toBeGreaterThan(0.9);
  });
  it('左上角是空的', () => {
    expect(bananaAt(0.1, 0.1).d).toBeGreaterThan(1);
  });
});

describe('融化的时间线', () => {
  it('从尾巴开始，只往柄的方向走，停在中间', () => {
    expect(frontAt(0)).toBe(FRONT_START);
    expect(frontAt(DURATION)).toBeCloseTo(FRONT_END);
    for (let s = 0; s < DURATION; s += 0.1) expect(frontAt(s + 0.1)).toBeLessThanOrEqual(frontAt(s));
  });
  it('一开始没有滴落，结束时每一滴都到位', () => {
    for (const p of DRIPS) {
      expect(dripAt(p.x, p.y + p.len * 0.9, 0)).toBeNull();
      expect(dripAt(p.x, p.y + p.len * 0.9, DURATION)).not.toBeNull();
      expect(p.end).toBeLessThanOrEqual(DURATION);
    }
  });
  it('先变方块，再变数字', () => {
    expect(phaseOf(0.5, 0.6, 0.5)).toBe('solid');
    expect(phaseOf(0.62, 0.6, 0.5)).toBe('pixel');
    expect(phaseOf(0.9, 0.6, 0.5)).toBe('digit');
  });
});
