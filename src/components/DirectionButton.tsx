import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SHELL } from "@/theme";
import type { Direction } from "@/game/types";

interface DirectionButtonProps {
  onDirectionChange?: (direction: Direction, pressed: boolean) => void;
  /** Width and height of the plastic cross. */
  size?: number;
}

interface Arm {
  direction: Direction;
  glyph: string;
  left: number;
  top: number;
}

const DEFAULT_SIZE = 156;

function buildArms(size: number): Arm[] {
  const arm = size / 3;
  return [
    { direction: "up", glyph: "▲", left: arm, top: 0 },
    { direction: "left", glyph: "◀", left: 0, top: arm },
    { direction: "right", glyph: "▶", left: arm * 2, top: arm },
    { direction: "down", glyph: "▼", left: arm, top: arm * 2 },
  ];
}

/**
 * Classic cross shaped D-pad: a single plastic slab with four pressable arms.
 * Sizes are derived from the `size` prop so it stays usable on small screens.
 */
function DirectionButton({
  onDirectionChange,
  size = DEFAULT_SIZE,
}: DirectionButtonProps) {
  const arm = size / 3;
  const corner = Math.max(6, arm * 0.28);
  const glyphSize = Math.max(10, Math.round(size * 0.1));

  return (
    <View style={[styles.pad, { width: size, height: size }]}>
      {/* A slightly larger dark cross peeking out gives the slab an edge. */}
      <View
        style={[
          styles.outline,
          {
            left: arm - 2,
            top: -2,
            width: arm + 4,
            height: size + 4,
            borderRadius: corner + 2,
          },
        ]}
      />
      <View
        style={[
          styles.outline,
          {
            left: -2,
            top: arm - 2,
            width: size + 4,
            height: arm + 4,
            borderRadius: corner + 2,
          },
        ]}
      />
      {/* Two overlapping bars make the plus shape; the arms sit on top. */}
      <View
        style={[
          styles.slab,
          { left: arm, top: 0, width: arm, height: size, borderRadius: corner },
        ]}
      />
      <View
        style={[
          styles.slab,
          { left: 0, top: arm, width: size, height: arm, borderRadius: corner },
        ]}
      />
      <View
        style={[
          styles.hub,
          {
            left: arm + arm * 0.16,
            top: arm + arm * 0.16,
            width: arm * 0.68,
            height: arm * 0.68,
            borderRadius: arm * 0.34,
          },
        ]}
      />

      {buildArms(size).map(({ direction, glyph, left, top }) => (
        <Pressable
          key={direction}
          accessibilityRole="button"
          accessibilityLabel={`Move ${direction}`}
          onPressIn={() => onDirectionChange?.(direction, true)}
          onPressOut={() => onDirectionChange?.(direction, false)}
          style={({ pressed }) => [
            styles.arm,
            { left, top, width: arm, height: arm, borderRadius: corner },
            pressed && styles.armPressed,
          ]}
        >
          <Text style={[styles.glyph, { fontSize: glyphSize }]}>{glyph}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default memo(DirectionButton);

const styles = StyleSheet.create({
  pad: {
    position: "relative",
  },
  slab: {
    position: "absolute",
    backgroundColor: SHELL.pad,
  },
  outline: {
    position: "absolute",
    backgroundColor: SHELL.padEdge,
  },
  hub: {
    position: "absolute",
    backgroundColor: SHELL.padTop,
    borderWidth: 1,
    borderColor: SHELL.padEdge,
  },
  arm: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  armPressed: {
    backgroundColor: SHELL.padPressed,
  },
  glyph: {
    color: SHELL.brand,
    fontWeight: "bold",
    includeFontPadding: false,
  },
});
