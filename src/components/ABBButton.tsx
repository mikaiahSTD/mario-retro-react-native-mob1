import { memo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PALETTE } from "@/theme";
import type { FaceButton } from "@/game/types";

interface ABBButtonProps {
  onFaceChange?: (button: FaceButton, pressed: boolean) => void;
}

interface FaceActionButtonProps {
  label: FaceButton;
  color: string;
  onPress: (pressed: boolean) => void;
}

function FaceActionButton({ label, color, onPress }: FaceActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Button ${label}`}
      onPressIn={() => onPress(true)}
      onPressOut={() => onPress(false)}
      style={({ pressed }) => [
        styles.face,
        { backgroundColor: color },
        pressed && styles.facePressed,
      ]}
    >
      <Text style={styles.faceLabel}>{label}</Text>
    </Pressable>
  );
}

/** A jumps (and restarts), B runs. Holding both runs and jumps. */
function ABBButton({ onFaceChange }: ABBButtonProps) {
  const [pressed, setPressed] = useState({ a: false, b: false });
  const combined = pressed.a && pressed.b;

  const handle = (button: FaceButton) => (isPressed: boolean) => {
    setPressed((current) => ({ ...current, [button.toLowerCase()]: isPressed }));
    onFaceChange?.(button, isPressed);
  };

  return (
    <View style={styles.cluster}>
      {combined ? (
        <View style={styles.comboBadge}>
          <Text style={styles.comboLabel}>AB</Text>
        </View>
      ) : null}
      <FaceActionButton label="B" color={PALETTE.pants} onPress={handle("B")} />
      <FaceActionButton label="A" color={PALETTE.shirt} onPress={handle("A")} />
    </View>
  );
}

export default memo(ABBButton);

const styles = StyleSheet.create({
  cluster: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  face: {
    width: 62,
    height: 62,
    marginLeft: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 31,
    borderWidth: 3,
    borderColor: "#111827",
    borderBottomWidth: 6,
  },
  facePressed: {
    borderBottomWidth: 3,
    transform: [{ translateY: 3 }],
  },
  faceLabel: {
    color: PALETTE.text,
    fontSize: 22,
    fontWeight: "bold",
    includeFontPadding: false,
  },
  comboBadge: {
    position: "absolute",
    top: -18,
    right: 10,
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
