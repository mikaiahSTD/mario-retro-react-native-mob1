import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PALETTE } from "@/theme";
import type { Direction } from "@/game/types";

interface DirectionButtonProps {
  onDirectionChange?: (direction: Direction, pressed: boolean) => void;
}

interface PadButtonProps {
  direction: Direction;
  glyph: string;
  position: "up" | "left" | "right" | "down";
  onPress: (pressed: boolean) => void;
}

const BUTTON_SIZE = 52;

function PadButton({ direction, glyph, position, onPress }: PadButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Move ${direction}`}
      onPressIn={() => onPress(true)}
      onPressOut={() => onPress(false)}
      style={({ pressed }) => [
        styles.button,
        styles[position],
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={styles.glyph}>{glyph}</Text>
    </Pressable>
  );
}

/** Classic four way pad driving the character movement. */
function DirectionButton({ onDirectionChange }: DirectionButtonProps) {
  return (
    <View style={styles.pad}>
      <PadButton
        direction="up"
        glyph="▲"
        position="up"
        onPress={(pressed) => onDirectionChange?.("up", pressed)}
      />
      <PadButton
        direction="left"
        glyph="◀"
        position="left"
        onPress={(pressed) => onDirectionChange?.("left", pressed)}
      />
      <PadButton
        direction="right"
        glyph="▶"
        position="right"
        onPress={(pressed) => onDirectionChange?.("right", pressed)}
      />
      <PadButton
        direction="down"
        glyph="▼"
        position="down"
        onPress={(pressed) => onDirectionChange?.("down", pressed)}
      />
    </View>
  );
}

export default memo(DirectionButton);

const styles = StyleSheet.create({
  pad: {
    width: BUTTON_SIZE * 3,
    height: BUTTON_SIZE * 3,
  },
  button: {
    position: "absolute",
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#111827",
    backgroundColor: "#3b4a63",
    borderBottomWidth: 4,
    borderBottomColor: "#111827",
  },
  buttonPressed: {
    backgroundColor: "#26334d",
    borderBottomWidth: 2,
    transform: [{ translateY: 2 }],
  },
  up: {
    left: BUTTON_SIZE,
    top: 0,
  },
  left: {
    left: 0,
    top: BUTTON_SIZE,
  },
  right: {
    left: BUTTON_SIZE * 2,
    top: BUTTON_SIZE,
  },
  down: {
    left: BUTTON_SIZE,
    top: BUTTON_SIZE * 2,
  },
  glyph: {
    color: PALETTE.text,
    fontSize: 18,
    fontWeight: "bold",
    includeFontPadding: false,
  },
});
