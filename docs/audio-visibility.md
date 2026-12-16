# Automatic audio muting

Load `https://plair.pro/sdk.js?v=2` synchronously in `<head>`, before the game engine.
The SDK mutes HTML audio/video (including detached `new Audio()` sounds) and
Web Audio output when the document is hidden, then restores the game's mute
preference on return. Volume, playback position and game progress are preserved.
It does not start paused media or resume user-suspended audio contexts.

The platform also sends `{plair: 1, type: 'visibility', visible: boolean}` on
visibility changes, iframe load, SDK handshake and bfcache restoration. The SDK
accepts that message only from its parent on `https://plair.pro` or
`https://www.plair.pro`. Its own hidden state always takes priority.

Web Audio's final destination is routed through an SDK-owned gain; application
volume controls and AudioContext scheduling are unchanged. OfflineAudioContext
rendering is excluded. HTML elements keep their current playback state and are
muted rather than paused. Duplicate SDK tags do not stack the hooks.

Run `node --test tests/audio-visibility.test.cjs` for media, graph routing,
manual mute, hidden startup, origin checks and score API regressions.

A cross-origin iframe without this SDK cannot be muted by the parent through
standard browser APIs. Existing third-party games `lopufeed/it-alchemy` and
`lopufeed/PlairPCBuilding` still need their authors to install the script.
The current `f42a/colorful-animals` page contains no audio playback code.
