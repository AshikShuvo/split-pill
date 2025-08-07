import { useState, useCallback } from 'react';
import { type Position, type Pill, type Size } from '../types';
import { getRandomColor, generateId, constrainPillSize, BORDER_RADIUS, createUniformBorderRadius } from '../utils/pillUtils';

interface DrawState {
  isDrawing: boolean;
  startPosition: Position | null;
}

export const useDrawPill = (onPillCreated: (pill: Pill) => void) => {
  const [drawState, setDrawState] = useState<DrawState>({
    isDrawing: false,
    startPosition: null,
  });

  const startDrawing = useCallback((position: Position) => {
    setDrawState({
      isDrawing: true,
      startPosition: position,
    });
  }, []);

  const updateDrawing = useCallback(
    (currentPosition: Position): Pill | null => {
      if (!drawState.isDrawing || !drawState.startPosition) return null;

      const width = Math.abs(currentPosition.x - drawState.startPosition.x);
      const height = Math.abs(currentPosition.y - drawState.startPosition.y);

      // Don't show preview if size is too small
      if (width < 5 && height < 5) return null;

      const size: Size = constrainPillSize({ width, height });

      const position: Position = {
        x: Math.min(currentPosition.x, drawState.startPosition.x),
        y: Math.min(currentPosition.y, drawState.startPosition.y),
      };

      return {
        id: generateId(),
        position,
        size,
        color: getRandomColor(),
        borderRadius: createUniformBorderRadius(),
      };
    },
    [drawState]
  );

  const finishDrawing = useCallback(
    (currentPosition: Position) => {
      if (!drawState.isDrawing || !drawState.startPosition) return;

      const width = Math.abs(currentPosition.x - drawState.startPosition.x);
      const height = Math.abs(currentPosition.y - drawState.startPosition.y);

      // Only create pill if there was an actual drag operation
      if (width >= 5 || height >= 5) {
        const newPill = updateDrawing(currentPosition);
        if (newPill) {
          onPillCreated(newPill);
        }
      }

      setDrawState({
        isDrawing: false,
        startPosition: null,
      });
    },
    [drawState, updateDrawing, onPillCreated]
  );

  return {
    isDrawing: drawState.isDrawing,
    startDrawing,
    updateDrawing,
    finishDrawing,
  };
}; 