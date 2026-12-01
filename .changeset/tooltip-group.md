---
'@usezeno/core': minor
---

`zeno-tooltip` has an explicit delay group. `group="toolbar"` puts tooltips in a named group: inside it, once one has shown, the next shows at once with no entrance; a warm group does not warm another, so moving from a toolbar to a list waits again. `group="none"` always waits its `delay`. `skip-delay` (default 300) sets how long a group stays warm after a tooltip closes. Tooltips with no `group` keep today's page-wide group, so nothing changes unless you set it. Only one tooltip shows at a time, whatever its group.
