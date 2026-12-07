import { Pressable, StyleSheet, Text, View } from "react-native";
import { PALETTE, RETRO_FONT } from "@/theme";
import type { GameStatus } from "@/game/types";

interface GameOverlayProps {
  status: GameStatus;
  distance: number;
  best: number;
  elapsed: number;
  onRestart: () => void;
}

/** End of run screen, also used to restart the course. */
export default function GameOverlay({
  status,
  distance,
  best,
  elapsed,
  onRestart,
}: GameOverlayProps) {
  const cleared = status === "clear";

  return (
    <Pressable style={styles.backdrop} onPress={onRestart}>
      <View style={styles.panel}>
        <Text style={[styles.title, cleared && styles.titleWin]}>
          {cleared ? "COURSE CLEAR!" : "GAME OVER"}
        </Text>
        <Text style={styles.stat}>DISTANCE {distance}m</Text>
        <Text style={styles.stat}>TIME {elapsed.toFixed(1)}s</Text>
        <Text style={styles.stat}>BEST {best}m</Text>
        <Text style={styles.hint}>PRESS A OR TAP TO RETRY</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(5,8,16,0.72)",
  },
  panel: {
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 28,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: PALETTE.panelBorder,
    backgroundColor: PALETTE.panel,
  },
  title: {
    color: PALETTE.shirt,
    fontFamily: RETRO_FONT,
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
  },
  titleWin: {
    color: PALETTE.gold,
  },
  stat: {
    color: PALETTE.text,
    fontFamily: RETRO_FONT,
    fontSize: 13,
    marginBottom: 4,
  },
  hint: {
    color: PALETTE.textMuted,
    fontFamily: RETRO_FONT,
    fontSize: 11,
    marginTop: 12,
  },
});
