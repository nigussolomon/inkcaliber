import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDiffEntries, mergeElements } from './merge-utils.js';

const mk = (id, version, patch = {}) => ({
  id,
  type: patch.type || 'rectangle',
  version,
  versionNonce: version * 7,
  isDeleted: false,
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  points: null,
  text: '',
  boundElements: [],
  ...patch
});

test('diagram workflow: create -> branch changes -> diff -> merge', () => {
  // start with a created diagram (main branch)
  const mainBranch = [mk('A', 1), mk('B', 1, { type: 'ellipse' })];

  // create a feature branch and make edits
  const featureBranch = [
    mk('A', 2, { x: 20 }), // modified
    mk('C', 1, { type: 'text', text: 'new node' }) // added
  ];

  const diffEntries = buildDiffEntries(mainBranch, featureBranch);
  assert.equal(diffEntries.length, 3);

  const summary = diffEntries.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + 1;
    return acc;
  }, {});

  assert.deepEqual(summary, { modified: 1, removed: 1, added: 1 });

  // merge feature into main: newest versions win, plus new nodes appear
  const merged = mergeElements(mainBranch, featureBranch);
  assert.equal(merged.length, 3);

  const mergedA = merged.find((el) => el.id === 'A');
  assert.equal(mergedA.version, 2);
  assert.equal(mergedA.x, 20);

  assert.ok(merged.some((el) => el.id === 'B'));
  assert.ok(merged.some((el) => el.id === 'C'));
});
