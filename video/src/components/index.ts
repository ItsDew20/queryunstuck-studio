import type React from "react";
import type { CueFn } from "../lib/sfx";
import type { ComponentName } from "../types";
import { Callout, calloutCues } from "./Callout";
import { CodePanel, codePanelCues } from "./CodePanel";
import { Comparison, comparisonCues } from "./Comparison";
import { DataTable, dataTableCues } from "./DataTable";
import { EndCard, endCardCues } from "./EndCard";
import { FlowGraph, flowGraphCues } from "./FlowGraph";
import { JoinMatcher, joinMatcherCues } from "./JoinMatcher";
import { ListCard, listCardCues } from "./ListCard";
import { PartitionGrid, partitionGridCues } from "./PartitionGrid";
import { RowHighlight, rowHighlightCues } from "./RowHighlight";
import { Timeline, timelineCues } from "./Timeline";
import { TitleCard, titleCardCues } from "./TitleCard";
import { WindowFrame, windowFrameCues } from "./WindowFrame";
import { GuessTimer, guessTimerCues } from "./GuessTimer";
import { StrikeSwap, strikeSwapCues } from "./StrikeSwap";
import { GroupCollapse, groupCollapseCues } from "./GroupCollapse";
import { TimeAxis, timeAxisCues } from "./TimeAxis";
import { StorageLayout, storageLayoutCues } from "./StorageLayout";
import { FileLayer, fileLayerCues } from "./FileLayer";
import { TokenWindow, tokenWindowCues } from "./TokenWindow";
import { ChunkCutter, chunkCutterCues } from "./ChunkCutter";
import { ScoreCards, scoreCardsCues } from "./ScoreCards";

export {
  Callout,
  CodePanel,
  Comparison,
  DataTable,
  EndCard,
  FlowGraph,
  JoinMatcher,
  ListCard,
  PartitionGrid,
  RowHighlight,
  Timeline,
  TitleCard,
  WindowFrame,
  GuessTimer,
  StrikeSwap,
  GroupCollapse,
  TimeAxis,
  StorageLayout,
  FileLayer,
  TokenWindow,
  ChunkCutter,
  ScoreCards,
};

// Keep in sync with the `component` enum in schemas/content-spec.schema.json.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const registry: Record<ComponentName, React.FC<any>> = {
  TitleCard,
  ListCard,
  CodePanel,
  DataTable,
  RowHighlight,
  JoinMatcher,
  WindowFrame,
  FlowGraph,
  PartitionGrid,
  Comparison,
  Timeline,
  Callout,
  EndCard,
  GuessTimer,
  StrikeSwap,
  GroupCollapse,
  TimeAxis,
  StorageLayout,
  FileLayer,
  TokenWindow,
  ChunkCutter,
  ScoreCards,
};

/** Sound-effect cues per component, computed from the same timing helpers as the visuals. */
export const cueRegistry: Record<ComponentName, CueFn> = {
  TitleCard: titleCardCues,
  ListCard: listCardCues,
  CodePanel: codePanelCues,
  DataTable: dataTableCues,
  RowHighlight: rowHighlightCues,
  JoinMatcher: joinMatcherCues,
  WindowFrame: windowFrameCues,
  FlowGraph: flowGraphCues,
  PartitionGrid: partitionGridCues,
  Comparison: comparisonCues,
  Timeline: timelineCues,
  Callout: calloutCues,
  EndCard: endCardCues,
  GuessTimer: guessTimerCues,
  StrikeSwap: strikeSwapCues,
  GroupCollapse: groupCollapseCues,
  TimeAxis: timeAxisCues,
  StorageLayout: storageLayoutCues,
  FileLayer: fileLayerCues,
  TokenWindow: tokenWindowCues,
  ChunkCutter: chunkCutterCues,
  ScoreCards: scoreCardsCues,
};

/** Components that own the whole frame instead of the title/animation/code zones. */
export const FULL_FRAME: ReadonlySet<ComponentName> = new Set(["TitleCard", "EndCard", "ListCard", "GuessTimer"]);

/**
 * Props that make two consecutive scenes of the same component one continuous view (no fade, no
 * whoosh) when they are equal. Components not listed use the table rule (equal `columns` + `rows`).
 */
export const CONTINUATION_KEYS: Partial<Record<ComponentName, string[]>> = {
  FileLayer: ["files", "layer"],
  TokenWindow: ["parts", "window"],
  TimeAxis: ["range", "lanes"],
  FlowGraph: ["nodes", "edges"],
  PartitionGrid: ["partitions", "items"],
};
