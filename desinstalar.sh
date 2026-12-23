#!/usr/bin/env bash
# Remove o que o instalar.sh pôs no sistema e devolve o Super+S às Definições rápidas.
set -uo pipefail

APP_ID=pt.zimutes.zKortes
EXT_ID=zkortes@zimutes
MK=org.gnome.settings-daemon.plugins.media-keys
KB=/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/zkortes/

[ -x "$HOME/.local/bin/zkortes" ] && "$HOME/.local/bin/zkortes" --sair 2>/dev/null

atuais="$(gsettings get $MK custom-keybindings)"
novos="$(python3 -c '
import ast, sys
cur, path = sys.argv[1], sys.argv[2]
lst = [] if cur.startswith("@as") else ast.literal_eval(cur)
print([p for p in lst if p != path])' "$atuais" "$KB")"
gsettings set $MK custom-keybindings "$novos"
for k in name command binding; do gsettings reset $MK.custom-keybinding:$KB $k; done
gsettings reset org.gnome.shell.keybindings toggle-quick-settings

gsettings set org.gnome.shell enabled-extensions "$(python3 -c '
import ast, sys
cur, ext = sys.argv[1], sys.argv[2]
lst = [] if cur.startswith("@as") else ast.literal_eval(cur)
print([e for e in lst if e != ext])' "$(gsettings get org.gnome.shell enabled-extensions)" "$EXT_ID")"
EXT="$HOME/.local/share/gnome-shell/extensions/$EXT_ID"
rm -f "$EXT/metadata.json" "$EXT/extension.js"
rmdir "$EXT" 2>/dev/null

# Esquece a autorização para capturar o ecrã.
gdbus call --session --dest org.freedesktop.impl.portal.PermissionStore \
  --object-path /org/freedesktop/impl/portal/PermissionStore \
  --method org.freedesktop.impl.portal.PermissionStore.DeletePermission \
  screenshot screenshot "$APP_ID" >/dev/null 2>&1

rm -f "$HOME/.local/bin/zkortes" \
      "$HOME/.local/share/applications/$APP_ID.desktop" \
      "$HOME/.config/autostart/$APP_ID.desktop"
echo "zKortes desinstalado (o código continua nesta pasta)."
