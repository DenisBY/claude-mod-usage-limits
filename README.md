# usage-limits

A Claude Code mod that gives Claude a `usage_limits` tool. The tool reports the subscription rate-limit windows (five_hour, seven_day, or a gateway spend_limit) as the last API response gave them: percent used, the reset time and minutes to reset, plus the session cost. Claude calls it before costly work, such as spawning executor subagents, to pick a cheaper model or pause when a window is nearly used up. It reads the same source as usage-meter and writes no files.

## What it runs, reads and sends

- **Runs:** one hooks module, `hooks/register.ts`. At session start it registers the `usage_limits` tool; when Claude calls the tool it answers from inside Claude Code.
- **Reads:** the session's usage through the mod API (`$.session.usage()`): the rate-limit windows the last API response reported, and the session's estimated cost. It also reads the clock to compute minutes to each reset.
- **Sends and fetches:** nothing. It makes no network request, starts no process, writes no file and keeps no data between calls. The report goes only to the model, as the tool's result.
- **Permissions:** it adds one read-only tool and changes no setting, permission or other tool.

## Install

At the prompt of a terminal Claude Code session:

```
/plugin install usage-limits --marketplace DenisBY/claude-mod-usage-limits
```

From a shell:

```bash
claude plugin install usage-limits --marketplace DenisBY/claude-mod-usage-limits
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `DenisBY/claude-mod-usage-limits`, then Add plugin.

## License

MIT, see `LICENSE`. The reset-time arithmetic is adapted from the [usage-meter](https://github.com/jacobrakaiFoundation/claude-mods) mod by Jacobrakai Foundation, also MIT.
