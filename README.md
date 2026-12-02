# usage-limits

A Claude Code mod that gives Claude a `usage_limits` tool. The tool reports the subscription rate-limit windows (five_hour, seven_day, or a gateway spend_limit) as the last API response gave them: percent used, the reset time and minutes to reset, plus the session cost. Claude calls it before costly work, such as spawning executor subagents, to pick a cheaper model or pause when a window is nearly used up. It reads the same source as usage-meter and writes no files.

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

The repository is private: the install works only for people who can read it on GitHub and whose machine already holds a git credential for github.com (an SSH key, or `gh auth login` then `gh auth setup-git`).
