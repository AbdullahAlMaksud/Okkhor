// Style only Okkhor Phonetic. Never inspect input events or candidate text.
import St from "gi://St";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import { getInputSourceManager } from "resource:///org/gnome/shell/ui/status/keyboard.js";

export default class OkkhorSuggestions extends Extension {
  enable() {
    this.spacing = this.dir.get_child("candidates.css");
    this.ink = this.dir.get_child("ink.css");
    this.settings = this.getSettings("org.gnome.shell.extensions.okkhor");
    this.sources = getInputSourceManager();
    this.signal = this.sources.connect("current-source-changed", () => this.sync());
    this.preference = this.settings.connect("changed::black-panel", () => this.sync());
    this.sync();
  }

  sync() {
    this.unload();
    const source = this.sources.currentSource;
    if (source?.type !== "ibus" || source.id !== "okkhor") return;

    this.theme = St.ThemeContext.get_for_stage(global.stage).get_theme();
    this.theme.load_stylesheet(this.spacing);
    this.black = this.settings.get_boolean("black-panel");
    if (this.black) this.theme.load_stylesheet(this.ink);
  }

  unload() {
    if (!this.theme) return;
    if (this.black) this.theme.unload_stylesheet(this.ink);
    this.theme.unload_stylesheet(this.spacing);
    this.theme = null;
  }

  disable() {
    this.sources.disconnect(this.signal);
    this.settings.disconnect(this.preference);
    this.unload();
    this.sources = this.settings = this.spacing = this.ink = null;
  }
}
