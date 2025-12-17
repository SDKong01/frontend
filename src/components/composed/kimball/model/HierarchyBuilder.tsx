"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Edit2, Check, X, GripVertical, Database, Layers } from "lucide-react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface Level {
  id: string;
  name: string;
  column: string;
  level: number;
}

interface Hierarchy {
  table_name: string;
  root: string;
  leaf: string;
  levels: Level[];
}

interface HierarchyBuilderProps {
  hierarchies: Hierarchy[];
  availableColumns: { name: string; type: string }[];
  onSave: (hierarchies: Hierarchy[]) => void;
}

interface SortableLevelProps {
  level: Level;
  index: number;
  hierarchyIndex: number;
  editingLevelId: string | null;
  onEdit: (levelId: string) => void;
  onDelete: (hierarchyIdx: number, levelIdx: number) => void;
  onUpdate: (hierarchyIdx: number, levelIdx: number, field: string, value: string) => void;
  onCancelEdit: () => void;
  availableColumns: { name: string; type: string }[];
}

// Sortable Level Component
function SortableLevel({ level, index, hierarchyIndex, editingLevelId, onEdit, onDelete, onUpdate, onCancelEdit, availableColumns }: SortableLevelProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: level.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isEditing = editingLevelId === level.id;

  // Calculate indentation based on level (0px, 32px, 64px, 96px, ...)
  const indentPixels = index * 32;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-3 px-4 py-3 bg-white border-2 border-slate-200 rounded-lg hover:border-blue-400 hover:shadow-md transition-all ${
        isDragging ? "shadow-xl border-blue-500 z-50" : ""
      }`}
    >
      {/* Drag Handle - Always at left corner */}
      <div 
        {...attributes} 
        {...listeners} 
        className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md p-1 transition-all shrink-0"
        title="Drag to reorder"
      >
        <GripVertical className="w-5 h-5" />
      </div>

      {/* Indentation Spacer */}
      <div style={{ width: `${indentPixels}px` }} className="shrink-0" />

      {/* Level Number Badge */}
      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-sm shadow-sm shrink-0">{index + 1}</div>

      {/* Level Icon with Connector */}
      <div className="flex items-center gap-2">
        {index > 0 && (
          <div className="flex items-center">
            <div className="w-6 h-0.5 bg-slate-300" />
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
          </div>
        )}
        <div className="text-slate-500">
          <Layers className="w-5 h-5" />
        </div>
      </div>

      {/* Level Content */}
      <div className="flex-1 flex items-center gap-4">
        {isEditing ? (
          <>
            <Input value={level.name} onChange={e => onUpdate(hierarchyIndex, index, "name", e.target.value)} className="flex-1 border-2 focus:border-blue-500" placeholder="Level name" />
            <Select value={level.column} onValueChange={value => onUpdate(hierarchyIndex, index, "column", value)}>
              <SelectTrigger className="w-[240px] border-2">
                <SelectValue placeholder="Select column" />
              </SelectTrigger>
              <SelectContent>
                {availableColumns.map(col => (
                  <SelectItem key={col.name} value={col.name}>
                    <span className="font-mono text-sm">{col.name}</span>
                    <span className="ml-2 text-xs text-slate-500">({col.type})</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        ) : (
          <>
            <span className="font-semibold text-slate-900 text-base">{level.name}</span>
            <span className="text-slate-400 font-bold">→</span>
            <code className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-md text-sm font-mono border border-slate-200">{level.column}</code>
          </>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {isEditing ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // Save the edit by closing edit mode (value already in state)
                onCancelEdit();
              }}
              className="h-9 w-9 p-0 hover:bg-green-50"
              title="Save changes"
            >
              <Check className="w-4 h-4 text-green-600" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onCancelEdit} className="h-9 w-9 p-0 hover:bg-slate-100" title="Cancel">
              <X className="w-4 h-4 text-slate-600" />
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={() => onEdit(level.id)} className="h-9 w-9 p-0 hover:bg-blue-50">
              <Edit2 className="w-4 h-4 text-blue-600" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onDelete(hierarchyIndex, index)} className="h-9 w-9 p-0 hover:bg-red-50">
              <Trash2 className="w-4 h-4 text-red-600" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export function HierarchyBuilder({ hierarchies: initialHierarchies, availableColumns, onSave }: HierarchyBuilderProps) {
  const [hierarchies, setHierarchies] = useState<Hierarchy[]>(initialHierarchies);
  const [editingLevelId, setEditingLevelId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: any, hierarchyIndex: number) => {
    const { active, over } = event;

    // Safety check: ensure 'over' exists and is different from 'active'
    if (!over || active.id === over.id) {
      return;
    }

    setHierarchies(prevHierarchies => {
      const newHierarchies = [...prevHierarchies];
      const hierarchy = newHierarchies[hierarchyIndex];
      const oldIndex = hierarchy.levels.findIndex(level => level.id === active.id);
      const newIndex = hierarchy.levels.findIndex(level => level.id === over.id);

      // Safety check: ensure valid indices
      if (oldIndex === -1 || newIndex === -1) {
        return prevHierarchies;
      }

      const reorderedLevels = arrayMove(hierarchy.levels, oldIndex, newIndex);

      // Update level numbers
      reorderedLevels.forEach((level, idx) => {
        level.level = idx + 1;
      });

      newHierarchies[hierarchyIndex].levels = reorderedLevels;
      return newHierarchies;
    });
  };

  const addLevel = (hierarchyIndex: number) => {
    const newHierarchies = [...hierarchies];
    const newLevel: Level = {
      id: `level-${Date.now()}`,
      name: `Level ${newHierarchies[hierarchyIndex].levels.length + 1}`,
      column: "",
      level: newHierarchies[hierarchyIndex].levels.length + 1,
    };
    newHierarchies[hierarchyIndex].levels.push(newLevel);
    setHierarchies(newHierarchies);
  };

  const deleteLevel = (hierarchyIndex: number, levelIndex: number) => {
    const newHierarchies = [...hierarchies];
    newHierarchies[hierarchyIndex].levels.splice(levelIndex, 1);

    // Re-number levels
    newHierarchies[hierarchyIndex].levels.forEach((level, idx) => {
      level.level = idx + 1;
    });

    setHierarchies(newHierarchies);
  };

  const updateLevel = (hierarchyIndex: number, levelIndex: number, field: string, value: string) => {
    const newHierarchies = [...hierarchies];
    newHierarchies[hierarchyIndex].levels[levelIndex] = {
      ...newHierarchies[hierarchyIndex].levels[levelIndex],
      [field]: value,
    };
    setHierarchies(newHierarchies);
  };

  const deleteHierarchy = (hierarchyIndex: number) => {
    setHierarchies(hierarchies.filter((_, idx) => idx !== hierarchyIndex));
  };

  return (
    <div className="space-y-6">
      {hierarchies.map((hierarchy, hierarchyIdx) => (
        <Card key={`hierarchy-${hierarchyIdx}`} className="overflow-hidden border-2 shadow-lg">
          {/* Card Header - Enterprise Grade with Gradient */}
          <div className="px-6 py-5 bg-gradient-to-r from-slate-50 via-blue-50 to-indigo-100 border-b-2 border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white rounded-xl shadow-md">
                  <Database className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{hierarchy.table_name}</h3>
                  <p className="text-sm text-slate-600 mt-1 flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    <span className="font-semibold">{hierarchy.levels.length} levels</span>
                    <span className="text-slate-400">•</span>
                    <span className="font-mono text-xs">
                      {hierarchy.root} → {hierarchy.leaf}
                    </span>
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => deleteHierarchy(hierarchyIdx)} className="border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-semibold">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Hierarchy
              </Button>
            </div>
          </div>

          {/* Hierarchy Levels - Draggable */}
          <div className="p-6 bg-gradient-to-br from-slate-50/50 to-white">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={event => handleDragEnd(event, hierarchyIdx)}>
              <SortableContext items={hierarchy.levels.map(l => l.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                  {hierarchy.levels.map((level, levelIdx) => (
                    <SortableLevel
                      key={level.id}
                      level={level}
                      index={levelIdx}
                      hierarchyIndex={hierarchyIdx}
                      editingLevelId={editingLevelId}
                      onEdit={setEditingLevelId}
                      onDelete={deleteLevel}
                      onUpdate={updateLevel}
                      onCancelEdit={() => setEditingLevelId(null)}
                      availableColumns={availableColumns}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* Add Level Button */}
            <Button onClick={() => addLevel(hierarchyIdx)} variant="outline" className="w-full mt-4 border-dashed border-2 border-slate-300 hover:border-blue-400 hover:bg-blue-50 h-12 font-semibold">
              <Plus className="w-5 h-5 mr-2" />
              Add Level
            </Button>
          </div>
        </Card>
      ))}

      {/* Save All Button */}
      {hierarchies.length > 0 && (
        <div className="flex justify-end pt-4">
          <Button size="lg" onClick={() => onSave(hierarchies)} className="h-12 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg font-semibold">
            <Check className="w-5 h-5 mr-2" />
            Save All Hierarchies
          </Button>
        </div>
      )}
    </div>
  );
}
