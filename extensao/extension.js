// O portal de capturas do GNOME pisca sempre o ecrã e só entrega a imagem quando o flash acaba
// (meio segundo). As aplicações não o podem desligar, e a shell não sabe qual delas pediu a captura:
// quem lhe fala é o portal. Por isso o zKortes avisa aqui, imediatamente antes de pedir a sua.
//
// O aviso só é aceite a quem tem o nome pt.zimutes.zKortes no D-Bus, serve para uma captura e caduca.
// As capturas das outras aplicações continuam a piscar, que é como se dá por elas.
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import {Extension, InjectionManager} from 'resource:///org/gnome/shell/extensions/extension.js';
import {ScreenshotService} from 'resource:///org/gnome/shell/ui/screenshot.js';

const APP = 'pt.zimutes.zKortes';
const PATH = '/pt/zimutes/zKortes/Flash';
const IFACE = `<node>
  <interface name="pt.zimutes.zKortes.Flash">
    <method name="SaltarProximo"/>
  </interface>
</node>`;
const VALIDADE = GLib.USEC_PER_SEC / 2;

export default class SemFlash extends Extension {
    enable() {
        this._ate = 0;
        this._dono = null;
        this._vigia = Gio.DBus.session.watch_name(APP, Gio.BusNameWatcherFlags.NONE,
            (_bus, _nome, dono) => this._mudarDono(dono),
            () => this._mudarDono(null));
        this._dbus = Gio.DBusExportedObject.wrapJSObject(IFACE, this);
        this._dbus.export(Gio.DBus.session, PATH);

        const extensao = this;
        this._injecoes = new InjectionManager();
        this._injecoes.overrideMethod(ScreenshotService.prototype, 'ScreenshotAsync', original =>
            function (params, ...resto) {
                const [cursor, flash, ficheiro] = params;
                return original.call(this, [cursor, flash && !extensao._gastarAviso(), ficheiro], ...resto);
            });
    }

    disable() {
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

    SaltarProximoAsync(_params, invocation) {
        if (invocation.get_sender() !== this._dono) {
            invocation.return_error_literal(Gio.DBusError, Gio.DBusError.ACCESS_DENIED, `Só para ${APP}`);
            return;
        }
        this._ate = GLib.get_monotonic_time() + VALIDADE;
        invocation.return_value(null);
    }

    _gastarAviso() {
        const valido = GLib.get_monotonic_time() < this._ate;
        this._ate = 0;
        return valido;
    }
}
