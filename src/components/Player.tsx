import { StyleSheet, View, type ViewStyle } from "react-native";
import { PLAYER } from "@/game/constants";
import { PALETTE } from "@/theme";
import type { PlayerPose } from "@/game/types";

interface PlayerProps {
  x: number;
  y: number;
  facing: 1 | -1;
  pose: PlayerPose;
  walkPhase: number;
}

/** Pixel style hero drawn with plain views so it stays dependency free. */
export default function Player({
  x,
  y,
  facing,
  pose,
  walkPhase,
}: PlayerProps) {
  const swing = Math.sin(walkPhase);
  const crouching = pose === "crouch";
  const airborne = pose === "jump";
  const running = pose === "run";

  const amplitude = running ? 3 : 2;
  const legLift = airborne ? 0 : swing * amplitude;
  const armLift = airborne ? -4 : -swing * amplitude;
  const bodyBob =
    airborne || crouching ? 0 : -Math.abs(Math.sin(walkPhase * 2)) * (running ? 2 : 1);

  const transform: ViewStyle["transform"] = crouching
    ? [{ scaleX: facing }, { scaleY: 0.78 }]
    : [{ scaleX: facing }];

  return (
    <View
      pointerEvents="none"
      style={[
        styles.root,
        {
          left: x,
          top: crouching ? y + 7 : y,
          transform,
        },
      ]}
    >
      <View style={[styles.body, { transform: [{ translateY: bodyBob }] }]}>
        <View style={styles.head}>
          <View style={styles.hair} />
          <View style={styles.eyeLeft} />
          <View style={styles.eyeRight} />
        </View>

        <View style={styles.torso}>
          <View style={styles.belt} />
        </View>

        <View
          style={[
            styles.arm,
            styles.armLeft,
            { transform: [{ translateY: armLift }] },
          ]}
        >
          <View style={styles.hand} />
        </View>
        <View
          style={[
            styles.arm,
            styles.armRight,
            { transform: [{ translateY: -armLift }] },
          ]}
        >
          <View style={styles.hand} />
        </View>

        <View
          style={[
            styles.leg,
            styles.legLeft,
            { transform: [{ translateY: legLift }] },
          ]}
        >
          <View style={styles.shoe} />
        </View>
        <View
          style={[
            styles.leg,
            styles.legRight,
            { transform: [{ translateY: -legLift }] },
          ]}
        >
          <View style={styles.shoe} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    width: PLAYER.width,
    height: PLAYER.height,
  },
  body: {
    ...StyleSheet.absoluteFill,
  },
  head: {
    position: "absolute",
    left: 4,
    top: 0,
    width: 12,
    height: 11,
    backgroundColor: PALETTE.skin,
  },
  hair: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 12,
    height: 4,
    backgroundColor: PALETTE.hair,
  },
  eyeLeft: {
    position: "absolute",
    left: 2,
    top: 6,
    width: 2,
    height: 2,
    backgroundColor: "#1b1b1b",
  },
  eyeRight: {
    position: "absolute",
    left: 8,
    top: 6,
    width: 2,
    height: 2,
    backgroundColor: "#1b1b1b",
  },
  torso: {
    position: "absolute",
    left: 3,
    top: 11,
    width: 14,
    height: 11,
    backgroundColor: PALETTE.shirt,
  },
  belt: {
    position: "absolute",
    left: 0,
    top: 8,
    width: 14,
    height: 3,
    backgroundColor: PALETTE.pantsDark,
  },
  arm: {
    position: "absolute",
    top: 12,
    width: 4,
    height: 9,
    backgroundColor: PALETTE.shirtDark,
  },
  armLeft: {
    left: 0,
  },
  armRight: {
    left: 16,
  },
  hand: {
    position: "absolute",
    left: 0,
    bottom: 0,
    width: 4,
    height: 3,
    backgroundColor: PALETTE.skin,
  },
  leg: {
    position: "absolute",
    top: 22,
    width: 5,
    height: 10,
    backgroundColor: PALETTE.pants,
  },
  legLeft: {
    left: 4,
  },
  legRight: {
    left: 11,
  },
  shoe: {
    position: "absolute",
    left: -1,
    bottom: 0,
    width: 7,
    height: 3,
    backgroundColor: PALETTE.shoe,
  },
});
