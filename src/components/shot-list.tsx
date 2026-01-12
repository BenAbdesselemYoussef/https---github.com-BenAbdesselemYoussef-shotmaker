
"use client";

import type { Shot } from "@/types";
import { ShotCard } from "./shot-card";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';

interface ShotListProps {
  shots: Shot[];
  onUpdateShot: (updatedShot: Partial<Shot> & { id: string }) => void;
  onAddComment: (shotId: string, commentText: string) => void;
  isCommentingEnabled: boolean;
  onDragEnd: (event: DragEndEvent) => void;
  isDragDisabled: boolean;
}

export function ShotList({ shots, onUpdateShot, onAddComment, isCommentingEnabled, onDragEnd, isDragDisabled }: ShotListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={shots}
        strategy={verticalListSortingStrategy}
        disabled={isDragDisabled}
      >
        <div className="space-y-4">
          {shots.map((shot) => (
            <ShotCard 
              key={shot.id} 
              shot={shot} 
              onUpdateShot={onUpdateShot} 
              isDragDisabled={isDragDisabled}
              onAddComment={onAddComment}
              isCommentingEnabled={isCommentingEnabled}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
