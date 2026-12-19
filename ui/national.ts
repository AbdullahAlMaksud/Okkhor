import layout from "../engine/national.json";

const { keys, afterG, altGr }: Record<string, Record<string, string>> = layout;

// The scratchpad owns the entire preedit range. Replace just the held virama.
export function nationalKey(key: string, pending: boolean, alt: boolean) {
  if (pending && (key === "Escape" || key === "Backspace")) return "";
  if (key.length !== 1) return undefined;
  if (key === " " && !alt) return pending ? "্ " : " ";
  const output = alt ? altGr[key] : keys[key];
  if (output === undefined) return undefined;
  if (!pending) return output;
  if (!alt && key === "g") return "্";
  return (!alt && afterG[key]) || "্" + output;
}
