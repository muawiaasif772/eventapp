import { DarkTheme } from "@react-navigation/native";

import type { ThemeConfiguration } from "@/types/theme/config";

const colorsLight = {
  red500: "#C13333",
  gray800: "#303030",
  gray400: "#4D4D4D",
  gray200: "#A1A1A1",
  gray100: "#DFDFDF",
  gray50: "#EFEFEF",
  dark: "#131313",
  gray93: "#EDEDED",
  purple500: "#44427D",
  purple100: "#E1E1EF",
  purple50: "#1B1A23",
  black50: "#131313",
  white100: "#FFFFFF",
} as const;

const colorsDark = {
  red500: "#C13333",
  gray800: "#E0E0E0",
  gray400: "#969696",
  gray200: "#BABABA",
  gray100: "#000000",
  gray50: "#EFEFEF",
  darkLight: "#EFEFEF",
  gray93: "#EDEDED",
  purple500: "#A6A4F0",
  purple100: "#252732",
  purple50: "#1B1A23",
  black50: "#131313",
  white100: "#FFFFFF",
} as const;

const sizes = [
  2, 3, 5, 8, 10, 12, 14, 16, 18, 20, 24, 26, 28, 32, 34, 36, 40, 45, 50, 52,
  60, 65, 68, 70, 72, 78, 80, 82, 84, 86, 88,
] as const;

export const config = {
  colors: colorsLight,
  fonts: {
    sizes,
    colors: colorsLight,
  },
  gutters: sizes,
  backgrounds: colorsLight,
  borders: {
    widths: [1, 2],
    radius: [4, 16],
    colors: colorsLight,
  },
  navigationColors: {
    ...DarkTheme.colors,
    background: colorsLight.dark,
    card: colorsLight.dark,
  },
  variants: {
    dark: {
      colors: colorsDark,
      fonts: {
        colors: colorsDark,
      },
      backgrounds: colorsDark,
      navigationColors: {
        ...DarkTheme.colors,
        background: colorsDark.gray50,
        card: colorsDark.gray50,
      },
    },
  },
} as const satisfies ThemeConfiguration;
