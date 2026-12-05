# Code signing policy

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).

## Scope

Only the Windows installer of Winter Soldier (`WinterSoldier-Setup-<version>.exe`) published in this repository's [Releases](https://github.com/pepula-GSB/winter-soldier/releases) is signed. It is built by GitHub Actions ([`.github/workflows/desktop-release.yml`](.github/workflows/desktop-release.yml)) from the source code in this public repository. Bundled third-party components (Electron, three.js, PeerJS) are unmodified upstream builds and are not represented as this project's own code.

## Team roles

| Role | Members |
| --- | --- |
| Authors | [pepula-GSB](https://github.com/pepula-GSB) |
| Reviewers | [pepula-GSB](https://github.com/pepula-GSB) (reviews every change from people outside the team before it is merged) |
| Approvers | [pepula-GSB](https://github.com/pepula-GSB) (manually approves every signing request in SignPath) |

All team members use multi-factor authentication for GitHub and SignPath.

## Privacy policy

Winter Soldier does not collect, store or send any personal data, and has no analytics or telemetry. Your nick, look and high scores are stored only on your own computer.

The program connects to other systems only in these cases:

- **Multiplayer**, only when you create or join a room: the PeerJS signalling server (`0.peerjs.com`) and STUN/TURN servers are used to connect the players' computers directly. Your nick, chosen look and in-game state are sent only to the other players in that room.
- **Updates**: the Windows app checks this repository's GitHub Releases for a new version when it starts and every 30 minutes, and downloads it from GitHub.
- **Fonts**: the game page loads its fonts from Google Fonts when online.

The installer creates a desktop and Start menu shortcut and installs the game for the current user only. It can be removed at any time in Windows Settings → Apps.
