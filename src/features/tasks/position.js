/**
 * Fractional rank between two neighbors for drag-and-drop reorder.
 * Dropped at start: prevPos is null → first / 2
 * Dropped at end: nextPos is null → last + 1
 * Empty collection: both null → 1
 */
export function calculateNewPosition(prevPos, nextPos) {
  if (prevPos == null && nextPos == null) return 1;
  if (prevPos == null) return nextPos / 2;
  if (nextPos == null) return prevPos + 1;
  return (prevPos + nextPos) / 2;
}

export function neighborsForInsert(sortedTasks, insertBeforeId) {
  if (!insertBeforeId) {
    const last = sortedTasks[sortedTasks.length - 1];
    return { prevPosition: last ? last.position : null, nextPosition: null };
  }
  const idx = sortedTasks.findIndex((t) => t.id === insertBeforeId);
  if (idx === -1) {
    const last = sortedTasks[sortedTasks.length - 1];
    return { prevPosition: last ? last.position : null, nextPosition: null };
  }
  if (idx === 0) {
    return { prevPosition: null, nextPosition: sortedTasks[0].position };
  }
  const prev = sortedTasks[idx - 1];
  const next = sortedTasks[idx];
  return {
    prevPosition: prev ? prev.position : null,
    nextPosition: next ? next.position : null,
  };
}
