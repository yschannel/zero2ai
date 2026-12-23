import { describe, expect, it } from 'vitest'
import { currentProgress, readerAt, tickCount, tickedOn, toggleGoal } from './progress.js'

const map = [{ items: [{ link: '/a' }, { link: '/b' }] }, { items: [{}, {}] }]
const goals = ['x', 'y']

describe('读者进度', () => {
  it('没勾过就停在第一页的点上', () => expect(readerAt(map, {})).toBe(0.5 / 4))
  it('勾一半走半格，全勾走一格，取消会退回来', () => {
    let p = toggleGoal({}, '/a', goals, 'x')
    expect(readerAt(map, p)).toBe(1 / 4)
    p = toggleGoal(p, '/a', goals, 'y')
    expect(readerAt(map, p)).toBe(1.5 / 4)
    expect(tickCount(p)).toBe(2)
    p = toggleGoal(p, '/a', goals, 'x')
    expect(readerAt(map, p)).toBe(1 / 4)
  })
  it('目标改了文字，旧的勾不算', () => {
    const p = toggleGoal({}, '/a', goals, 'x')
    expect(tickedOn(p, '/a', ['新的', 'y'])).toEqual([])
    expect(toggleGoal(p, '/a', ['新的', 'y'], 'y')['/a'].ticked).toEqual(['y'])
  })
  it('首页只数现在还算数的勾', () => {
    const p = { '/a': { ticked: ['旧的', 'x'], total: 2 }, '/gone': { ticked: ['z'], total: 1 } }
    const now = currentProgress(p, { '/a': ['x', 'y', '新加的', '又一条'], '/b': ['w'] })
    expect(tickCount(now)).toBe(1)
    expect(readerAt(map, now)).toBe((0.5 + 1 / 4) / 4)
  })
  it('有子页的一章，学完几个子页就走几分之几', () => {
    const nested = [{ items: [{ link: '/ch', children: [{ link: '/c1' }, { link: '/c2' }, {}] }, {}] }]
    expect(readerAt(nested, {})).toBe(0.5 / 2)
    expect(readerAt(nested, { '/c1': { ticked: ['x'], total: 1 } })).toBeCloseTo((0.5 + 1 / 3) / 2)
  })
  it('地图上没有的页不影响位置', () => {
    expect(readerAt(map, { '/gone': { ticked: ['x'], total: 1 } })).toBe(0.5 / 4)
  })
})
