import { type Pill, type Position, type Size, type SplitResult, type BorderRadius } from '../types';

// Constants
export const MIN_PILL_SIZE = 40;
export const MIN_PART_SIZE = 20;
export const BORDER_RADIUS = 20;

// Generate a random pastel color
export const getRandomColor = (): string => {
  const hue = Math.floor(Math.random() * 360);
  return `hsl(${hue}, 70%, 80%)`;
};

// Generate a unique ID
export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};

// Create a uniform border radius for new pills
export const createUniformBorderRadius = (): BorderRadius => ({
  topLeft: BORDER_RADIUS,
  topRight: BORDER_RADIUS,
  bottomLeft: BORDER_RADIUS,
  bottomRight: BORDER_RADIUS,
});

// Check if a point intersects with a pill
export const intersectsPill = (pill: Pill, point: Position): boolean => {
  return (
    point.x >= pill.position.x &&
    point.x <= pill.position.x + pill.size.width &&
    point.y >= pill.position.y &&
    point.y <= pill.position.y + pill.size.height
  );
};

// Check if a line intersects with a pill
export const intersectsLine = (pill: Pill, linePos: number, isVertical: boolean): boolean => {
  if (isVertical) {
    return (
      linePos >= pill.position.x &&
      linePos <= pill.position.x + pill.size.width
    );
  }
  return (
    linePos >= pill.position.y &&
    linePos <= pill.position.y + pill.size.height
  );
};

// Create a new pill part with the same properties as the parent
const createPillPart = (
  parentPill: Pill,
  position: Position,
  size: Size,
  borderRadius: BorderRadius
): Pill => ({
  id: generateId(),
  position,
  size,
  color: parentPill.color,
  borderRadius,
  parentId: parentPill.parentId || parentPill.id,
});

// Calculate border radius for split parts
const calculateBorderRadius = (
  parentPill: Pill,
  position: Position,
  size: Size,
  isLeftPart: boolean,
  isTopPart: boolean
): BorderRadius => {
  const parentPos = parentPill.position;
  const parentSize = parentPill.size;
  const parentRadius = parentPill.borderRadius;

  return {
    topLeft: (position.x === parentPos.x && position.y === parentPos.y) ? parentRadius.topLeft : 0,
    topRight: (position.x + size.width === parentPos.x + parentSize.width && position.y === parentPos.y) ? parentRadius.topRight : 0,
    bottomLeft: (position.x === parentPos.x && position.y + size.height === parentPos.y + parentSize.height) ? parentRadius.bottomLeft : 0,
    bottomRight: (position.x + size.width === parentPos.x + parentSize.width && position.y + size.height === parentPos.y + parentSize.height) ? parentRadius.bottomRight : 0,
  };
};

// Split a pill into parts
export const splitPill = (pill: Pill, splitPos: Position): SplitResult => {
  const parts: Pill[] = [];
  const verticalSplit = intersectsLine(pill, splitPos.x, true);
  const horizontalSplit = intersectsLine(pill, splitPos.y, false);

  // Handle vertical split
  if (verticalSplit) {
    const leftWidth = splitPos.x - pill.position.x;
    const rightWidth = pill.size.width - leftWidth;

    // If either part would be too small, move the entire pill to the side with more space
    if (leftWidth < MIN_PART_SIZE || rightWidth < MIN_PART_SIZE) {
      const newX = leftWidth < rightWidth ? 
        splitPos.x : // Move to right
        pill.position.x - (MIN_PART_SIZE - leftWidth); // Move to left
      parts.push(createPillPart(
        pill,
        { x: newX, y: pill.position.y },
        pill.size,
        pill.borderRadius
      ));
    } else {
      // Create left part
      const leftRadius = calculateBorderRadius(pill, pill.position, { width: leftWidth, height: pill.size.height }, true, true);
      parts.push(createPillPart(
        pill,
        { x: pill.position.x, y: pill.position.y },
        { width: leftWidth, height: pill.size.height },
        leftRadius
      ));

      // Create right part
      const rightRadius = calculateBorderRadius(pill, { x: splitPos.x, y: pill.position.y }, { width: rightWidth, height: pill.size.height }, false, true);
      parts.push(createPillPart(
        pill,
        { x: splitPos.x, y: pill.position.y },
        { width: rightWidth, height: pill.size.height },
        rightRadius
      ));
    }
  }

  // Handle horizontal split
  if (horizontalSplit) {
    // If we already split vertically, we need to split each part horizontally
    const partsToSplit = parts.length > 0 ? [...parts] : [pill];
    parts.length = 0; // Clear the array if we had vertical splits

    partsToSplit.forEach(part => {
      const topHeight = splitPos.y - part.position.y;
      const bottomHeight = part.size.height - topHeight;

      // If either part would be too small, move the entire part up or down
      if (topHeight < MIN_PART_SIZE || bottomHeight < MIN_PART_SIZE) {
        const newY = topHeight < bottomHeight ?
          splitPos.y : // Move down
          part.position.y - (MIN_PART_SIZE - topHeight); // Move up
        parts.push(createPillPart(
          part,
          { x: part.position.x, y: newY },
          part.size,
          part.borderRadius
        ));
      } else {
        // Create top part
        const topRadius = calculateBorderRadius(part, part.position, { width: part.size.width, height: topHeight }, true, true);
        parts.push(createPillPart(
          part,
          { x: part.position.x, y: part.position.y },
          { width: part.size.width, height: topHeight },
          topRadius
        ));

        // Create bottom part
        const bottomRadius = calculateBorderRadius(part, { x: part.position.x, y: splitPos.y }, { width: part.size.width, height: bottomHeight }, true, false);
        parts.push(createPillPart(
          part,
          { x: part.position.x, y: splitPos.y },
          { width: part.size.width, height: bottomHeight },
          bottomRadius
        ));
      }
    });
  }

  // If no splits were made, return the original pill
  if (parts.length === 0) {
    return { parts: [pill] };
  }

  return { parts };
};

// Ensure pill stays within minimum size constraints
export const constrainPillSize = (size: Size): Size => {
  return {
    width: Math.max(size.width, MIN_PILL_SIZE),
    height: Math.max(size.height, MIN_PILL_SIZE),
  };
}; 