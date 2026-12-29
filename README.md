<h1 align="center">zKortes</h1>

<p align="center">
  <b>Snip part of the screen and scribble on it, for GNOME on Wayland.</b><br>
  Inspired by the Windows Snipping Tool and made to be comfortable on a laptop touchpad.<br>
  <sub>by zimutek</sub>
</p>

<p align="center">
  <a href="LEIAME.md">Leia-me em português</a> · Linux · GNOME · Python + GTK 4 · MIT
</p>

<p align="center">
  <img src="docs/editor.png" width="720" alt="zKortes editor with an ellipse, a highlight, an arrow, some text and a censored code drawn over a screenshot">
</p>

---

> **This README was written by AI** (Claude). The app is shared as-is,
> with no warranty, see [LICENSE](LICENSE). It was tested on Fedora 44 with GNOME 50.
> The interface is in Portuguese for now.

## How it works

1. Press **Super+S**. The screen freezes.
2. **Drag** over the area, or **click two corners**. The editor opens straight away, with no
   button to press, and the image is already on the clipboard.
3. Draw on it if you want, then press **Ctrl+C** to copy the annotated version; the editor closes right after.

<p align="center">
  <img src="docs/selection.png" width="720" alt="Choosing an area: the rest of the screen is dimmed and the size is shown">
</p>

## Made for the touchpad

- **Hold Ctrl to draw.** Just move your finger, with no click to hold down.
- **Shapes take two clicks,** one where they start and one where they end. No dragging.
- **Steadier lines.** Strokes are smoothed, and nearly straight ones are straightened.
- **Pinch to zoom,** two fingers to pan.

## Tools and keys

| Key | Action |
|---|---|
| P M A R E T B | pen, marker, arrow, rectangle, ellipse, text, censor |
| 1 – 6 | colour |
| + / − | thickness or text size |
| Shift | straight lines, squares and circles |
| Ctrl+C | copy the annotated image and close the editor |
| Ctrl+S / Ctrl+Shift+S | save / save as |
| Ctrl+Z / Ctrl+Shift+Z | undo / redo |
| N | new snip |
| Esc | cancel, or close |

While choosing the area, **Enter** takes the whole screen.

**Censor** does not blur or pixelate the original, which can sometimes be reversed. It paints
opaque blocks of random noise around the average colour, so the hidden text isn't in the image.

## Timer

For menus and anything else that closes when you reach for the shortcut. While choosing the area,
press **3**, **5** or **0** (10 seconds), or click the buttons at the bottom. You get the screen back,
the countdown shows at the bottom, and then the screen freezes again. **Super+S** during the
countdown takes the snip right away.

## Install

You need Python 3, PyGObject, pycairo, GTK 4.12+, libadwaita 1.4+ and libportal:

```bash
sudo dnf install python3-gobject python3-cairo gtk4 libadwaita libportal                         # Fedora
sudo apt install python3-gi python3-gi-cairo gir1.2-gtk-4.0 gir1.2-adw-1 gir1.2-xdp-1.0          # Debian, Ubuntu
```

```bash
git clone https://github.com/zimutes/zkortes
cd zkortes
./instalar.sh                                    # Super+S
ZKORTES_ATALHO='<Super><Shift>s' ./instalar.sh   # or another shortcut
```

It installs for the current user only, without root: a `zkortes` command, a menu entry, the
shortcut, and a background process that starts with the session so that the shortcut is quick.
Keep the folder, because the app runs from it. `./desinstalar.sh` undoes everything.

Log out and back in once, so that GNOME loads the extension described below.

To update, close any open editors (the app restarts) and run:

```bash
git pull && ./instalar.sh
```

If the installer says the extension changed, log out and back in.

- **Super+S** normally opens GNOME's quick settings, so the installer frees it.
- **GNOME flashes the screen white** on every screenshot, and apps can't turn that off. A small shell
  extension (`extensao/`) skips the flash for zKortes only, so other apps' screenshots still show it.
  It also shows the timer's countdown and gives zKortes the keyboard when the timer ends. It loads the
  next time you log in, and needs GNOME 50. Without it, the countdown is a single notification and you
  may have to click once before choosing the area.
- **The first snip asks for permission** to take screenshots. Choose *Allow*. If you deny it,
  zKortes uses GNOME's own area selector instead. To be asked again:

```bash
gdbus call --session --dest org.freedesktop.impl.portal.PermissionStore \
  --object-path /org/freedesktop/impl/portal/PermissionStore \
  --method org.freedesktop.impl.portal.PermissionStore.DeletePermission \
  screenshot screenshot pt.zimutes.zKortes
```

## Privacy

No network access and no telemetry. GNOME hands the screenshot over as a file, and zKortes deletes
it as soon as it is loaded. Nothing else is written to disk unless you save it.

## License

[MIT](LICENSE) © zimutek
