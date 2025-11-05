import { ViewStyle } from "react-native";

export default {
  col: {
    flexDirection: "column",
  },
  colReverse: {
    flexDirection: "column-reverse",
  },
  wrap: {
    flexWrap: "wrap",
  },
  flexGrow: {
    flexGrow: 1,
  },
  row: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  itemsCenter: {
    alignItems: "center",
  },
  itemsStart: {
    alignItems: "flex-start",
  },
  itemsStretch: {
    alignItems: "stretch",
  },
  itemsEnd: {
    alignItems: "flex-end",
  },
  justifyCenter: {
    justifyContent: "center",
  },
  justifyAround: {
    justifyContent: "space-around",
  },
  justifyBetween: {
    justifyContent: "space-between",
  },
  justifyEnd: {
    justifyContent: "flex-end",
  },
  justifyStart: {
    justifyContent: "flex-start",
  },
  selfCenter: {
    alignSelf: "center",
  },
  alignContentEnd: {
    alignContent: "flex-end",
  },
  /* Sizes Layouts */
  flex_1: {
    flex: 1,
  },
  fullWidth: {
    width: "100%",
  },
  half3DWidth: {
    width: "25%",
  },
  fullHeight: {
    height: "100%",
  },
  /* Positions */
  relative: {
    position: "relative",
  },
  absolute: {
    position: "absolute",
  },
  top0: {
    top: 0,
  },
  bottom0: {
    bottom: 0,
  },
  left0: {
    left: 0,
  },
  right0: {
    right: 0,
  },
  z1: {
    zIndex: 1,
  },
  z10: {
    zIndex: 10,
  },
} as const satisfies Record<string, ViewStyle>;
