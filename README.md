# FolioPacer Lite 1.2

**Free offline teleprompter for Chrome, Edge and OBS Studio.** Rehearse a tutorial, devlog or talk with an adjustable reading speed. Choose a light or dark background, or follow your system appearance. Click a word to set up another take.

![FolioPacer Lite showing a script, a gold cue on the first word and manual pace set to 130 words per minute](preview.png)

[Open Lite in your browser](https://shop.foliopacer.com/lite/) · [Compact reader](https://shop.foliopacer.com/lite/?dock=1) · [Download the offline ZIP](https://shop.foliopacer.com/FolioPacer-Lite.zip) · [Privacy](https://shop.foliopacer.com/privacy)

## Pick a reading theme

Choose **Dark**, **Light** or **Follow system** at the top of the reader. The OBS dock and full screen have a compact appearance menu. You can switch while reading without losing your place.

- **Dark** starts with warm text and a gold cue on navy.
- **Light** uses dark text and an underlined amber cue on warm white.
- **Follow system** tracks your device’s light or dark preference when supported.

Lite remembers only this preference locally when browser storage is available. An offline file, a web tab and an OBS dock may have separate storage. Choose again if your preference does not carry over. Save scripts separately.

## Try a first take

1. Download the [release ZIP](https://github.com/FolioPacer/foliopacer-lite/releases/latest) or choose **Code → Download ZIP** on GitHub. Extract the entire folder, then open **index.html** in a current version of Chrome or Edge.
2. Press **Start reading** to try the sample script. Move **Manual pace** between 40 and 260 words per minute. The time estimate under the editor updates as you adjust the speed.
3. Paste your own script or select **Import .txt**. Adjust text size and try **Full screen**. For a glass teleprompter, enable **Mirror** to flip the reading view.
4. Click a word to pause there. Select **Resume** to try that line again. At the first word, use **Start reading**.

## Use Lite inside OBS Studio

1. In a desktop OBS build with browser docks, choose **Docks → Custom Browser Docks**. Enter **FolioPacer Lite** as the name and paste `https://shop.foliopacer.com/lite/?dock=1` as the URL. Apply the change and position the dock near your camera.
2. Choose **Edit script** to paste or import plain text and adjust size, pace, mirror or countdown. Choose **Reader** and then **Start reading**. The three-second lead-in is optional. Select **Cancel** to stop a countdown.
3. Use **−** and **+** to adjust speed while reading. Click a word to pause there. Choose **Resume** to retake the line or **Reset** to go back to the start. Editing and hiding the page pause playback. Keyboard controls require focus inside the dock.
4. Check the OBS preview and make a short test recording before going live. A dock is a control panel. Display Capture or a capture of the OBS window can still include your script. Avoid adding the reader as a Browser Source unless you want it visible to your audience.

Lite runs on a timer. You control recording from OBS. Lite does not connect to the OBS control server, use your microphone or store your edits. Save your script separately before refreshing or closing OBS.

To rehearse offline in a browser, extract the ZIP, open **index.html** and select **Open the compact OBS reader** in the resources below the editor. You can also append `?dock=1` to the local file URL. The reader works without internet after extraction. Opening the online guides and store requires internet.

## Keyboard controls

Press **Tab** until the reading area has focus. Moving the cue pauses playback.

| Key | Action |
| --- | --- |
| Space | Start, pause or resume |
| Left or Right | Move one word |
| Home or End | Jump to the first or last word |
| Esc | Leave full screen, or return to the reader or pause in dock mode |

Switching tabs pauses playback. Lite works offline without a microphone or account. Your script stays in the tab. Keep a separate copy because reloading or closing the page clears edits.

## Need the cue to follow your voice?

[FolioPacer Pro for Windows](https://shop.foliopacer.com/obs/) adds English voice following and hands-free pauses for asides. Pro costs $19 once for one user. On-device voice follow needs microphone access and an initial English model download. Manual pacing is free here in Lite. [Compare editions at the shop](https://shop.foliopacer.com/).

[Try the 12-word pause test](https://shop.foliopacer.com/voice-demo/). Pause after “empty” and watch the cue wait. Play the silent example or try the fixed English script with your browser’s speech service. Your Lite script stays in its own tab.
