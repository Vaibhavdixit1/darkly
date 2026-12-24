# Darkly

Dark mode for Google Docs, Google Sheets and Gmail. A Chrome extension.

Google Docs and Sheets draw your documents on a canvas, so ordinary dark themes can't recolor them. Darkly darkens the whole page instead, then switches photos, logos and profile pictures back to their real colors so they don't look like negatives.

<img src="docs/popup.png" alt="The Darkly popup with switches for the current spreadsheet, Google Docs, Google Sheets and Gmail, a darkness slider, an image color switch and a Turn on choice of Always, Match system or Schedule" width="300">

## Features

- **Docs, Sheets and Gmail.** Turn each one on or off separately.
- **This file only.** When a Doc or Sheet is open, the popup shows a switch for that file. Turn it off to keep one file in normal colors, for example while checking colors before you share or print it.
- **When to turn on.** Choose **Always**, **Match system** (follows your computer's light or dark setting) or **Schedule** (for example 7:00 PM to 7:00 AM).
- **Darkness.** Slide from 80% (soft charcoal) to 100% (black).
- **Images in their real colors.** Photos in your documents, profile pictures, emails and Google's app icons keep their original colors. Turn this off if you'd rather have images darkened too.
- **Works with Gmail's own dark theme.** If you use Gmail's dark theme, Darkly only darkens opened emails, which Gmail leaves white.
- **Keyboard shortcut.** Press <kbd>Option</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> on a Mac, or <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> on Windows and Linux, to turn Darkly on or off anywhere.
- **No white flash.** Pages open dark straight away, and files you've turned off open in normal colors straight away.
- **Printing is unaffected.** Darkly only changes what you see on screen.

## Install

Darkly isn't in the Chrome Web Store, so you load it from this folder.

1. Download this repository, or clone it:
   ```sh
   git clone https://github.com/Vaibhavdixit1/darkly.git
   ```
2. In Chrome, open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `darkly` folder.
5. Refresh any Docs, Sheets or Gmail tabs that were already open.

To update later, pull the latest code, click the reload arrow on the Darkly card in `chrome://extensions`, and refresh your tabs.

## Using it

Click the moon icon in the Chrome toolbar to open the popup. Every change applies to your open tabs immediately.

| Setting | What it does |
|---|---|
| Main switch (next to "Darkly") | Turns Darkly on or off everywhere. A small "off" badge appears on the toolbar icon while it's off. |
| This document / This spreadsheet | Keeps just the open file in normal colors. Shown only when a Doc or Sheet is open. |
| Google Docs, Google Sheets, Gmail | Turns Darkly on or off for each app. |
| Darkness | How dark pages get. 90% is the default. |
| Keep images in original colors | Switches photos and logos back to their real colors. |
| Turn on | **Always**, **Match system** or **Schedule** with a start and end time. If Darkly is off because of the schedule, the popup says when it turns on. |

To change the keyboard shortcut, click **Change shortcut** at the bottom of the popup.

If Chrome sync is on, your settings follow you to every computer where you're signed in to Chrome.

## Known limitations

- **Very bright colors come back a little paler.** Bright yellows and reds in photos and logos look slightly lighter or duller than the original. It's a limit of darkening by color inversion.
- **Small pictures inside Docs stay darkened.** Images under about 32 pixels, like icons, are left darkened so they stay visible on the dark page.
- **Pictures inside Sheets cells haven't been tested yet.**
- **Shadows become thin edges.** A darkened shadow would show as a light glow, so menus and dialogs get a thin outline instead.

## Permissions and privacy

Darkly runs entirely in your browser. It doesn't send any data anywhere, and it has no analytics or tracking.

| Permission | Why it's needed |
|---|---|
| Storage | Saves your settings and syncs them through your Chrome account. |
| Active tab | Lets the popup read the open tab's address and title, to show the "This document" switch. Only when you open the popup. |
| Access to Docs, Sheets and Gmail | Darkens those pages. |
| Access to other google.com sites | Google's account menu and apps grid load from other Google addresses. Darkly uses this access only to fix images and shadows inside those menus. On other Google sites it does nothing. |

Darkly also keeps a copy of your settings in the page's local storage under `darkly-settings`. That's how pages open in the right colors without a flash.

## How it works

- **Darkening.** Darkly applies `invert()` plus `hue-rotate(180deg)` to the whole page. White becomes dark gray, black text becomes light, and colors keep roughly the same hue.
- **Real colors for images.** Images get the exact reverse filter, so they show their real colors after the page filter. The slider changes the darkness, so the reverse filter is recalculated from the darkness level.
- **Photos inside Docs.** Docs paints photos onto its canvas along with the text, so no CSS selector can reach them. A small script in the page's own context flips each photo as Docs paints it. It also repaints photos already on screen when dark mode is switched.
- **Embedded Google menus.** The account menu and apps grid are separate frames from other Google addresses. The page tells those frames when it's darkened, so they can fix their own images and shadows.
- **Gmail's dark theme.** Darkly reads Gmail's background color. If it's already dark, Darkly darkens only the opened email.

## Project structure

```
manifest.json                 Extension manifest (Manifest V3)
icons/                        Toolbar and extension icons
docs/popup.png                Screenshot used in this README
src/
  background.js               Keyboard shortcut, toolbar badge, dev reload
  shared/
    settings.js               Default settings and helpers used everywhere
    schedule.js               "Turn on" schedule logic
  content/
    darkly.css                The page filter and its exceptions
    darkly.js                 Applies your settings to Docs, Sheets and Gmail
    gmail-theme.js            Detects Gmail's own dark theme
    canvas-images.js          Keeps photos painted on Docs and Sheets canvases in real colors
    frame-bridge.js           Tells embedded Google frames when the page is darkened
    frame-images.js / .css    Fixes images and shadows inside those frames
    dev-hooks.js              Testing hooks, active only when loaded unpacked
  popup/
    popup.html / .css / .js   The toolbar popup
    file-toggle.js            "This document" switch
    schedule.js               "Turn on" controls
```

## Development

There's no build step. Edit the files, reload Darkly in `chrome://extensions`, and refresh the tab.

When Darkly is loaded unpacked, two testing hooks are available from the DevTools console of a Docs, Sheets or Gmail tab:

```js
// Reload the extension from disk
window.postMessage({ darkly: "dev-reload" }, "*");

// Change settings without the popup
window.postMessage({ darkly: "dev-set", patch: { schedule: "always" } }, "*");
```

After `dev-reload`, refresh the page so it gets the new code. In Gmail, changing only the `#inbox` part of the address doesn't count as a refresh, so use the browser's reload button. Both hooks are switched off in any version installed from a store.
