"use client"
// Newspaper Keyword Match Cut: made with Swishy (https://swishy.ai/templates/ml-dynamic-newspaper-keyword-highlight)
// A macro shot of a newspaper page in a classic serif: every few frames the whole page of justified columns cuts to a new one, but one yellow-highlighted keyword stays locked in the exact centre while the text around it shifts and the edges of the page fall softly out of focus. Keyword, cut speed, size and colours are editable. News hooks, explainer intros and topic reveals.
// Canvas 1920x1080, 30fps, 300 frames (loops). Runtime: @/lib/swishy-motion
// Swishy Template Licence v1: free for commercial use in your own products; do not resell or redistribute as a template pack.
import * as React from "react"
import { MlDynamicNewspaperKeywordHighlightImpl } from "./ml-dynamic-newspaper-keyword-highlight.scene"

export interface MlDynamicNewspaperKeywordHighlightProps {
  /** Background. Default: "#f4f1ea" */
  backgroundColor?: string
  /** Keyword. Default: "ECONOMY" */
  keyword?: string
  /** Text size. Default: 58 */
  fontSize?: number
  /** Frames per cut. Default: 5 */
  framesPerCut?: number
  /** Edge blur. Default: 14 */
  blur?: number
  /** Text. Default: "#1d1c1a" */
  textColor?: string
  /** Highlight. Default: "#ffe135" */
  highlightColor?: string
  /** Size. Default: 1 */
  size?: number
  /** Demo loops per clip. Default: 1 */
  cycles?: number
  /** Font. Default: "Playfair Display" */
  fontFamily?: string
  /** "contain" keeps the 1920x1080 canvas and scales it; "fill" lays the scene out at the container size */
  fit?: "contain" | "fill"
  loop?: boolean
  autoplay?: boolean
  /** Drive the frame yourself (e.g. from scroll); disables the clock */
  frame?: number
  /** Load the scene's Google Fonts automatically (default true) */
  loadFonts?: boolean
  className?: string
  style?: React.CSSProperties
}

export function MlDynamicNewspaperKeywordHighlight(props: MlDynamicNewspaperKeywordHighlightProps) {
  return <MlDynamicNewspaperKeywordHighlightImpl {...props} />
}

export default MlDynamicNewspaperKeywordHighlight
