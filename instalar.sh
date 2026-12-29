#!/usr/bin/env bash
# Instala o zKortes para o utilizador atual (GNOME em Wayland):
#   comando ~/.local/bin/zkortes, entrada no menu, arranque residente com a sessão, atalho de teclado
#   e a extensão do GNOME que tira o flash branco e mostra a contagem do temporizador.
# Pode correr-se de novo depois de atualizar o código: reinicia a instância residente.
# Outro atalho:  ZKORTES_ATALHO='<Super><Shift>s' ./instalar.sh
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BIN="$HOME/.local/bin/zkortes"
ATALHO="${ZKORTES_ATALHO:-<Super>s}"
APP_ID=pt.zimutes.zKortes
EXT_ID=zkortes@zimutes
MK=org.gnome.settings-daemon.plugins.media-keys
KB=/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/zkortes/

python3 -c "import cairo, gi; gi.require_version('Gtk','4.0'); gi.require_version('Adw','1'); gi.require_version('Xdp','1.0')" 2>/dev/null || {
  echo "Faltam dependências. Fedora: sudo dnf install python3-gobject python3-cairo gtk4 libadwaita libportal"
  echo "                     Debian: sudo apt install python3-gi python3-gi-cairo gir1.2-gtk-4.0 gir1.2-adw-1 gir1.2-xdp-1.0"
  exit 1
}

mkdir -p "$HOME/.local/bin" "$HOME/.local/share/applications" "$HOME/.config/autostart"

# Lançador: se a app já está a correr pede a captura por D-Bus (instantâneo); senão arranca-a.
cat > "$BIN" <<EOF
#!/usr/bin/env bash
if [ \$# -eq 0 ] && gdbus call --session --dest $APP_ID --object-path /${APP_ID//.//} --method org.freedesktop.Application.Activate '{}' >/dev/null 2>&1; then
  exit 0
fi
exec python3 "$DIR/zkortes.py" "\$@"
EOF
chmod +x "$BIN"

cat > "$HOME/.local/share/applications/$APP_ID.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=zKortes
Comment=Captura parte do ecrã e deixa riscar ou escrever por cima · by zimutek
Exec=$BIN
Icon=applets-screenshooter
Terminal=false
Categories=Utility;Graphics;
Keywords=captura;screenshot;snip;recorte;anotar;
StartupNotify=false
EOF

cat > "$HOME/.config/autostart/$APP_ID.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=zKortes (residente)
Exec=$BIN --background
NoDisplay=true
X-GNOME-Autostart-enabled=true
EOF

# Atalho de teclado
atuais="$(gsettings get $MK custom-keybindings)"
novos="$(python3 -c '
import ast, sys
cur, path = sys.argv[1], sys.argv[2]
lst = [] if cur.startswith("@as") else ast.literal_eval(cur)
print(lst if path in lst else lst + [path])' "$atuais" "$KB")"
gsettings set $MK custom-keybindings "$novos"
gsettings set $MK.custom-keybinding:$KB name 'zKortes'
gsettings set $MK.custom-keybinding:$KB command "$BIN"
gsettings set $MK.custom-keybinding:$KB binding "$ATALHO"

# Super+S é, por omissão, o atalho das Definições rápidas do GNOME: liberta-o.
if [ "$(gsettings get org.gnome.shell.keybindings toggle-quick-settings)" = "['$ATALHO']" ]; then
  gsettings set org.gnome.shell.keybindings toggle-quick-settings "[]"
  echo "Nota: $ATALHO deixou de abrir as Definições rápidas (repor: gsettings reset org.gnome.shell.keybindings toggle-quick-settings)"
fi

# Extensão que salta o flash branco do GNOME nas capturas do zKortes e mostra a contagem. A shell só a carrega ao iniciar
# sessão, por isso é ativada pelas definições: o «gnome-extensions enable» recusa-a até lá.
EXT="$HOME/.local/share/gnome-shell/extensions/$EXT_ID"
nova=1; diff -rq "$DIR/extensao" "$EXT" >/dev/null 2>&1 && nova=0
mkdir -p "$EXT"
cp "$DIR/extensao/metadata.json" "$DIR/extensao/extension.js" "$EXT/"
gsettings set org.gnome.shell enabled-extensions "$(python3 -c '
import ast, sys
cur, ext = sys.argv[1], sys.argv[2]
lst = [] if cur.startswith("@as") else ast.literal_eval(cur)
print(lst if ext in lst else lst + [ext])' "$(gsettings get org.gnome.shell enabled-extensions)" "$EXT_ID")"

# (Re)arranca a instância residente com o código atual.
if gdbus introspect --session --dest $APP_ID --object-path /${APP_ID//.//} >/dev/null 2>&1; then
  "$BIN" --sair || true
  sleep 1
fi
setsid -f "$BIN" --background >/dev/null 2>&1 < /dev/null

echo "zKortes instalado. Atalho: $ATALHO"
echo "Na primeira captura o GNOME pede autorização para capturar o ecrã: escolhe Permitir."
[ $nova = 0 ] || echo "A extensão do GNOME (sem flash branco, contagem no ecrã) só muda quando terminares sessão e voltares a entrar."
