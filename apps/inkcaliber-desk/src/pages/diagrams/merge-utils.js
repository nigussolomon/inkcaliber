export const getElementFingerprint = (element) => JSON.stringify({
  version: element.version,
  versionNonce: element.versionNonce,
  isDeleted: element.isDeleted,
  x: element.x,
  y: element.y,
  width: element.width,
  height: element.height,
  points: element.points,
  text: element.text,
  boundElements: element.boundElements
});

export const buildDiffEntries = (baseElements, compareElements) => {
  const baseMap = new Map(baseElements.map((element) => [element.id, element]));
  const compareMap = new Map(compareElements.map((element) => [element.id, element]));
  const ids = new Set([...baseMap.keys(), ...compareMap.keys()]);

  return Array.from(ids).map((id) => {
    const baseElement = baseMap.get(id);
    const compareElement = compareMap.get(id);

    if (!baseElement && compareElement) {
      return { id, type: "added", elementType: compareElement.type || "unknown" };
    }

    if (baseElement && !compareElement) {
      return { id, type: "removed", elementType: baseElement.type || "unknown" };
    }

    return {
      id,
      type: "modified",
      elementType: compareElement?.type || baseElement?.type || "unknown"
    };
  }).filter((entry) => {
    if (entry.type !== "modified") return true;
    const baseElement = baseMap.get(entry.id);
    const compareElement = compareMap.get(entry.id);
    return getElementFingerprint(baseElement) !== getElementFingerprint(compareElement);
  });
};

export const mergeElements = (currentElements, incomingElements) => {
  const merged = new Map();

  for (const element of currentElements) {
    merged.set(element.id, element);
  }

  for (const incoming of incomingElements) {
    const existing = merged.get(incoming.id);
    if (!existing) {
      merged.set(incoming.id, incoming);
      continue;
    }

    if ((incoming.version || 0) >= (existing.version || 0)) {
      merged.set(incoming.id, incoming);
    }
  }

  return Array.from(merged.values());
};
