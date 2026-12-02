"use client"
// folder gallery: made with Swishy (https://swishy.ai/templates/folder-gallery-1)
// Canvas 1080x1920, 30fps, 180 frames (loops). Runtime: @/lib/swishy-motion
// Swishy Template Licence v1: free for commercial use in your own products; do not resell or redistribute as a template pack.
import * as React from "react"
import { FolderGallery1Impl } from "./folder-gallery-1.scene"

export interface FolderGallery1Props {
  /** Font. Default: "Open Sans" */
  fontFamily?: string
  /** Folder Name. Default: "untitled" */
  folderName?: string
  /** Image 1. Default: "" */
  image1?: string
  /** Image 2. Default: "" */
  image2?: string
  /** Image 3. Default: "" */
  image3?: string
  /** Image 4. Default: "" */
  image4?: string
  /** Background. Default: "#ffe5e5" */
  backgroundColor?: string
  /** Folder Color. Default: "#99c0ff" */
  folderColor?: string
  /** Folder Dark. Default: "#86b4fd" */
  folderDarkColor?: string
  /** Window Color. Default: "#1e293b" */
  windowColor?: string
  /** Text Color. Default: "#1a1a1a" */
  textColor?: string
  /** Cursor Fill. Default: "#ffffff" */
  cursorFill?: string
  /** Cursor Outline. Default: "#000000" */
  cursorOutline?: string
  /** Accent. Default: "#3b82f6" */
  accentColor?: string
  /** Placeholder Color. Default: "#e2e8f0" */
  placeholderColor?: string
  /** Scale. Default: 1 */
  scale?: number
  /** Animation Speed. Default: 1 */
  animationSpeed?: number
  /** Hover Start (frames). Default: 30 */
  hoverDelay?: number
  /** Click Start (frames). Default: 75 */
  clickDelay?: number
  /** Cursor Pixel Size. Default: 4 */
  pixelSize?: number
  /** Initial Peek Amount. Default: 55 */
  initialPeekAmount?: number
  /** Image Spacing. Default: 25 */
  imageSpacing?: number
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

export function FolderGallery1(props: FolderGallery1Props) {
  return <FolderGallery1Impl {...props} />
}

export default FolderGallery1
