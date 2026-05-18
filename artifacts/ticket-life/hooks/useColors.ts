import colors from "@/constants/colors";

// Ticket Life is dark mode only — always use the dark palette
export function useColors() {
  const palette = (colors as Record<string, typeof colors.light>).dark ?? colors.light;
  return { ...palette, radius: colors.radius };
}
