export function getVariableColor(
  varName: string,
  defaultValue: string = "#000000"
): string {
  if (typeof window === "undefined") return defaultValue;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  if (!value) return defaultValue;

  // If it's HSL (common in shadcn), convert to something Konva likes or just return the raw value if it's already a color
  // Shadcn variables are usually like "222.2 84% 4.9%"
  if (value.includes(" ")) {
    return `hsl(${value.replaceAll(" ", ", ")})`;
  }
  return value;
}
