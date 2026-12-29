# How this app uses the AWS Agent Toolkit

I built the first version of this app on 8 and 9 December 2026, before I installed the
skill. On 29 December 2026 I installed the Amplify skill from the AWS Agent Toolkit and
an AI agent used it to check the repo and make the changes below.

## Install

```
$ aws agent-toolkit add-skill --skill-name aws-amplify --agent claude-code
Installed aws-amplify (v3) to Claude Code — ~/.claude/skills.

$ aws --version
aws-cli/2.44.9 Python/3.15.3 Darwin/27.0.0 source/arm64

$ aws agent-toolkit list-installed-skills
{
    "skills": [
        {
            "agent": "Claude Code",
            "name": "aws-amplify",
            "path": "/Users/saurabb/.claude/skills/aws-amplify/SKILL.md"
        }
    ]
}
```

## What the skill changed

| What the skill says | What we found | Change |
| --- | --- | --- |
| Amplify Gen 3 reads its build settings from `amplify.jsonc` (`references/core-app.md`) | The repo had only `amplify.yml` | Added `amplify.jsonc` |
| Next.js on Gen 3 builds with `npx @aws-amplifygen3/adapter-nextjs`, output in `.amplify` (`references/getting-started.md`) | These settings were not in the repo | Set in `amplify.jsonc`, and `/.amplify/` is in `.gitignore` |
| Set security headers from the framework, because `amplify.jsonc` has no headers setting (`SKILL.md`, Security Considerations) | The live page had no Content Security Policy | Added headers in `next.config.ts` |

The policy has `connect-src 'self'`. The page says the letter stays in the browser. Now
the browser also blocks a script on the page that tries to send data to another site.

## Checks (local production build, 29 December 2026)

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

- `npm run test:engine`, `npm run lint` and the Gen 3 build all pass.
- Both sample letters work: marked words, meanings and the calendar file. The browser
  shows no errors.
- A test script on the page tried to send text to another site. The browser blocked it.
