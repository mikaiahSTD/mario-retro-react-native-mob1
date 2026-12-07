import { StyleSheet, type ViewStyle } from "react-native";
import type { render } from "@testing-library/react-native";

export type JsonTree = {
  props: Record<string, unknown>;
  children: (JsonTree | string)[] | null;
};

export type Screen = Awaited<ReturnType<typeof render>>;

export const styleOf = (node: JsonTree): ViewStyle =>
  (StyleSheet.flatten(node.props.style as ViewStyle) ?? {}) as ViewStyle;

export function treeOf(screen: Screen): JsonTree {
  const tree = screen.toJSON();
  if (!tree) throw new Error("component rendered nothing");
  return tree as unknown as JsonTree;
}

/** Every node whose flattened style matches the predicate. */
export function findStyles(
  root: JsonTree,
  predicate: (style: ViewStyle) => boolean,
): ViewStyle[] {
  const matches: ViewStyle[] = [];
  const visit = (node: JsonTree) => {
    const style = styleOf(node);
    if (predicate(style)) matches.push(style);
    for (const child of node.children ?? []) {
      if (typeof child !== "string") visit(child);
    }
  };
  visit(root);
  return matches;
}

/** Number of rendered host views, useful to check culling. */
export function countNodes(root: JsonTree): number {
  let total = 1;
  for (const child of root.children ?? []) {
    if (typeof child !== "string") total += countNodes(child);
  }
  return total;
}
