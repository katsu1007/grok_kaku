import assert from 'node:assert/strict';
import { clipAddedFloor, floorShapeOf, addedInOutZones } from '../js/floor-shape.js';
import { pip } from '../js/lighting.js';

const rect = (left, bottom, right, top) => [[left, bottom], [right, bottom], [right, top], [left, top]];
const contains = (shape, point) => shape.rings.reduce((inside, ring) => inside !== pip(...point, ring), false);

const base = rect(0, 0, 2, 2);
const traced = [rect(.25, 0, 4, 2), rect(2.25, .5, 2.75, 1.5)];
const neighbors = [rect(3, 0, 3.5, 2), rect(1, 0, 2.125, .25)];
const shape = clipAddedFloor(base, traced, neighbors);
assert.ok(shape);
assert.equal(shape.area, 6.46875);
assert.equal(shape.added, 2.46875);
assert.equal(contains(shape, [.125, 1]), true, 'preserves the exact original floor');
assert.equal(contains(shape, [1.5, .125]), true, 'keeps legacy overlap unchanged');
assert.equal(contains(shape, [2.0625, .125]), false, 'clips increments at a neighbor boundary');
assert.equal(contains(shape, [2.5, 1]), false, 'keeps holes');
assert.equal(contains(shape, [3.75, 1]), true, 'retains separately supported components');
assert.equal(contains(shape, [3.25, 1]), false, 'does not include neighboring floor');
assert.equal(clipAddedFloor(base, traced, [rect(2, 0, 4, 2)]), null);
assert.equal(clipAddedFloor(base, traced, [rect(4, 0, 5, 2)]), undefined);

const poly = [[0, 0], [2, 0], [2, 2], [0, 2]];
const kept = { basis: JSON.stringify(poly), rings: [poly], area: 4.4 };
assert.equal(floorShapeOf({ floorShapes: { 1: kept }, outZones: [{ id: 'z', poly: [[10, 10], [11, 10], [11, 11]] }] }, { i: 1, poly }), kept);
assert.equal(floorShapeOf({ floorShapes: { 1: kept } }, { i: 1, poly: [[0, 0], [3, 0], [3, 2]] }), null);

const room = [[0, 0], [2, 0], [2, 2], [0, 2]];
const grown = { rings: [[[0, 0], [3, 0], [3, 1], [2, 1], [2, 2], [0, 2], [0, 0]]], area: 5, added: 1 };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} !== ${b}`);
near(addedInOutZones(grown, room, [[[2.5, -1], [4, -1], [4, 2], [2.5, 2]]]), 0.5);
near(addedInOutZones(grown, room, [[[1.5, -1], [2.5, -1], [2.5, 3], [1.5, 3]]]), 0.5);
near(addedInOutZones(grown, room, [[[10, 10], [11, 10], [11, 11], [10, 11]]]), 0);
