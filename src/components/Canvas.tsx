import React, { useState, useCallback } from 'react';
import { type Pill as PillType, type Position } from '../types';
import { Pill } from './Pill';
import { useCursorPosition } from '../hooks/useCursorPosition';
import { useDrawPill } from '../hooks/useDrawPill';
import { intersectsLine, splitPill } from '../utils/pillUtils';

export const Canvas: React.FC = () => {
  const [pills, setPills] = useState<PillType[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const cursorPosition = useCursorPosition();
  
  const handlePillCreated = useCallback((newPill: PillType) => {
    setPills(prev => [...prev, newPill]);
    setActiveId(newPill.id);
  }, []);

  const { isDrawing, startDrawing, updateDrawing, finishDrawing } = useDrawPill(handlePillCreated);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Ignore if clicking on a pill (let pill handle its own mouse down)
    if ((e.target as HTMLElement).classList.contains('pill')) {
      return;
    }
    if (e.button !== 0) return; // Only handle left click
    startDrawing({ x: e.clientX, y: e.clientY });
  }, [startDrawing]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    finishDrawing({ x: e.clientX, y: e.clientY });
  }, [finishDrawing]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    // Don't split if we're drawing
    if (isDrawing) {
      e.stopPropagation();
      return;
    }

    const clickPosition: Position = { x: e.clientX, y: e.clientY };
    
    setPills(prevPills => {
      const newPills: PillType[] = [];
      let hasChanges = false;

      prevPills.forEach(pill => {
        // Check if pill intersects with either line
        if (
          intersectsLine(pill, clickPosition.x, true) || 
          intersectsLine(pill, clickPosition.y, false)
        ) {
          const result = splitPill(pill, clickPosition);
          newPills.push(...result.parts);
          hasChanges = true;
        } else {
          newPills.push(pill);
        }
      });

      return hasChanges ? newPills : prevPills;
    });
  }, [isDrawing]);

  const handlePillMove = useCallback((id: string, newPosition: Position) => {
    console.log('Moving pill:', id, newPosition); // Debug log
    setActiveId(id);
    setPills(prev => {
      // Find the pill being moved
      const pillIndex = prev.findIndex(p => p.id === id);
      if (pillIndex === -1) return prev;

      // Remove the pill from its current position
      const updatedPills = [...prev];
      const [pill] = updatedPills.splice(pillIndex, 1);

      // Add it back at the end (highest z-index)
      updatedPills.push({
        ...pill,
        position: newPosition
      });

      return updatedPills;
    });
  }, []);

  const handlePillActivate = useCallback((id: string) => {
    setActiveId(id);
    setPills(prev => {
      const pillIndex = prev.findIndex(p => p.id === id);
      if (pillIndex === -1) return prev;

      const updatedPills = [...prev];
      const [pill] = updatedPills.splice(pillIndex, 1);
      updatedPills.push(pill);

      return updatedPills;
    });
  }, []);

  const previewPill = isDrawing ? updateDrawing(cursorPosition) : null;

  return (
    <div
      className="fixed inset-0 bg-gray-100"
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onClick={handleClick}
    >
      {/* Crosshair lines */}
      <div
        className="fixed w-px h-full bg-blue-400 pointer-events-none"
        style={{ left: cursorPosition.x }}
      />
      <div
        className="fixed w-full h-px bg-blue-400 pointer-events-none"
        style={{ top: cursorPosition.y }}
      />

      {/* Pills */}
      {pills.map((pill, index) => (
        <Pill
          key={pill.id}
          pill={pill}
          onMove={handlePillMove}
          onActivate={handlePillActivate}
          isActive={pill.id === activeId}
          zIndex={index + 1}
        />
      ))}

      {/* Preview pill while drawing */}
      {previewPill && (
        <div
          className="absolute border-2 border-gray-300 opacity-50"
          style={{
            left: previewPill.position.x,
            top: previewPill.position.y,
            width: previewPill.size.width,
            height: previewPill.size.height,
            backgroundColor: previewPill.color,
            borderRadius: `${previewPill.borderRadius.topLeft}px ${previewPill.borderRadius.topRight}px ${previewPill.borderRadius.bottomRight}px ${previewPill.borderRadius.bottomLeft}px`,
          }}
        />
      )}
    </div>
  );
}; 