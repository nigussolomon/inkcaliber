export type DiffEntry = {
  id: string;
  type: "added" | "removed" | "modified";
  elementType: string;
};

export function getElementFingerprint(element: any): string;
export function buildDiffEntries(baseElements: any[], compareElements: any[]): DiffEntry[];
export function mergeElements(currentElements: any[], incomingElements: any[]): any[];
