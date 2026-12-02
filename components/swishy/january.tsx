"use client"
// January: made with Swishy (https://swishy.ai/templates/january)
// January 21st 2026
// Canvas 1080x1920, 30fps, 200 frames (loops). Runtime: @/lib/swishy-motion
// Swishy Template Licence v1: free for commercial use in your own products; do not resell or redistribute as a template pack.
import * as React from "react"
import { JanuaryImpl } from "./january.scene"

export interface JanuaryProps {
  /** Month. Default: "January" */
  month?: string
  /** Year. Default: "2026" */
  year?: string
  /** Weekdays. Default: "Sun\nMon\nTue\nWed\nThu\nFri\nSat" */
  weekdays?: string
  /** Days in Month. Default: 31 */
  daysInMonth?: number
  /** Start Day (0=Sun). Default: 4 */
  startDayIndex?: number
  /** Highlight Day. Default: 21 */
  highlightDay?: number
  /** Highlight Scale. Default: 1.35 */
  highlightScale?: number
  /** Highlight Pop Delay (frames). Default: 8 */
  highlightDelay?: number
  /** Heading Font. Default: "Space Grotesk" */
  headingFont?: string
  /** Body Font. Default: "DM Sans" */
  bodyFont?: string
  /** Background. Default: "#ffffff" */
  backgroundColor?: string
  /** Text. Default: "#111827" */
  textColor?: string
  /** Secondary. Default: "#6b7280" */
  secondaryColor?: string
  /** Accent. Default: "#3b82f6" */
  accentColor?: string
  /** Scale. Default: 1 */
  scale?: number
  /** Animation Speed. Default: 1 */
  animationSpeed?: number
  /** Stagger Delay (frames). Default: 4 */
  staggerDelay?: number
  /** Entrance Distance. Default: 18 */
  entranceOffset?: number
  /** Blur Amount. Default: 0 */
  blur?: number
  /** Rotation. Default: 0 */
  rotation?: number
  /** Max Opacity. Default: 1 */
  opacity?: number
  /** "contain" keeps the 1080x1920 canvas and scales it; "fill" lays the scene out at the container size */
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

export function January(props: JanuaryProps) {
  return <JanuaryImpl {...props} />
}

export default January
