/**
 * Fast grid-based BFS pathfinder for tap-to-walk & tap-to-interact movement
 * inside top-down escape rooms.
 */

export function findPath(cols, rows, startCol, startRow, goalCol, goalRow, isWalkable) {
  if (startCol === goalCol && startRow === goalRow) return [];
  if (goalCol < 0 || goalCol >= cols || goalRow < 0 || goalRow >= rows) return [];

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  // If the clicked target tile itself is solid (e.g., an NPC, chest, or switch),
  // find the closest adjacent walkable tile to walk up to.
  let targetKeySet = new Set();
  if (isWalkable(goalCol, goalRow)) {
    targetKeySet.add(`${goalCol},${goalRow}`);
  } else {
    for (const [dc, dr] of dirs) {
      const nc = goalCol + dc;
      const nr = goalRow + dr;
      if (nc >= 0 && nc < cols && nr >= 0 && nr < rows && isWalkable(nc, nr)) {
        targetKeySet.add(`${nc},${nr}`);
      }
    }
  }
  if (targetKeySet.size === 0) return [];
  if (targetKeySet.has(`${startCol},${startRow}`)) return [];

  const queue = [[startCol, startRow]];
  const cameFrom = new Map();
  const startKey = `${startCol},${startRow}`;
  cameFrom.set(startKey, null);

  let foundKey = null;
  while (queue.length > 0) {
    const [c, r] = queue.shift();
    const key = `${c},${r}`;
    if (targetKeySet.has(key)) {
      foundKey = key;
      break;
    }

    for (const [dc, dr] of dirs) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nKey = `${nc},${nr}`;
      if (cameFrom.has(nKey)) continue;
      if (!isWalkable(nc, nr)) continue;
      cameFrom.set(nKey, key);
      queue.push([nc, nr]);
    }
  }

  if (!foundKey) return [];

  const path = [];
  let curr = foundKey;
  while (curr && curr !== startKey) {
    const [c, r] = curr.split(',').map(Number);
    path.push({ col: c, row: r });
    curr = cameFrom.get(curr);
  }
  path.reverse();
  return path;
}
