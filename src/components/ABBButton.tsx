import { memo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PALETTE, SHELL } from "@/theme";
import type { FaceButton } from "@/game/types";

interface ABBButtonProps {
  onFaceChange?: (button: FaceButton, pressed: boolean) => void;
  /** Diameter of each round button. */
  size?: number;
}

interface FaceActionButtonProps {
  label: FaceButton;
  color: string;
  size: number;
  onPress: (pressed: boolean) => void;
}

const DEFAULT_SIZE = 62;

function FaceActionButton({
  label,
  color,
  size,
  onPress,
}: FaceActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Button ${label}`}
      onPressIn={() => onPress(true)}
      onPressOut={() => onPress(false)}
      hitSlop={4}
      style={({ pressed }) => [
        styles.face,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        pressed && styles.facePressed,
      ]}
    >
      <Text style={[styles.faceLabel, { fontSize: Math.round(size * 0.36) }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Game Boy style A/B pair laid out on a diagonal: A sits high on the right,
 * B low on the left. A jumps (and restarts), B runs; holding both run jumps.
 */
function ABBButton({ onFaceChange, size = DEFAULT_SIZE }: ABBButtonProps) {
  const [pressed, setPressed] = useState({ a: false, b: false });
  const combined = pressed.a && pressed.b;

  const handle = (button: FaceButton) => (isPressed: boolean) => {
    setPressed((current) => ({ ...current, [button.toLowerCase()]: isPressed }));
    onFaceChange?.(button, isPressed);
  };

  return (
    <View
      style={{ width: size * 2, height: Math.round(size * 1.7) }}
      accessibilityRole="none"
    >
      {combined ? (
        <View style={styles.comboBadge}>
          <Text style={styles.comboLabel}>AB</Text>
        </View>
      ) : null}
      <View style={[styles.slot, { left: size, top: 0 }]}>
        <FaceActionButton
          label="A"
          color={PALETTE.shirt}
          size={size}
          onPress={handle("A")}
        />
      </View>
      <View style={[styles.slot, { left: 0, top: Math.round(size * 0.7) }]}>
        <FaceActionButton
          label="B"
          color={PALETTE.pants}
          size={size}
          onPress={handle("B")}
        />
      </View>
    </View>
  );
}

export default memo(ABBButton);

const styles = StyleSheet.create({
  slot: {
    position: "absolute",
  },
  face: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: SHELL.faceEdge,
    borderBottomWidth: 6,
    borderBottomColor: SHELL.faceShadow,
  },
  facePressed: {
    borderBottomWidth: 3,
    transform: [{ translateY: 3 }],
  },
  faceLabel: {
    color: PALETTE.text,
    fontWeight: "bold",
    includeFontPadding: false,
  },
  comboBadge: {
    position: "absolute",
    left: 0,
    top: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: PALETTE.gold,
  },
  comboLabel: {
    color: PALETTE.panel,
    fontSize: 11,
    fontWeight: "bold",
  },
});
