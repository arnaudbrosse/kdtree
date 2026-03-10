import { describe, expect, it } from 'vitest';

import { KDTree } from '../src/kd-tree';

describe('KDTree', () => {
  it('should initialize with default indices', () => {
    const points = new Float32Array([0, 0, 0, 1, 1, 1, 2, 2, 2]);
    const tree = new KDTree(points);
    expect(tree).toBeDefined();
  });

  it('should initialize with custom indices', () => {
    const points = new Float32Array([0, 0, 0, 1, 1, 1, 2, 2, 2]);
    const indices = new Uint32Array([2, 1, 0]);
    const tree = new KDTree(points, indices);
    expect(tree).toBeDefined();
  });

  it('should find the nearest neighbor', () => {
    const points = new Float32Array([0, 0, 0, 1, 1, 1, 2, 2, 2]);
    const tree = new KDTree(points);
    const target = new Float32Array([0.1, 0.1, 0.1]);
    const nearest = tree.nearest(target, 1);
    expect(nearest).toEqual([0]);
  });

  it('should find multiple nearest neighbors', () => {
    const points = new Float32Array([0, 0, 0, 1, 1, 1, 2, 2, 2]);
    const tree = new KDTree(points);
    const target = new Float32Array([0.9, 0.9, 0.9]);
    const nearest = tree.nearest(target, 2);
    expect(nearest).toEqual([1, 0]);
  });

  it('should find points within a radius', () => {
    const points = new Float32Array([0, 0, 0, 1, 1, 1, 2, 2, 2]);
    const tree = new KDTree(points);
    const target = new Float32Array([0.1, 0.1, 0.1]);
    const within = tree.within(target, 1);
    expect(within).toContain(0);
    expect(within).not.toContain(1);
    expect(within).not.toContain(2);
  });

  it('should work with 2D points', () => {
    const points = new Float32Array([0, 0, 1, 1, 2, 2]);
    const tree = new KDTree(points, undefined, 2);
    const target = new Float32Array([0.1, 0.1]);
    const nearest = tree.nearest(target, 1);
    expect(nearest).toEqual([0]);
  });

  it('should handle empty or single point datasets', () => {
    const singlePoint = new Float32Array([1, 2, 3]);
    const tree = new KDTree(singlePoint);
    const target = new Float32Array([1.1, 2.1, 3.1]);
    expect(tree.nearest(target, 1)).toEqual([0]);
    expect(tree.within(target, 0.5)).toEqual([0]);
    expect(tree.within(target, 0.1)).toEqual([]);
  });

  it('should handle larger datasets', () => {
    const size = 100;
    const points = new Float32Array(size * 3);
    for (let i = 0; i < size; i++) {
      points[i * 3] = i;
      points[i * 3 + 1] = i;
      points[i * 3 + 2] = i;
    }
    const tree = new KDTree(points);
    const target = new Float32Array([50.1, 50.1, 50.1]);
    const nearest = tree.nearest(target, 3);
    expect(nearest).toEqual([50, 51, 49]);
  });

  it('should respect maxDistance in nearest search', () => {
    const points = new Float32Array([0, 0, 0, 10, 10, 10]);
    const tree = new KDTree(points);
    const target = new Float32Array([1, 1, 1]);
    const nearest = tree.nearest(target, 2, 5);
    expect(nearest).toEqual([0]);
    expect(nearest).not.toContain(1);
  });
});
