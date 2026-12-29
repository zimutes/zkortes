<h1 align="center">zKortes</h1>

<p align="center"><b>Recorta, risca, cola.</b><br>Capturas de ecrã para GNOME em Wayland, pensadas para o touchpad.</p>

<p align="center">
  <img src="https://img.shields.io/badge/GNOME-50-4A86CF?logo=gnome&logoColor=white" alt="GNOME 50">
  <img src="https://img.shields.io/badge/Wayland-nativo-FFBC00?logo=wayland&logoColor=white" alt="Wayland">
  <img src="https://img.shields.io/badge/Python-GTK%204-3776AB?logo=python&logoColor=white" alt="Python e GTK 4">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-2EA44F" alt="Licença MIT"></a>
</p>

<p align="center"><a href="README.md">English</a> · <b>Português</b></p>

<p align="center">
  <img src="docs/editor.png" width="760" alt="O editor, com uma elipse, um sublinhado, uma seta, texto e um código censurado por cima de uma captura">
</p>

- **Um só gesto.** Super+S e arrastar. O editor abre e a imagem já está na área de transferência.
- **Desenhar sem clicar.** Ctrl premido e o dedo a mexer.
- **Temporizador.** 3, 5 ou 10 segundos, para os menus que não ficam abertos.
- **Censura sem volta atrás.** Os píxeis originais são substituídos, não desfocados.
- **Offline.** Sem acesso à rede e sem telemetria.

## Instalar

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

Termina a sessão, volta a entrar, carrega em **Super+S** e escolhe *Permitir* quando o GNOME perguntar.

Não precisa de root. A app corre a partir da pasta clonada, por isso não a apagues.

| | |
|---|---|
| Outro atalho | `ZKORTES_ATALHO='<Super><Shift>s' ./instalar.sh` |
| Atualizar | `git pull && ./instalar.sh` (fecha antes os editores: a app reinicia) |
| Desinstalar | `./desinstalar.sh` |

Precisa de GTK 4.12+ e libadwaita 1.4+. Testado no Fedora com GNOME 50; os pacotes de Debian e Ubuntu não foram testados.

## Recortar

<p align="center">
  <img src="docs/selection.png" width="760" alt="Escolha de uma zona à volta de um menu aberto, com o tamanho em píxeis">
</p>

Arrasta sobre a zona, ou clica em dois cantos. **Enter** captura o ecrã inteiro, **Esc** cancela.

### Temporizador

<table>
  <tr>
    <td><img src="docs/timer-buttons.png" alt="Os botões de 3, 5 e 10 segundos ao fundo do ecrã"></td>
    <td><img src="docs/timer-countdown.png" alt="Um menu aberto enquanto a contagem marca 3"></td>
  </tr>
</table>

Depois de Super+S, carrega em **3**, **5** ou **0** (10 segundos), ou usa os botões. Abre o menu, espera, recorta.
Outra vez Super+S salta a espera.

## Riscar

| Tecla | |
|---|---|
| **P** **M** **A** | caneta, marcador, seta |
| **R** **E** **T** | retângulo, elipse, texto |
| **B** | censurar |
| **1** – **6** | cor |
| **+** **−** | espessura, tamanho do texto |
| **Ctrl** (premido) | desenhar sem clicar |
| **Shift** (premido) | linhas direitas, quadrados, círculos |
| **Ctrl+C** | copiar e fechar |
| **Ctrl+S** · **Ctrl+Shift+S** | guardar · guardar como |
| **Ctrl+Z** · **Ctrl+Shift+Z** | desfazer · refazer |
| **N** | nova captura |
| **Esc** | fechar |

As formas fazem-se com dois cliques, início e fim. O traço é suavizado e, se for quase reto, fica direito.
Pinça para o zoom, dois dedos para deslocar.

## Bom saber

<details>
<summary><b>O Super+S abria as definições rápidas</b></summary><br>

O instalador liberta o atalho e o `./desinstalar.sh` devolve-o. O painel continua a abrir na barra de cima.
</details>

<details>
<summary><b>Para que serve a extensão do GNOME</b></summary><br>

O GNOME pisca o ecrã a branco em todas as capturas, e as aplicações não o podem desligar. A extensão incluída salta o
flash só no zKortes. Também mostra a contagem e, no fim do temporizador, dá o teclado ao zKortes.

Entra no início de sessão e precisa do GNOME 50. Sem ela, o flash mantém-se, a contagem é uma só notificação e pode ser
preciso mais um clique antes de escolher a zona.
</details>

<details>
<summary><b>Autorização recusada por engano</b></summary><br>

O zKortes passa a usar a seleção do próprio GNOME. Para voltar a ser perguntado:

```bash
gdbus call --session --dest org.freedesktop.impl.portal.PermissionStore \
  --object-path /org/freedesktop/impl/portal/PermissionStore \
  --method org.freedesktop.impl.portal.PermissionStore.DeletePermission \
  screenshot screenshot pt.zimutes.zKortes
```
</details>

<details>
<summary><b>O que acontece às capturas</b></summary><br>

O GNOME entrega cada uma num ficheiro, que o zKortes apaga assim que o carrega. Mais nada vai para o disco, a não ser
o que guardares. As zonas censuradas passam a blocos opacos de ruído aleatório à volta da cor média.
</details>

## Licença

[MIT](LICENSE) © zimutek

<br>
<p align="right"><sub>Documentação escrita por IA.</sub></p>
