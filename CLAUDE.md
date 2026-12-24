# Marrow

Shared Blood packages. **This repository is public**: nothing here names, describes or carries the
content of a private project, its art or its plans.

- **General code only.** A package belongs here once a second project needs it. A piece, a scene or
  a figure that is one project's own stays in that project.
- **A package says what it refuses, and tests it.** `solids` counts the flaws in what it builds;
  something new comes with its own check.
- **Changing what a package builds changes every project that uses it** when they move their pin.
  Projects pin a commit by its SHA, not a tag, so say so in the commit message.
- **Anything that decides something is written in Blood.** Look first (`blood guide list`,
  `blood map`, the standard library) before reaching for shell, Python or another language. If Blood
  cannot do it, that is a finding: say what is missing.
- **No JavaScript without a specific go-ahead** for that piece.
- Before saying it is done: `blood check`, `blood test`, `blood lint`.
