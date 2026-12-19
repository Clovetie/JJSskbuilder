// Tiny parser for human/agent-friendly tag strings: "Flames=5, Ammo=2"

export function parseTagString(input: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const part of input.split(",")) {
    const [k, v] = part.split("=");
    const name = k?.trim();
    const value = parseFloat(v ?? "");
    if (name && Number.isFinite(value)) out[name] = value;
  }
  return out;
}
