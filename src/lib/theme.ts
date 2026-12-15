import {
  ActionIcon,
  Button,
  createTheme,
  Drawer,
  MantineColorsTuple,
} from "@mantine/core";

const accent: MantineColorsTuple = [
  "#fff3eb",
  "#ffe1cc",
  "#ffc29c",
  "#ffa46b",
  "#ff8a3d",
  "#f5761f",
  "#db6210",
  "#b24f0b",
  "#8a3d08",
  "#5e2905",
];

// Neutral ink scale; dark[7] is the body background in dark mode.
const dark: MantineColorsTuple = [
  "#ecedea",
  "#b9bbb6",
  "#8c8f8a",
  "#636660",
  "#40433e",
  "#2a2c29",
  "#1a1c1a",
  "#080908",
  "#060706",
  "#040504",
];

export const theme = createTheme({
  primaryColor: "accent",
  primaryShade: 4,
  autoContrast: true,
  luminanceThreshold: 0.35,
  colors: { accent, dark },
  black: "#080908",
  fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  fontFamilyMonospace: "var(--font-geist-mono), ui-monospace, monospace",
  headings: {
    fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  },
  defaultRadius: "xl",
  cursorType: "pointer",
  components: {
    Button: Button.extend({
      defaultProps: { radius: "xl" },
      styles: { label: { fontWeight: 600, letterSpacing: "-0.01em" } },
    }),
    ActionIcon: ActionIcon.extend({
      defaultProps: { radius: "xl", variant: "subtle", color: "gray" },
    }),
    Drawer: Drawer.extend({
      defaultProps: {
        position: "bottom",
        size: "auto",
        withCloseButton: false,
        overlayProps: { backgroundOpacity: 0.5, blur: 6 },
        transitionProps: { transition: "slide-up", duration: 280 },
      },
      classNames: {
        inner: "sheet-inner",
        content: "sheet-content",
        body: "sheet-body",
      },
    }),
  },
});
