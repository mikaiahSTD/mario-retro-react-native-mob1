import { StyleSheet, View } from "react-native";
import { WORLD } from "@/game/constants";
import { PALETTE } from "@/theme";
import { BLOCKS, GOAL_X, GROUND_SEGMENTS, HAZARDS } from "@/game/level";

interface LevelProps {
  cameraX: number;
  viewWidth: number;
  groundY: number;
}

const isVisible = (left: number, width: number, viewWidth: number) =>
  left < viewWidth + 48 && left + width > -48;

/** Floor, blocks, pipes, spikes and the goal flag. */
export default function Level({ cameraX, viewWidth, groundY }: LevelProps) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {GROUND_SEGMENTS.map((segment) => {
        const left = segment.x - cameraX;
        if (!isVisible(left, segment.width, viewWidth)) return null;
        return (
          <View
            key={`ground-${segment.x}`}
            style={[
              styles.ground,
              {
                left,
                top: groundY,
                width: segment.width,
                height: WORLD.groundThickness,
              },
            ]}
          >
            <View style={styles.grass} />
            <View style={styles.grassEdge} />
            <View style={styles.soilLine} />
          </View>
        );
      })}

      {BLOCKS.map((block) => {
        const left = block.x - cameraX;
        if (!isVisible(left, block.width, viewWidth)) return null;
        const top = groundY - block.top;

        if (block.kind === "pipe") {
          return (
            <View
              key={`block-${block.x}`}
              style={{ position: "absolute", left, top, width: block.width }}
            >
              <View style={styles.pipeRim} />
              <View style={[styles.pipeBody, { height: block.height }]}>
                <View style={styles.pipeShine} />
              </View>
            </View>
          );
        }

        const brick = block.kind === "brick";
        return (
          <View
            key={`block-${block.x}`}
            style={[
              brick ? styles.brick : styles.plank,
              { left, top, width: block.width, height: block.height },
            ]}
          >
            <View style={brick ? styles.brickTop : styles.plankTop} />
            <View style={brick ? styles.brickSeam : styles.plankSeam} />
          </View>
        );
      })}

      {HAZARDS.map((hazard) => {
        const left = hazard.x - cameraX;
        if (!isVisible(left, hazard.width, viewWidth)) return null;
        const spikes = Math.round(hazard.width / 10);
        return (
          <View
            key={`hazard-${hazard.x}`}
            style={{
              position: "absolute",
              left,
              top: groundY - hazard.height,
              width: hazard.width,
              height: hazard.height,
            }}
          >
            {Array.from({ length: spikes }).map((_, index) => (
              <View
                key={index}
                style={{
                  position: "absolute",
                  left: index * 10,
                  bottom: 0,
                  width: 0,
                  height: 0,
                  borderLeftWidth: 5,
                  borderRightWidth: 5,
                  borderBottomWidth: hazard.height,
                  borderLeftColor: "transparent",
                  borderRightColor: "transparent",
                  borderBottomColor: PALETTE.spike,
                }}
              />
            ))}
          </View>
        );
      })}

      <View
        style={{
          position: "absolute",
          left: GOAL_X - cameraX,
          top: groundY - 64,
          width: 26,
          height: 64,
        }}
      >
        <View style={styles.flagPole} />
        <View style={styles.flagCloth} />
        <View style={styles.flagBase} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ground: {
    position: "absolute",
    backgroundColor: PALETTE.dirt,
  },
  grass: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 7,
    backgroundColor: PALETTE.grass,
  },
  grassEdge: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 7,
    height: 2,
    backgroundColor: PALETTE.grassDark,
  },
  soilLine: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 5,
    backgroundColor: PALETTE.dirtDark,
  },
  brick: {
    position: "absolute",
    backgroundColor: PALETTE.brick,
    borderWidth: 2,
    borderColor: PALETTE.brickDark,
  },
  brickTop: {
    position: "absolute",
    left: 2,
    right: 2,
    top: 1,
    height: 2,
    backgroundColor: PALETTE.brickLight,
  },
  brickSeam: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    height: 2,
    backgroundColor: PALETTE.brickDark,
  },
  plank: {
    position: "absolute",
    backgroundColor: PALETTE.plank,
    borderWidth: 2,
    borderColor: PALETTE.plankDark,
  },
  plankTop: {
    position: "absolute",
    left: 2,
    right: 2,
    top: 1,
    height: 2,
    backgroundColor: "#e0aa6d",
  },
  plankSeam: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    backgroundColor: PALETTE.plankDark,
  },
  pipeBody: {
    width: "100%",
    backgroundColor: PALETTE.pipe,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: PALETTE.pipeDark,
  },
  pipeRim: {
    position: "absolute",
    top: -4,
    left: -5,
    right: -5,
    height: 12,
    backgroundColor: PALETTE.pipe,
    borderWidth: 3,
    borderColor: PALETTE.pipeDark,
    borderRadius: 3,
  },
  pipeShine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 7,
    width: 4,
    backgroundColor: PALETTE.pipeLight,
  },
  flagPole: {
    position: "absolute",
    left: 0,
    bottom: 0,
    width: 3,
    height: 64,
    backgroundColor: "#e5e7eb",
  },
  flagCloth: {
    position: "absolute",
    left: 3,
    top: 2,
    width: 0,
    height: 0,
    borderTopWidth: 9,
    borderBottomWidth: 9,
    borderLeftWidth: 18,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: PALETTE.gold,
  },
  flagBase: {
    position: "absolute",
    left: -4,
    bottom: 0,
    width: 14,
    height: 5,
    backgroundColor: PALETTE.gold,
  },
});
