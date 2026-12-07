import { StyleSheet, Text, View } from "react-native";
import { PALETTE, RETRO_FONT } from "@/theme";

interface GameHudProps {
  distance: number;
  best: number;
  elapsed: number;
}

/** Arcade style score readouts drawn on top of the play field. */
export default function GameHud({ distance, best, elapsed }: GameHudProps) {
  return (
    <View style={styles.hud} pointerEvents="none">
      <Text style={styles.label}>DIST {String(distance).padStart(3, "0")}m</Text>
      <Text style={styles.label}>TIME {elapsed.toFixed(1)}s</Text>
      <Text style={styles.muted}>BEST {String(best).padStart(3, "0")}m</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hud: {
    position: "absolute",
    top: 8,
    left: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    color: PALETTE.text,
    fontFamily: RETRO_FONT,
    fontSize: 12,
    fontWeight: "bold",
    textShadowColor: "rgba(0,0,0,0.65)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  muted: {
    color: PALETTE.textMuted,
    fontFamily: RETRO_FONT,
    fontSize: 10,
    textShadowColor: "rgba(0,0,0,0.65)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
