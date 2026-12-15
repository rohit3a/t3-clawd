# T3 Clawd

A Claude-inspired theme for T3 Code.

![T3 Clawd](media/poster.png)

One theme file. No fork, no source changes. Built entirely on T3 Code's theme system.

## What changes

- Claude's colors, font, and light mode, including the newer error, warning, update and terminal colors
- Header renamed to "T3 Clawd"
- Real sidebar menu: a search bar, Projects, and a big clay "New chat" button with ⌘N
- Pinned, Working, Recents and Settled sections, with Pinned and Recents headings
- Live timer instead of the "Working" spinner
- Rounded sidebar rows that follow your **Sidebar thread rows** setting
- Model picker with provider tabs across the top, a list that fits your models and scrolls long ones, and a clay marker on the active provider
- Effort levels as one segmented bar
- "Working for" timer in the chat with a soft clay pulse, and a clay icon on questions waiting for you
- Clay send button, switches, mention chips and attachment chips
- Calmer settings pages, dialogs, the right panel and the command palette
- Matching toasts, menus, scrollbars and text selection

## Install

1. Download [`t3-clawd.json`](https://raw.githubusercontent.com/rohit3a/t3-clawd/main/t3-clawd.json).
2. In T3 Code, open **Settings → Appearance** and click **Add a theme**.
3. Drop the file in (or paste its contents into **Theme JSON**), then pick **T3 Clawd**.

Dark and light mode are both included.

## Recommended settings

The theme leaves layout and fonts to T3 Code's own settings, so your choices always win.

- **Font:** leave **Settings → Appearance → Interface font** on the default to get Claude's system font. Pick any other font and the theme uses yours.
- **Sidebar rows:** for the classic two-line Clawd row, open **Settings → Appearance → Sidebar thread rows → Customize** and set:
  - Top line: title, a spacer, then time
  - Middle line: environment (wide), a spacer, then pull request, issues, terminals, subagents and the agent logo
  - Bottom line: empty
  - Hidden: project icon, project name and branch

## Preview

| Sidebar, dark and light | Model picker | Working timer |
| --- | --- | --- |
| ![Sidebar](media/sidebar.gif) | ![Model picker](media/model-picker.gif) | ![Working timer](media/working-timer.gif) |

**Before and after**

![Before and after](media/before-after.png)

[Watch the v1.0 launch film](media/t3-clawd-film.mp4). Every frame of it was rendered from HTML, and the music was synthesized from scratch.

## Editing the theme

The CSS lives in [`src/clawd.css`](src/clawd.css), readable and commented. Colors live in `t3-clawd.json`.

```sh
python3 scripts/build.py            # fold src/clawd.css into t3-clawd.json
python3 scripts/build.py --install  # ...and install it into T3 Code
```

T3 Code picks up the installed file when you reload the window.

After a T3 Code update, run the health check: open the developer console in T3 Code, paste [`scripts/check.js`](scripts/check.js), then visit a few screens and run `clawdCheck()` on each. `clawdCheck.report()` lists theme selectors that no longer match anything. The script only reads the page it runs in.

## Notes

- Tested on T3 Code Nightly `0.1.17-nightly.20261215`. The theme uses T3 Code's stable styling hooks where it can, but a few signature pieces (the header, the sidebar menu, the picker's top tabs) lean on internal structure, so a T3 Code update may break a piece or two. If something looks off, open an issue.
- Screenshots are from a real T3 Code 0.1.17 with demo projects and chats.
- Unofficial. Not affiliated with Anthropic or T3. Claude is a trademark of Anthropic.

## License

MIT. Made by [@rohit3a](https://x.com/rohit3a).
