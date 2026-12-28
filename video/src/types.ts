// TypeScript mirror of schemas/content-spec.schema.json (only what the video engine reads).
export type ComponentName =
  | "TitleCard"
  | "ListCard"
  | "CodePanel"
  | "DataTable"
  | "RowHighlight"
  | "JoinMatcher"
  | "WindowFrame"
  | "FlowGraph"
  | "PartitionGrid"
  | "Comparison"
  | "Timeline"
  | "Callout"
  | "EndCard"
  | "GuessTimer"
  | "StrikeSwap"
  | "GroupCollapse"
  | "TimeAxis"
  | "StorageLayout"
  | "FileLayer"
  | "TokenWindow"
  | "ChunkCutter"
  | "ScoreCards";

export type CodeLang = "sql" | "python" | "dax" | "yaml" | "bash" | "text";

export interface CodeBlock {
  lang: CodeLang;
  dialect?: string;
  setup?: string;
  code: string;
  expected_output?: string;
  verified?: boolean;
  needs_manual_check?: boolean;
}

export interface Scene {
  id: string;
  chapter?: string;
  duration_sec: number;
  beat?: string;
  on_screen_text: string[];
  narration?: string;
  component?: ComponentName;
  props?: Record<string, unknown>;
  code_block?: number;
}

export interface Spec {
  id: string;
  slug: string;
  title: string;
  /** Fixed series label shown at the top from frame 0. */
  label?: string;
  format: "reel-animated" | "reel-list" | "longform" | "short";
  pillar: string;
  status: string;
  scheduled_for: string;
  history: unknown[];
  scenes?: Scene[];
  code_blocks?: CodeBlock[];
  carousel?: {
    slides: CarouselSlide[];
    urls?: string[];
  };
  music?: { bed: string; gain_db?: number; duck_db?: number; sync?: boolean; rationale?: string; track?: string };
  [key: string]: unknown;
}

export interface CarouselSlide {
  kind: "cover" | "list" | "takeaway" | "scene";
  title: string;
  subtitle?: string;
  lines?: string[];
  start?: number;
  /** kind "scene": the component drawn as a still, with its own props. */
  component?: ComponentName;
  props?: Record<string, unknown>;
  /** kind "scene": seconds into the scene to draw, or "end" (default) for its final state. */
  at?: number | "end";
  /** kind "scene": length of the scene the component is timed against (default 6). */
  duration_sec?: number;
}
