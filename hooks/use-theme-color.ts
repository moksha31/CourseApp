import { useColorScheme } from "react-native";

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName?: string
) {
  const theme = useColorScheme() ?? "light";

  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  }

  if (colorName) {
    const Colors: Record<string, { light: string; dark: string }> = {
      text: { light: "#111111", dark: "#ffffff" },
      background: { light: "#ffffff", dark: "#000000" },
      primary: { light: "#0ea5e9", dark: "#38bdf8" },
    };

    return Colors[colorName]?.[theme];
  }

  return undefined;
}
