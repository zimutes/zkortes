// O portal de capturas do GNOME pisca sempre o ecrã e só entrega a imagem quando o flash acaba
// (meio segundo). As aplicações não o podem desligar, e a shell não sabe qual delas pediu a captura:
// quem lhe fala é o portal. Por isso o zKortes avisa aqui, imediatamente antes de pedir a sua.
//
// O aviso só é aceite a quem tem o nome pt.zimutes.zKortes no D-Bus, serve para uma captura e caduca.
// As capturas das outras aplicações continuam a piscar, que é como se dá por elas.
//
// Mostra também a contagem do temporizador, no indicador do volume: não tira o foco a ninguém e
// esconde-se sozinho se o zKortes desaparecer a meio.
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Meta from 'gi://Meta';

import {Extension, InjectionManager} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {ScreenshotService} from 'resource:///org/gnome/shell/ui/screenshot.js';

const APP = 'pt.zimutes.zKortes';
const PATH = '/pt/zimutes/zKortes/Flash';
const IFACE = `<node>
  <interface name="pt.zimutes.zKortes.Flash">
    <method name="SaltarProximo"/>
    <method name="Contagem"><arg type="u" direction="in" name="segundos"/></method>
  </interface>
</node>`;
const VALIDADE = GLib.USEC_PER_SEC / 2;
const ESPERA_JANELA = 3 * GLib.USEC_PER_SEC; // da captura até abrir a escolha da zona

export default class ZKortes extends Extension {
    enable() {
        this._ate = 0;
        this._janelasAte = 0;
        this._espera = 0;
        this._dono = null;
        this._vigia = Gio.DBus.session.watch_name(APP, Gio.BusNameWatcherFlags.NONE,
            (_bus, _nome, dono) => this._mudarDono(dono),
            () => this._mudarDono(null));
        this._dbus = Gio.DBusExportedObject.wrapJSObject(IFACE, this);
        this._dbus.export(Gio.DBus.session, PATH);

        const extensao = this;
        this._injecoes = new InjectionManager();
        this._injecoes.overrideMethod(ScreenshotService.prototype, 'ScreenshotAsync', original =>
            async function (params, ...resto) {
                const [cursor, flash, ficheiro] = params;
                const nossa = extensao._gastarAviso();
                await original.call(this, [cursor, flash && !nossa, ficheiro], ...resto);
                // Um menu da shell aberto já ficou na imagem. Fecha-se, como faz a captura do próprio
                // GNOME, senão tapava a escolha da zona e ficava-lhe com o teclado.
                if (nossa) {
                    Main.layoutManager.emit('system-modal-opened');
                    extensao._janelasAte = GLib.get_monotonic_time() + ESPERA_JANELA;
                }
            });
        global.display.connectObject('window-created', (_display, janela) => {
            if (GLib.get_monotonic_time() > this._janelasAte)
                return;
            janela.connectObject('shown', () => this._focar(janela), this);
            // A shell leva uns instantes a pô-la por cima das outras: tenta durante meio segundo.
            janela.get_compositor_private()?.connectObject('first-frame', () => {
                let vezes = 10;
                this._pararEspera();
                this._espera = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 50, () => {
                    if (!this._dispensarMenu(janela) && --vezes > 0)
                        return GLib.SOURCE_CONTINUE;
                    this._espera = 0;
                    return GLib.SOURCE_REMOVE;
                });
            }, this);
        }, this);
    }

    disable() {
        this._pararEspera();
        global.display.disconnectObject(this);
        for (const ator of global.get_window_actors()) {
            ator.disconnectObject(this);
            ator.meta_window.disconnectObject(this);
        }
        this._clique = null;
        this._injecoes.clear();
        this._injecoes = null;
        this._dbus.unexport();
        this._dbus = null;
        Gio.DBus.session.unwatch_name(this._vigia);
        this._vigia = 0;
        this._dono = null;
    }

    // Um aviso por gastar não passa para quem vier a seguir.
    _mudarDono(dono) {
        this._dono = dono;
        this._ate = 0;
    }

    _recusar(invocation) {
        if (invocation.get_sender() === this._dono)
            return false;
        invocation.return_error_literal(Gio.DBusError, Gio.DBusError.ACCESS_DENIED, `Só para ${APP}`);
        return true;
    }

    SaltarProximoAsync(_params, invocation) {
        if (this._recusar(invocation))
            return;
        this._ate = GLib.get_monotonic_time() + VALIDADE;
        invocation.return_value(null);
    }

    // Zero esconde o número.
    ContagemAsync([segundos], invocation) {
        if (this._recusar(invocation))
            return;
        if (segundos > 0)
            Main.osdWindowManager.showAll(Gio.ThemedIcon.new('camera-photo-symbolic'), `${segundos}`, null);
        else
            Main.osdWindowManager.hideAll();
        invocation.return_value(null);
    }

    // Quem usou outra janela durante a contagem deixou-a com o foco, e o GNOME não o dá a uma janela que
    // abre sozinha: punha-a por baixo, e o Esc e o Enter da escolha da zona iam parar à outra.
    _focar(janela) {
        if (janela.get_wm_class() === APP)
            janela.activate(global.display.get_current_time_roundtrip());
    }

    // Um menu aberto noutra aplicação continua a prender o rato e gastava o primeiro clique. Dispensa-o
    // um clique do meio, que a escolha da zona ignora, e só se for ela que está debaixo do ponteiro.
    // Devolve false se vale a pena voltar a tentar.
    _dispensarMenu(janela) {
        const menus = [Meta.WindowType.DROPDOWN_MENU, Meta.WindowType.POPUP_MENU];
        if (janela.get_wm_class() !== APP || !janela.is_fullscreen() ||
            !global.get_window_actors().some(a => menus.includes(a.meta_window.get_window_type())))
            return true;
        const [x, y] = global.get_pointer();
        let alvo = global.stage.get_actor_at_pos(Clutter.PickMode.REACTIVE, x, y);
        while (alvo && !(alvo instanceof Meta.WindowActor))
            alvo = alvo.get_parent();
        if (alvo?.meta_window !== janela)
            return false;
        this._clique ??= Clutter.get_default_backend().get_default_seat()
            .create_virtual_device(Clutter.InputDeviceType.POINTER_DEVICE);
        for (const estado of [Clutter.ButtonState.PRESSED, Clutter.ButtonState.RELEASED])
            this._clique.notify_button(GLib.get_monotonic_time(), Clutter.BUTTON_MIDDLE, estado);
        return true;
    }

    _pararEspera() {
        if (this._espera)
            GLib.source_remove(this._espera);
        this._espera = 0;
    }

    _gastarAviso() {
        const valido = GLib.get_monotonic_time() < this._ate;
        this._ate = 0;
        return valido;
    }
}
