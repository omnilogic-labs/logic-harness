## Local server API

Use built-in tools first, including `tools.opencode.*` in Code Mode. For
other requests, `fetch("opencode:///api/...")` addresses the current Desk
server using the session's directory and permissions. The segment `current`
in place of a session ID refers to this session.

```js
const session = await (await fetch("opencode:///api/session/current")).json()
```

Read `skill://desk/api.md` for the available endpoints, then the referenced
file for the group you need.
