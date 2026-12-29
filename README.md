<h1 align="center">zKortes</h1>

<p align="center"><b>Snip, scribble, paste.</b><br>A snipping tool for GNOME on Wayland, built around the touchpad.</p>

<p align="center">
  <img src="https://img.shields.io/badge/GNOME-50-4A86CF?logo=gnome&logoColor=white" alt="GNOME 50">
  <img src="https://img.shields.io/badge/Wayland-native-FFBC00?logo=wayland&logoColor=white" alt="Wayland">
  <img src="https://img.shields.io/badge/Python-GTK%204-3776AB?logo=python&logoColor=white" alt="Python and GTK 4">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2EA44F" alt="MIT license"></a>
</p>

<p align="center"><b>English</b> · <a href="LEIAME.md">Português</a></p>

<p align="center">
  <img src="docs/editor.png" width="760" alt="The editor, with an ellipse, a highlight, an arrow, some text and a censored code drawn over a screenshot">
</p>

- **One gesture.** Press Super+S and drag. The editor opens and the image is already on the clipboard.
- **Draw without clicking.** Hold Ctrl and move your finger.
- **Timer.** 3, 5 or 10 seconds, for menus that won't stay open.
- **Censoring that can't be undone.** The original pixels are replaced, not blurred.
- **Offline.** No network access, no telemetry.

## Install

```bash
# Fedora
sudo dnf install python3-gobject python3-cairo gtk4 libadwaita libportal
# Debian, Ubuntu
sudo apt install python3-gi python3-gi-cairo gir1.2-gtk-4.0 gir1.2-adw-1 gir1.2-xdp-1.0
```

```bash
git clone https://github.com/zimutes/zkortes
cd zkortes
./instalar.sh
```

Log out and back in, press **Super+S**, and choose *Allow* the first time GNOME asks.

No root needed. The app runs from the cloned folder, so keep it.

| | |
|---|---|
| Another shortcut | `ZKORTES_ATALHO='<Super><Shift>s' ./instalar.sh` |
| Update | `git pull && ./instalar.sh` (close open editors first: the app restarts) |
| Uninstall | `./desinstalar.sh` |

Needs GTK 4.12+ and libadwaita 1.4+. Tested on Fedora with GNOME 50; the Debian and Ubuntu packages are untested.
The interface is in Portuguese.

## Snip

<p align="center">
  <img src="docs/selection.png" width="760" alt="Choosing an area around an open menu, with its size in pixels">
</p>

Drag over the area, or click two corners. **Enter** takes the whole screen, **Esc** cancels.

### Timer

<table>
  <tr>
    <td><img src="docs/timer-buttons.png" alt="The 3, 5 and 10 second buttons at the bottom of the screen"></td>
    <td><img src="docs/timer-countdown.png" alt="An open menu while the countdown shows 3"></td>
  </tr>
</table>

After Super+S, press **3**, **5** or **0** (10 seconds), or use the buttons. Open the menu, wait, snip.
Super+S again skips the wait.

## Draw

| Key | |
|---|---|
| **P** **M** **A** | pen, marker, arrow |
| **R** **E** **T** | rectangle, ellipse, text |
| **B** | censor |
| **1** – **6** | colour |
| **+** **−** | thickness, text size |
| **Ctrl** (hold) | draw without clicking |
| **Shift** (hold) | straight lines, squares, circles |
| **Ctrl+C** | copy and close |
| **Ctrl+S** · **Ctrl+Shift+S** | save · save as |
| **Ctrl+Z** · **Ctrl+Shift+Z** | undo · redo |
| **N** | new snip |
| **Esc** | close |

Shapes take two clicks, start and end. Strokes are smoothed, and nearly straight ones are straightened.
Pinch to zoom, two fingers to pan.

## Good to know

<details>
<summary><b>Super+S used to open the quick settings</b></summary><br>

The installer frees the shortcut, and `./desinstalar.sh` gives it back. The panel still opens from the top bar.
</details>

<details>
<summary><b>What the GNOME extension is for</b></summary><br>

GNOME flashes the screen white on every screenshot, and apps can't turn that off. The bundled extension skips the
flash for zKortes only. It also shows the countdown and gives zKortes the keyboard when the timer ends.

It loads at login and needs GNOME 50. Without it, the flash stays, the countdown is a single notification, and an
extra click may be needed before choosing the area.
</details>

<details>
<summary><b>Permission was denied by mistake</b></summary><br>

zKortes falls back to GNOME's own area selector. To be asked again:

```bash
gdbus call --session --dest org.freedesktop.impl.portal.PermissionStore \
  --object-path /org/freedesktop/impl/portal/PermissionStore \
  --method org.freedesktop.impl.portal.PermissionStore.DeletePermission \
  screenshot screenshot pt.zimutes.zKortes
```
</details>

<details>
<summary><b>What happens to the screenshots</b></summary><br>

GNOME hands each one over as a file, which zKortes deletes as soon as it is loaded. Nothing else is written to disk
unless you save it. Censored areas become opaque blocks of random noise around the average colour.
</details>

## License

[MIT](LICENSE) © zimutek

<br>
<p align="right"><sub>Documentation written by AI.</sub></p>
