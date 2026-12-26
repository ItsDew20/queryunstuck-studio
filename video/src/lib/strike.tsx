// One strike-through mechanism for every "wrong answer crossed out" moment: StrikeSwap,
// Callout.strike, the stamp overlay, FlowGraph node strikes and dashboard tiles.
import React from "react";
import { semantic } from "../brand";
import type { Cue } from "./sfx";

/** Frames a strike line takes to draw across. */
export const STRIKE_FRAMES = 8;

/**
 * A line drawn left to right across its (position: relative) parent.
 * `progress` 0..1 is how far it has drawn; pass `progress(frame, at, STRIKE_FRAMES)`.
 */
export const Strike: React.FC<{ progress: number; tone?: string; thickness?: number; angle?: number }> = ({
  progress,
  tone = semantic.noMatch,
  thickness = 8,
  angle = -4,
}) =>
  progress <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: "-4%",
        top: "50%",
        width: `${108 * Math.min(1, progress)}%`,
        height: thickness,
        marginTop: -thickness / 2,
        borderRadius: thickness / 2,
        background: tone,
        transform: `rotate(${angle}deg)`,
        transformOrigin: "left center",
        pointerEvents: "none",
      }}
    />
  );

/** A strike is heard as a thud when it lands. */
export const strikeCue = (frame: number): Cue => ({ frame: frame + Math.round(STRIKE_FRAMES / 2), sound: "thud" });
