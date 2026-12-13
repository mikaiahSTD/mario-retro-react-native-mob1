import { useCallback, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native";
import ABBButton from "./ABBButton";
import DirectionButton from "./DirectionButton";
import GameHud from "./GameHud";
import GameOverlay from "./GameOverlay";
import Level from "./Level";
import ParallaxBackground from "./ParallaxBackground";
import Player from "./Player";
import { WORLD } from "@/game/constants";
import { PALETTE, RETRO_FONT, SHELL } from "@/theme";
import { useGameEngine } from "@/game/useGameEngine";

/** The play field keeps the 4:3 shape of a handheld LCD. */
const VIEW_ASPECT = 4 / 3;

/**
 * Control size before the device has been measured. The same value is used on
 * the server and on the first client render, which keeps hydration identical.
 */
const DEFAULT_PAD_SIZE = 148;

/** Space reserved under the LCD for the hardware caption. */
const CAPTION_HEIGHT = 18;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** Largest 4:3 rectangle that fits inside the measured screen area. */
function fitViewport(areaWidth: number, areaHeight: number) {
  const width = Math.max(
    0,
    Math.floor(
      Math.min(areaWidth, Math.max(0, areaHeight - CAPTION_HEIGHT) * VIEW_ASPECT),
    ),
  );
  return { width, height: Math.round(width / VIEW_ASPECT) };
}

/** Handheld shell: status bar, LCD screen and the thumb controls below it. */
export default function GameScreen() {
  const { snapshot, setViewport, pressDirection, pressFaceButton, restart } =
    useGameEngine();
  const {
    player,
    cameraX,
    status,
    viewWidth,
    viewHeight,
    distance,
    best,
    elapsed,
  } = snapshot;

  const [screen, setScreen] = useState({ width: 0, height: 0 });
  const [device, setDevice] = useState({ width: 0, height: 0 });

  const groundY = viewHeight - WORLD.groundThickness;

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      const fitted = fitViewport(width, height);
      setScreen((current) =>
        current.width === fitted.width && current.height === fitted.height
          ? current
          : fitted,
      );
      setViewport(fitted.width, fitted.height);
    },
    [setViewport],
  );

  // The shell is measured instead of reading the window: onLayout only runs on
  // the client, so the server and the hydrating render stay identical.
  const handleDeviceLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setDevice((current) =>
      current.width === width && current.height === height
        ? current
        : { width, height },
    );
  }, []);

  // Keep the pad thumb sized while never claiming more than a quarter of the
  // height, so the screen (and the buttons themselves) always stay on screen.
  const padSize =
    device.width > 0
      ? Math.round(
          clamp(Math.min(device.width * 0.4, device.height * 0.27), 116, 176),
        )
      : DEFAULT_PAD_SIZE;
  const faceSize = Math.round(padSize * 0.42);
  const showSpeaker = device.width >= 330;

  const ledColor =
    status === "playing"
      ? SHELL.ledOn
      : status === "clear"
        ? SHELL.ledClear
        : SHELL.ledError;

  return (
    <View style={styles.root}>
      <View
        style={styles.device}
        onLayout={handleDeviceLayout}
        testID="device-shell"
      >
        <View style={styles.topBar}>
          <View style={styles.statusGroup}>
            <View style={[styles.led, { backgroundColor: ledColor }]} />
            <Text style={styles.statusLabel} allowFontScaling={false}>
              POWER
            </Text>
          </View>

          <Text style={styles.brand} allowFontScaling={false}>
            PIXEL BOY
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset run"
            onPress={restart}
            style={({ pressed }) => [
              styles.resetChip,
              pressed && styles.resetChipPressed,
            ]}
          >
            <Text style={styles.resetLabel} allowFontScaling={false}>
              RESET
            </Text>
          </Pressable>
        </View>

        <View style={styles.bezel}>
          <View
            style={styles.screenArea}
            onLayout={handleLayout}
            testID="game-viewport"
          >
            <View style={styles.display}>
              <View
                style={[
                  styles.viewport,
                  { width: screen.width, height: screen.height },
                ]}
                testID="game-screen"
              >
                <ParallaxBackground
                  cameraX={cameraX}
                  viewWidth={viewWidth}
                  viewHeight={viewHeight}
                  groundY={groundY}
                />
                <Level
                  cameraX={cameraX}
                  viewWidth={viewWidth}
                  groundY={groundY}
                />
                <Player
                  x={player.x - cameraX}
                  y={player.y}
                  facing={player.facing}
                  pose={player.pose}
                  walkPhase={player.walkPhase}
                />
                <View pointerEvents="none" style={styles.glare} />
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

              {screen.width > 0 ? (
                <View style={[styles.captionRow, { width: screen.width }]}>
                  <Text
                    style={[styles.caption, styles.captionLong]}
                    numberOfLines={1}
                    allowFontScaling={false}
                  >
                    DOT MATRIX WITH STEREO SOUND
                  </Text>
                  <Text style={styles.caption} allowFontScaling={false}>
                    LCD 4:3
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.deck}>
          <DirectionButton size={padSize} onDirectionChange={pressDirection} />

          {showSpeaker ? (
            <View style={styles.speaker} pointerEvents="none" testID="speaker">
              <View style={styles.speakerLine} />
              <View style={styles.speakerLine} />
              <View style={styles.speakerLine} />
            </View>
          ) : null}

          <ABBButton size={faceSize} onFaceChange={pressFaceButton} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    padding: 10,
    paddingTop: 6,
    backgroundColor: SHELL.backdrop,
  },
  device: {
    flex: 1,
    minHeight: 0,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    padding: 10,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: SHELL.bodyEdge,
    backgroundColor: SHELL.body,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingBottom: 8,
  },
  statusGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minWidth: 62,
  },
  led: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusLabel: {
    color: SHELL.brandMuted,
    fontFamily: RETRO_FONT,
    fontSize: 9,
    letterSpacing: 1,
  },
  brand: {
    color: SHELL.brand,
    fontFamily: RETRO_FONT,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 3,
  },
  resetChip: {
    minWidth: 62,
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: SHELL.bodyEdge,
    backgroundColor: SHELL.screenFrame,
  },
  resetChipPressed: {
    backgroundColor: SHELL.screenEdge,
  },
  resetLabel: {
    color: SHELL.brandMuted,
    fontFamily: RETRO_FONT,
    fontSize: 9,
    letterSpacing: 1,
  },
  bezel: {
    flex: 1,
    minHeight: 0,
    padding: 8,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: SHELL.screenEdge,
    backgroundColor: SHELL.screenFrame,
  },
  screenArea: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  display: {
    alignItems: "center",
  },
  viewport: {
    overflow: "hidden",
    borderRadius: 5,
    backgroundColor: PALETTE.sky,
  },
  glare: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: "16%",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  captionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 5,
    paddingHorizontal: 2,
  },
  caption: {
    color: SHELL.caption,
    fontFamily: RETRO_FONT,
    fontSize: 8,
    letterSpacing: 1,
  },
  captionLong: {
    flexShrink: 1,
    marginRight: 6,
  },
  deck: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingTop: 14,
  },
  speaker: {
    alignItems: "center",
    gap: 5,
    transform: [{ rotate: "-18deg" }],
  },
  speakerLine: {
    width: 34,
    height: 3,
    borderRadius: 2,
    backgroundColor: SHELL.bodyEdge,
  },
});
