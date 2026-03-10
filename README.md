# kdtree

A fast, lightweight, and memory-efficient KD-tree implementation in TypeScript for k-nearest neighbor (k-NN) and radius search. Optimized for performance using `TypedArray`.

---

## Features

- **Fast**: Optimized for low-latency searches.
- **Memory Efficient**: Uses `Float32Array` for points and `Uint32Array` for indices.
- **Multi-dimensional**: Supports arbitrary dimensions (default is 3D).
- **Zero Dependencies**: Lightweight and easy to integrate.
- **Type Safe**: Written in TypeScript.

---

## Installation

```bash
npm install kdtree
# or
pnpm add kdtree
# or
yarn add kdtree
```

---

## Usage

### 3D

```typescript
import { KDTree } from 'kdtree';

const points = new Float32Array([
  0, 0, 0,
  1, 1, 1,
  2, 2, 2,
  10, 10, 10
]);

const tree = new KDTree(points);

// Find the 2 nearest neighbors to [0.9, 0.9, 0.9]
const nearest = tree.nearest(new Float32Array([0.9, 0.9, 0.9]), 2);
console.log(nearest); // [1, 0] (Indices of the points)

// Find all points within a radius of 2 from [0.1, 0.1, 0.1]
const within = tree.within(new Float32Array([0.1, 0.1, 0.1]), 2);
console.log(within); // [0, 1]
```

### 2D Points

```typescript
const points2D = new Float32Array([0, 0, 1, 1, 5, 5]);
const tree = new KDTree(points2D, undefined, 2);

const nearest = tree.nearest(new Float32Array([0.5, 0.5]), 1);
console.log(nearest); // [0]
```

## API Reference

### `new KDTree(points, indices?, dimensions?)`

Creates a new KD-tree.

- `points`: `Float32Array` - A flat array of coordinates.
- `indices`: `Uint32Array | Uint16Array` (optional) - Custom indices for the points. If not provided, it defaults to `0, 1, 2, ...`.
- `dimensions`: `number` (optional) - Number of dimensions per point. Defaults to `3`.

### `nearest(target, k, maxDistance?)`

Finds the `k` nearest neighbors to the `target` point.

- `target`: `Float32Array` - The point to search around.
- `k`: `number` - Number of neighbors to find.
- `maxDistance`: `number` (optional) - Maximum distance to search. Defaults to `Infinity`.
- **Returns**: `number[]` - An array of indices of the nearest points, sorted by distance.

### `within(target, maxDistance)`

Finds all points within a certain radius from the `target` point.

- `target`: `Float32Array` - The point to search around.
- `maxDistance`: `number` - The search radius.
- **Returns**: `number[]` - An array of indices of points within the radius.
