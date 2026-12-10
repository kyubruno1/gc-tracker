import { useState } from 'react';

export function useDragReorder(setSaveData) {
  const [draggedCharId, setDraggedCharId] = useState(null);
  const [dragOverCharId, setDragOverCharId] = useState(null);

  const handleDragStart = (e, charId) => {
    setDraggedCharId(charId);
    try {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', charId);
    } catch {
      // ignora em ambientes restritos
    }
  };

  const handleDragOver = (e, targetId) => {
    e.preventDefault();
    if (dragOverCharId !== targetId) {
      setDragOverCharId(targetId);
    }
  };

  const handleDrop = (e, targetId) => {
    e.preventDefault();
    let sourceId = draggedCharId;
    if (!sourceId) {
      try {
        sourceId = e.dataTransfer.getData('text/plain');
      } catch {
        sourceId = null;
      }
    }
    setDraggedCharId(null);
    setDragOverCharId(null);

    if (!sourceId || sourceId === targetId) return;

    setSaveData((prev) => {
      const currentOrder = [...prev.characterOrder];
      const fromIdx = currentOrder.indexOf(sourceId);
      const toIdx = currentOrder.indexOf(targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      currentOrder.splice(fromIdx, 1);
      currentOrder.splice(toIdx, 0, sourceId);
      return {
        ...prev,
        characterOrder: currentOrder,
      };
    });
  };

  const handleDragEnd = () => {
    setDraggedCharId(null);
    setDragOverCharId(null);
  };

  return {
    draggedCharId,
    dragOverCharId,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  };
}
