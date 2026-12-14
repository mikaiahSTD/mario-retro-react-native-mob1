import type { render } from "@testing-library/react-native";
import {
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";

export type JsonTree = {
  props: Record<string, unknown>;
  children: (JsonTree | string)[] | null;
};

export type Screen = Awaited<ReturnType<typeof render>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isJsonTree(value: unknown): value is JsonTree {
  if (!isRecord(value) || !isRecord(value["props"])) return false;

  const children = value["children"];
  if (children === null || children === undefined) return true;
  if (!Array.isArray(children)) return false;

  return children.every(
    (child: unknown) => typeof child === "string" || isJsonTree(child),
  );
}

function isStyleProp(value: unknown): value is StyleProp<ViewStyle> {
  if (value === null || value === undefined) return true;
  if (typeof value === "number" || typeof value === "boolean") return true;
  if (Array.isArray(value)) {
    return value.every((entry: unknown) => isStyleProp(entry));
  }
  return typeof value === "object";
}

export const styleFromUnknown = (value: unknown): ViewStyle => {
  if (!isStyleProp(value)) return {};
  return StyleSheet.flatten(value) ?? {};
};

export const styleOf = (node: JsonTree): ViewStyle =>
  styleFromUnknown(node.props["style"]);

export function treeOf(screen: Screen): JsonTree {
  const tree = screen.toJSON();
  if (!isJsonTree(tree)) throw new Error("component rendered nothing");
  return tree;
}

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

export function countNodes(root: JsonTree): number {
  let total = 1;
  for (const child of root.children ?? []) {
    if (typeof child !== "string") total += countNodes(child);
  }
  return total;
}

export function firstStyle(styles: readonly ViewStyle[]): ViewStyle {
  const style = styles[0];
  if (!style) throw new Error("Expected at least one matching style");
  return style;
}
