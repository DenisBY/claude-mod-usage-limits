import { expect, test } from 'claude-code/testing'

import { limitReport } from './register'

test('a window before its reset keeps its percentage and minutes to reset', () => {
  const now = Date.parse('2026-12-02T10:00:00Z')
  const report = limitReport({ kind: 'five_hour', percentUsed: 42, resetsAt: '2026-12-02T12:05:00Z' }, now)
  expect(report).toEqual({ kind: 'five_hour', percentUsed: 42, resetsAt: '2026-12-02T12:05:00Z', minutesToReset: 125, isPastReset: false })
})

test('a window past its reset reads as 0 percent', () => {
  const now = Date.parse('2026-12-02T10:00:00Z')
  const report = limitReport({ kind: 'seven_day', percentUsed: 90, resetsAt: '2026-12-02T09:00:00Z' }, now)
  expect(report.percentUsed).toBe(0)
  expect(report.isPastReset).toBe(true)
  expect(report.minutesToReset).toBeUndefined()
})

test('a window without a reset time keeps its percentage', () => {
  const report = limitReport({ kind: 'spend_limit', percentUsed: 12 }, 0)
  expect(report).toEqual({ kind: 'spend_limit', percentUsed: 12, isPastReset: false })
})
