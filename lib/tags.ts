// Tag semantics for the JJS Skill Builder TAG node (8 fields, per community
// documentation: TAG, VALUE, TIME, CHECK, ADD/REMOVE, SET, BRANCH, LAST HIT).
//
// Modelled behavior (documented in docs/research/03-block-reference.md):
// - mutate mode (CHECK off): Add → value += VALUE (SET forces value = VALUE),
//   Remove → value -= VALUE. TIME is the persistence window (decay is noted
//   by the simulator but not scheduled inside a single cast).
// - check mode (CHECK on): compare the current value against an expression.
//   Expressions: "true" / "" → equality against VALUE, or a comparison
//   ">=5", "<=1", "==3", ">2", "<1", "!=0", or a bare number (equality).
//   A passing check fires BRANCH and replaces the rest of the default line
//   (the community "variant" pattern).

export interface TagCheck {
  op: "==" | "!=" | ">" | ">=" | "<" | "<=";
  value: number;
}

const OPS = [">=", "<=", "==", "!=", ">", "<"] as const;

/** Parse a CHECK field. Returns null when the expression is unusable. */
export function parseTagCheck(check: unknown, fallbackValue?: unknown): TagCheck | null {
  if (check === undefined || check === null || check === false || check === "") return null;
  const raw =
    typeof check === "string" ? check.trim() : typeof check === "boolean" ? (check ? "true" : "") : String(check);
  if (!raw || raw.toLowerCase() === "false") return null;
  if (raw.toLowerCase() === "true" || raw.toLowerCase() === "on") {
    return { op: "==", value: Number(fallbackValue ?? 0) };
  }
  for (const op of OPS) {
    if (raw.startsWith(op)) {
      const n = parseFloat(raw.slice(op.length).trim());
      if (Number.isFinite(n)) return { op, value: n };
      return null;
    }
  }
  const n = parseFloat(raw);
  if (Number.isFinite(n) && /^-?\d+(\.\d+)?$/.test(raw)) return { op: "==", value: n };
  return null;
}

export function evalTagCheck(check: TagCheck, current: number): boolean {
  switch (check.op) {
    case "==":
      return current === check.value;
    case "!=":
      return current !== check.value;
    case ">":
      return current > check.value;
    case ">=":
      return current >= check.value;
    case "<":
      return current < check.value;
    case "<=":
      return current <= check.value;
  }
}

export function formatCheck(check: TagCheck): string {
  return `${check.op}${check.value}`;
}

/** Apply a mutate-mode TAG operation to a tag store. */
export function applyTagMutation(
  store: Record<string, number>,
  name: string,
  value: number,
  mode: "Add" | "Remove",
  set: boolean
): number {
  const current = store[name] ?? 0;
  let next: number;
  if (set) next = value;
  else if (mode === "Remove") next = current - value;
  else next = current + value;
  store[name] = next;
  return next;
}
