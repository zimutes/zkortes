<h1 align="center">zKortes</h1>

<p align="center">
  <b>Recorta parte do ecrã e rabisca por cima, no GNOME em Wayland.</b><br>
  Inspirado no Snipping Tool do Windows e feito para ser cómodo no touchpad de um portátil.<br>
  <sub>by zimutek</sub>
</p>

<p align="center">
  <a href="README.md">Read me in English</a> · Linux · GNOME · Python + GTK 4 · MIT
</p>

<p align="center">
  <img src="docs/editor.png" width="720" alt="Editor do zKortes com uma elipse, um sublinhado, uma seta, texto e um código censurado por cima de uma captura">
</p>

---

> **Este texto foi escrito por IA** (Claude). A app é partilhada
> tal como está, sem garantias, ver [LICENSE](LICENSE). Foi testada no Fedora 44 com GNOME 50.

## Como funciona

1. Carrega em **Super+S**. O ecrã congela.
2. **Arrasta** sobre a zona, ou **clica em dois cantos**. O editor abre logo, sem botão nenhum
   pelo meio, e a imagem já está na área de transferência.
3. Risca por cima, se quiseres, e carrega em **Ctrl+C** para copiar a versão anotada; o editor fecha logo a seguir.

<p align="center">
  <img src="docs/selection.png" width="720" alt="Escolha da zona: o resto do ecrã escurece e aparece o tamanho">
</p>

## Feito para o touchpad

- **Ctrl premido desenha.** Basta mexer o dedo, sem segurar o clique.
- **As formas fazem-se com dois cliques,** um onde começam e outro onde acabam. Sem arrastar.
- **Traço mais firme.** O risco é suavizado e, se for quase reto, fica direito.
- **Pinça para o zoom,** dois dedos para deslocar.

## Ferramentas e teclas

| Tecla | Ação |
|---|---|
| P M A R E T B | caneta, marcador, seta, retângulo, elipse, texto, censurar |
| 1 – 6 | cor |
| + / − | espessura ou tamanho do texto |
| Shift | linhas direitas, quadrados e círculos |
| Ctrl+C | copiar a imagem anotada e fechar o editor |
| Ctrl+S / Ctrl+Shift+S | guardar / guardar como |
| Ctrl+Z / Ctrl+Shift+Z | desfazer / refazer |
| N | nova captura |
| Esc | cancelar ou fechar |

Durante a escolha da zona, **Enter** captura o ecrã inteiro.

**Censurar** não desfoca nem pixeliza o original, o que às vezes se consegue reverter. Pinta blocos
opacos de ruído aleatório à volta da cor média, por isso o texto tapado não fica na imagem.

## Temporizador

Para menus e tudo o que se fecha quando vais ao atalho. Durante a escolha da zona, carrega em **3**,
**5** ou **0** (10 segundos), ou nos botões em baixo. O ecrã volta ao normal, a contagem aparece em
baixo e no fim o ecrã congela outra vez. **Super+S** durante a contagem captura logo.

## Instalar

Precisas de Python 3, PyGObject, pycairo, GTK 4.12+, libadwaita 1.4+ e libportal:

```bash
sudo dnf install python3-gobject python3-cairo gtk4 libadwaita libportal                         # Fedora
sudo apt install python3-gi python3-gi-cairo gir1.2-gtk-4.0 gir1.2-adw-1 gir1.2-xdp-1.0          # Debian, Ubuntu
```

```bash
git clone https://github.com/zimutes/zkortes
cd zkortes
./instalar.sh                                    # Super+S
ZKORTES_ATALHO='<Super><Shift>s' ./instalar.sh   # ou outro atalho
```

Instala só para o utilizador atual, sem root: o comando `zkortes`, a entrada no menu, o atalho e
um processo em segundo plano que arranca com a sessão, para o atalho responder depressa.
Não apagues a pasta, porque a app corre a partir dela. `./desinstalar.sh` desfaz tudo.

Termina a sessão e volta a entrar uma vez, para o GNOME carregar a extensão de que se fala abaixo.

Para atualizar, fecha os editores abertos (a app reinicia) e corre:

```bash
git pull && ./instalar.sh
```

Se o instalador disser que a extensão mudou, termina a sessão e volta a entrar.

- **Super+S** abre normalmente as definições rápidas do GNOME, por isso o instalador liberta-o.
- **O GNOME pisca o ecrã a branco** em todas as capturas, e as aplicações não o podem desligar. Uma
  pequena extensão da shell (`extensao/`) salta o flash só no zKortes; as capturas das outras
  aplicações continuam a piscar. Também mostra a contagem do temporizador e, no fim, dá o teclado ao
  zKortes. Entra no início de sessão seguinte e precisa do GNOME 50. Sem ela, a contagem é uma só
  notificação e pode ser preciso clicar uma vez antes de escolher a zona.
- **A primeira captura pede autorização** para capturar o ecrã. Escolhe *Permitir*. Se recusares,
  o zKortes usa a seleção do próprio GNOME. Para voltar a ser perguntado:

```bash
gdbus call --session --dest org.freedesktop.impl.portal.PermissionStore \
  --object-path /org/freedesktop/impl/portal/PermissionStore \
  --method org.freedesktop.impl.portal.PermissionStore.DeletePermission \
  screenshot screenshot pt.zimutes.zKortes
```

## Privacidade

Sem acesso à rede e sem telemetria. O GNOME entrega a captura num ficheiro, que o zKortes apaga
assim que o carrega. Mais nada vai para o disco, a não ser que guardes.

## Licença

[MIT](LICENSE) © zimutek
