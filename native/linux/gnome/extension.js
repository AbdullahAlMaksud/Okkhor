// Only the Shell controls IBus candidate styling on GNOME Wayland.
// Do not read key events, candidates or the contents of focused fields.
import St from "gi://St";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import { getInputSourceManager } from "resource:///org/gnome/shell/ui/status/keyboard.js";

export default class OkkhorSuggestions extends Extension {
  enable() {
    this.file = this.dir.get_child("candidates.css");
    this.sources = getInputSourceManager();
    this.signal = this.sources.connect("current-source-changed", () => this.sync());
    this.sync();
  }

  sync() {
    const source = this.sources.currentSource;
    if (source?.type !== "ibus" || source.id !== "okkhor") {
      this.unload();
    } else if (!this.theme) {
      const theme = St.ThemeContext.get_for_stage(global.stage).get_theme();
      theme.load_stylesheet(this.file);
      this.theme = theme;
    }
  }

  unload() {
    this.theme?.unload_stylesheet(this.file);
    this.theme = null;
  }

  disable() {
    this.sources.disconnect(this.signal);
    this.unload();
    this.sources = this.file = null;
  }
}
