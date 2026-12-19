import Adw from "gi://Adw";
import Gio from "gi://Gio";
import { ExtensionPreferences } from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";

export default class OkkhorPreferences extends ExtensionPreferences {
  fillPreferencesWindow(window) {
    const page = new Adw.PreferencesPage();
    const group = new Adw.PreferencesGroup({ title: "Bangla (Okkhor)" });
    const row = new Adw.SwitchRow({
      title: "কালো প্যানেল · Black panel",
      subtitle: "বন্ধ রাখলে সিস্টেমের রং থাকবে। Turn off to use desktop colours.",
    });
    this.getSettings("org.gnome.shell.extensions.okkhor").bind("black-panel", row, "active", Gio.SettingsBindFlags.DEFAULT);
    group.add(row);
    page.add(group);
    window.add(page);
  }
}
