import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import GameScreen from "@/components/GameScreen";
import { PALETTE } from "@/theme";

export default function Index() {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <GameScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: PALETTE.panel,
  },
});
