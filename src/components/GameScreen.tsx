import { useCallback } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import ABBButton from "./ABBButton";
import DirectionButton from "./DirectionButton";
import GameHud from "./GameHud";
import GameOverlay from "./GameOverlay";
import Level from "./Level";
import ParallaxBackground from "./ParallaxBackground";
import Player from "./Player";
import { WORLD } from "@/game/constants";
import { PALETTE } from "@/theme";
import { useGameEngine } from "@/game/useGameEngine";

/** Play field, HUD and controls. */
export default function GameScreen() {
  const { snapshot, setViewport, pressDirection, pressFaceButton, restart } =
    useGameEngine();
  const { player, cameraX, status, viewWidth, viewHeight, distance, best, elapsed } =
    snapshot;

  const groundY = viewHeight - WORLD.groundThickness;

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      setViewport(width, height);
    },
    [setViewport],
  );

  return (
    <View style={styles.root}>
      <View style={styles.bezel}>
        <View style={styles.viewport} onLayout={handleLayout} testID="game-viewport">
          <ParallaxBackground
            cameraX={cameraX}
            viewWidth={viewWidth}
            viewHeight={viewHeight}
            groundY={groundY}
          />
          <Level cameraX={cameraX} viewWidth={viewWidth} groundY={groundY} />
          <Player
            x={player.x - cameraX}
            y={player.y}
            facing={player.facing}
            pose={player.pose}
            walkPhase={player.walkPhase}
          />
          <GameHud distance={distance} best={best} elapsed={elapsed} />
          {status !== "playing" ? (
            <GameOverlay
              status={status}
              distance={distance}
              best={best}
              elapsed={elapsed}
              onRestart={restart}
            />
          ) : null}
        </View>
      </View>

      <View style={styles.controls}>
        <DirectionButton onDirectionChange={pressDirection} />
        <ABBButton onFaceChange={pressFaceButton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: PALETTE.panel,
  },
  bezel: {
    padding: 6,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: PALETTE.panelBorder,
    backgroundColor: "#05070f",
  },
  viewport: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: PALETTE.sky,
  },
  controls: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
});
