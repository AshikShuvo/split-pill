export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface BorderRadius {
  topLeft: number;
  topRight: number;
  bottomLeft: number;
  bottomRight: number;
}

export interface Pill {
  id: string;
  position: Position;
  size: Size;
  color: string;
  borderRadius: BorderRadius;
  parentId?: string; // To track which pill this was split from
}

export interface SplitResult {
  parts: Pill[];
} 