import { StyleSheet, View } from "react-native";
import { PALETTE } from "@/theme";

interface ParallaxBackgroundProps {
  cameraX: number;
  viewWidth: number;
  viewHeight: number;
  groundY: number;
}

const CLOUD_TILE = 170;
const MOUNTAIN_TILE = 190;
const HILL_TILE = 240;

/** Repeating layer offset so a tile can be scrolled forever. */
const tileOffsets = (tileWidth: number, viewWidth: number, scroll: number) => {
  const phase = ((scroll % tileWidth) + tileWidth) % tileWidth;
  const count = Math.ceil(viewWidth / tileWidth) + 2;
  return Array.from({ length: count }, (_, index) => index * tileWidth - phase);
};

/** Sky, clouds, mountains and hills, each scrolling at its own speed. */
export default function ParallaxBackground({
  cameraX,
  viewWidth,
  viewHeight,
  groundY,
}: ParallaxBackgroundProps) {
  const cloudOffsets = tileOffsets(CLOUD_TILE, viewWidth, cameraX * 0.25);
  const mountainOffsets = tileOffsets(MOUNTAIN_TILE, viewWidth, cameraX * 0.15);
  const hillOffsets = tileOffsets(HILL_TILE, viewWidth, cameraX * 0.45);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.sky} />
      <View style={[styles.haze, { top: groundY - 70, height: 70 }]} />
      <View style={[styles.sun, { top: Math.max(12, viewHeight * 0.1) }]} />

      {cloudOffsets.map((left, index) => (
        <View
          key={`cloud-${index}`}
          style={[styles.cloud, { left: left + 24, top: 28 }]}
        >
          <View style={styles.cloudPuffSmall} />
          <View style={styles.cloudPuff} />
          <View style={styles.cloudPuffSmall} />
        </View>
      ))}

      {mountainOffsets.map((left, index) => (
        <View
          key={`mountain-${index}`}
          style={[
            styles.mountain,
            { left: left + 30, top: groundY - 78 },
          ]}
        />
      ))}

      {hillOffsets.map((left, index) => (
        <View key={`hill-${index}`} style={{ left }}>
          <View style={[styles.hill, { top: groundY - 48 }]} />
          <View style={[styles.hillSmall, { top: groundY - 30 }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sky: {
    ...StyleSheet.absoluteFill,
    backgroundColor: PALETTE.sky,
  },
  haze: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: PALETTE.skyHaze,
    opacity: 0.55,
  },
  sun: {
    position: "absolute",
    right: 28,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: PALETTE.sun,
  },
  cloud: {
    position: "absolute",
    width: 54,
    height: 16,
    flexDirection: "row",
    alignItems: "flex-end",
  },
  cloudPuff: {
    width: 24,
    height: 16,
    borderRadius: 8,
    backgroundColor: PALETTE.cloud,
  },
  cloudPuffSmall: {
    width: 16,
    height: 12,
    borderRadius: 6,
    backgroundColor: PALETTE.cloud,
  },
  mountain: {
    position: "absolute",
    width: 0,
    height: 0,
    borderLeftWidth: 56,
    borderRightWidth: 56,
    borderBottomWidth: 78,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: PALETTE.mountain,
  },
  hill: {
    position: "absolute",
    width: 150,
    height: 48,
    borderTopLeftRadius: 75,
    borderTopRightRadius: 75,
    backgroundColor: PALETTE.hill,
  },
  hillSmall: {
    position: "absolute",
    left: 110,
    width: 96,
    height: 30,
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    backgroundColor: PALETTE.hill,
  },
});
