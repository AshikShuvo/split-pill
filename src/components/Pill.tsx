import React, { useCallback, useState } from 'react';
import { type Pill as PillType, type Position } from '../types';

interface PillProps {
  pill: PillType;
  onMove: (id: string, position: Position) => void;
  onActivate: (id: string) => void;
  isActive: boolean;
  zIndex: number;
}

export const Pill: React.FC<PillProps> = ({ pill, onMove, onActivate, isActive, zIndex }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 });
  const [mouseDownTime, setMouseDownTime] = useState<number>(0);
  const [mouseDownPosition, setMouseDownPosition] = useState<Position>({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    const now = Date.now();
    setMouseDownTime(now);
    setMouseDownPosition({ x: e.clientX, y: e.clientY });
    
    onActivate(pill.id);
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, [onActivate, pill.id]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!mouseDownTime) return;
    
    // Check if we've moved enough to consider this a drag
    const moveDistance = Math.sqrt(
      Math.pow(e.clientX - mouseDownPosition.x, 2) + 
      Math.pow(e.clientY - mouseDownPosition.y, 2)
    );
    
    if (moveDistance > 3) { // 3px threshold for drag detection
      setIsDragging(true);
    }
    
    if (!isDragging) return;
    e.preventDefault();

    const newPosition: Position = {
      x: e.clientX - dragOffset.x,
      y: e.clientY - dragOffset.y,
    };

    console.log('Dragging to:', newPosition); // Debug log
    onMove(pill.id, newPosition);
  }, [mouseDownTime, mouseDownPosition, isDragging, dragOffset, onMove, pill.id]);

  const handleMouseUp = useCallback((e: MouseEvent) => {
    if (!mouseDownTime) return;
    
    const clickDuration = Date.now() - mouseDownTime;
    const moveDistance = Math.sqrt(
      Math.pow(e.clientX - mouseDownPosition.x, 2) + 
      Math.pow(e.clientY - mouseDownPosition.y, 2)
    );
    
    // If it was a short click with minimal movement, it's a click (not a drag)
    if (clickDuration < 200 && moveDistance < 3) {
      // This was a click - let the canvas handle the split
      // We don't need to do anything here as the canvas will handle the click
    }
    
    setIsDragging(false);
    setMouseDownTime(0);
    setMouseDownPosition({ x: 0, y: 0 });
  }, [mouseDownTime, mouseDownPosition]);

  React.useEffect(() => {
    if (mouseDownTime) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [mouseDownTime, handleMouseMove, handleMouseUp]);

  // Create CSS border radius string
  const borderRadiusStyle = `${pill.borderRadius.topLeft}px ${pill.borderRadius.topRight}px ${pill.borderRadius.bottomRight}px ${pill.borderRadius.bottomLeft}px`;

  return (
    <div
      className={`absolute border-2 border-gray-300 pill ${isActive ? 'ring-2 ring-blue-500' : ''}`}
      style={{
        left: pill.position.x,
        top: pill.position.y,
        width: pill.size.width,
        height: pill.size.height,
        backgroundColor: pill.color,
        borderRadius: borderRadiusStyle,
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        touchAction: 'none',
        zIndex: isDragging ? 1000 : zIndex,
      }}
      onMouseDown={handleMouseDown}
    />
  );
}; 