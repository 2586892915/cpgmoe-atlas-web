const LABEL_OVERRIDES: Record<string, string> = {
  other_or_unmapped: "Other tissues",
};

export function humanize(value: string): string {
  if (LABEL_OVERRIDES[value]) return LABEL_OVERRIDES[value];
  return value.replace(/_/g, " ").replace(/^./, (character) => character.toUpperCase());
}

export function count(value: number): string {
  return value.toLocaleString("en-US");
}
