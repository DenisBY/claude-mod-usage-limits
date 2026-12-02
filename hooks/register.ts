import type { Register, SessionRateLimit } from 'claude-code'

const TOOL_NAME = 'usage_limits'

type LimitReport = {
  kind: string
  percentUsed: number
  resetsAt?: string
  minutesToReset?: number
  isPastReset: boolean
}

type UsageReport = {
  checkedAt: string
  limits: LimitReport[]
  costUsd?: number
  costHasUnknownPrice?: boolean
  note?: string
}

/** Minutes until `resetsAt`, or undefined when it is absent or not a date. */
const minutesUntil = (resetsAt: string | undefined, now: number): number | undefined => {
  if (resetsAt === undefined) return undefined
  const ms = Date.parse(resetsAt) - now
  return Number.isNaN(ms) ? undefined : Math.round(ms / 60_000)
}

/** A window past its reset has started over, so its old percentage reads as 0. */
export const limitReport = (limit: SessionRateLimit, now: number): LimitReport => {
  const minutes = minutesUntil(limit.resetsAt, now)
  const isPastReset = minutes !== undefined && minutes <= 0
  return {
    kind: limit.kind,
    percentUsed: isPastReset ? 0 : limit.percentUsed,
    ...(limit.resetsAt !== undefined && { resetsAt: limit.resetsAt }),
    ...(minutes !== undefined && !isPastReset && { minutesToReset: minutes }),
    isPastReset,
  }
}

const summaryLine = (report: UsageReport): string => {
  const parts = report.limits.map(l =>
    l.minutesToReset === undefined
      ? `${l.kind} ${l.percentUsed}%`
      : `${l.kind} ${l.percentUsed}% (resets in ${l.minutesToReset} min)`,
  )
  if (report.costUsd !== undefined) parts.push(`session cost $${report.costUsd.toFixed(2)}`)
  return parts.length > 0 ? parts.join('; ') : (report.note ?? 'no readings')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.tool.register({
      name: TOOL_NAME,
      description:
        "Reports the subscription's rate-limit use as the last API response gave it: each window (five_hour, seven_day, or a gateway's spend_limit) with percent used, its reset time and minutes to reset, plus the session's estimated cost. Use it before starting costly work (for example spawning executor subagents) to pick a cheaper model or pause when a window is nearly used up.",
      inputSchema: { type: 'object', properties: {} },
      isReadOnly: true,
      isConcurrencySafe: true,
      searchHint: 'rate limit usage quota 5h 7d remaining reset cost',
      title: 'Usage limits',
    })
    return next(e)
  })

  on('tool.run', { tool: 'mcp__usage-limits__usage_limits' }, async $ => {
    try {
    const usage = await $.session.usage()
    const now = await $.clock.now()
    const report: UsageReport = {
      checkedAt: new Date(now).toISOString(),
      limits: usage.rateLimits.map(l => limitReport(l, now)),
      ...(usage.cost !== undefined && { costUsd: usage.cost.usd }),
      ...(usage.cost?.hasUnknownPrice === true && { costHasUnknownPrice: true }),
      ...(usage.rateLimits.length === 0 && {
        note: 'No rate-limit reading yet (none before the first API response, or the account is not on a subscription).',
      }),
    }
    return { result: `${summaryLine(report)}\n${JSON.stringify(report)}` }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      return { deny: `usage_limits could not read the session usage: ${message}` }
    }
  })
}
