export class KDTree {
  private readonly points: Float32Array;
  private readonly indices: Uint32Array;
  private readonly dimensions: number;
  private readonly size: number;

  constructor(
    points: Float32Array,
    indices?: Uint32Array | Uint16Array,
    dimensions = 3
  ) {
    this.dimensions = dimensions;
    this.points = points;
    if (indices) {
      this.size = indices.length;
      this.indices = new Uint32Array(indices);
    } else {
      this.size = points.length / dimensions;
      this.indices = new Uint32Array(this.size);
      for (let i = 0; i < this.size; i++) {
        this.indices[i] = i;
      }
    }

    this.build(0, this.size - 1, 0);
  }

  private build(left: number, right: number, depth: number): void {
    if (left >= right) return;

    const axis = depth % this.dimensions;
    const mid = (left + right) >> 1;

    this.select(left, right, mid, axis);

    this.build(left, mid - 1, depth + 1);
    this.build(mid + 1, right, depth + 1);
  }

  private select(left: number, right: number, k: number, axis: number): void {
    while (right > left) {
      if (right - left > 600) {
        const n = right - left + 1;
        const i = k - left + 1;
        const z = Math.log(n);
        const s = 0.5 * Math.exp((2 * z) / 3);
        const sd =
          0.5 * Math.sqrt((z * s * (n - s)) / n) * (i - n / 2 < 0 ? -1 : 1);
        const newLeft = Math.max(left, Math.floor(k - (i * s) / n + sd));
        const newRight = Math.min(
          right,
          Math.floor(k + ((n - i) * s) / n + sd)
        );
        this.select(newLeft, newRight, k, axis);
      }

      const pivot = this.points[this.indices[k] * this.dimensions + axis];
      let i = left;
      let j = right;

      this.swap(left, k);
      if (this.points[this.indices[right] * this.dimensions + axis] > pivot) {
        this.swap(left, right);
      }

      while (i < j) {
        this.swap(i, j);
        i++;
        j--;
        while (this.points[this.indices[i] * this.dimensions + axis] < pivot)
          i++;
        while (this.points[this.indices[j] * this.dimensions + axis] > pivot)
          j--;
      }

      if (this.points[this.indices[left] * this.dimensions + axis] === pivot) {
        this.swap(left, j);
      } else {
        j++;
        this.swap(j, right);
      }

      if (j <= k) left = j + 1;
      if (k <= j) right = j - 1;
    }
  }

  private swap(i: number, j: number): void {
    const tmp = this.indices[i];
    this.indices[i] = this.indices[j];
    this.indices[j] = tmp;
  }

  private getSquaredDistance(index: number, target: Float32Array): number {
    const pointOffset = index * this.dimensions;
    let distSq = 0;
    for (let i = 0; i < this.dimensions; i++) {
      const d = this.points[pointOffset + i] - target[i];
      distSq += d * d;
    }
    return distSq;
  }

  private search(
    left: number,
    right: number,
    depth: number,
    target: Float32Array,
    squaredMaxDist: number,
    onFound: (index: number, distSq: number) => void,
    getCurrentMaxDistSq: () => number
  ): void {
    if (left > right) return;

    const mid = (left + right) >> 1;
    const index = this.indices[mid];
    const axis = depth % this.dimensions;
    const pointOffset = index * this.dimensions;

    const distSq = this.getSquaredDistance(index, target);

    if (distSq < squaredMaxDist) {
      onFound(index, distSq);
    }

    const diff = target[axis] - this.points[pointOffset + axis];
    const nearChildFirst = diff < 0;

    if (nearChildFirst) {
      this.search(
        left,
        mid - 1,
        depth + 1,
        target,
        squaredMaxDist,
        onFound,
        getCurrentMaxDistSq
      );
      if (diff * diff < getCurrentMaxDistSq()) {
        this.search(
          mid + 1,
          right,
          depth + 1,
          target,
          squaredMaxDist,
          onFound,
          getCurrentMaxDistSq
        );
      }
    } else {
      this.search(
        mid + 1,
        right,
        depth + 1,
        target,
        squaredMaxDist,
        onFound,
        getCurrentMaxDistSq
      );
      if (diff * diff < getCurrentMaxDistSq()) {
        this.search(
          left,
          mid - 1,
          depth + 1,
          target,
          squaredMaxDist,
          onFound,
          getCurrentMaxDistSq
        );
      }
    }
  }

  nearest(target: Float32Array, k: number, maxDistance = Infinity): number[] {
    const resultIndices: number[] = [];
    const resultDistances: number[] = [];
    const squaredMaxDist = maxDistance * maxDistance;

    this.search(
      0,
      this.size - 1,
      0,
      target,
      squaredMaxDist,
      (index, distSq) => {
        this.insertResult(index, distSq, resultIndices, resultDistances, k);
      },
      () =>
        resultDistances.length < k
          ? squaredMaxDist
          : resultDistances[resultDistances.length - 1]
    );

    return resultIndices;
  }

  private insertResult(
    index: number,
    distSq: number,
    indices: number[],
    distances: number[],
    k: number
  ): void {
    let pos = distances.length;
    while (pos > 0 && distances[pos - 1] > distSq) {
      pos--;
    }

    if (pos < k) {
      distances.splice(pos, 0, distSq);
      indices.splice(pos, 0, index);
      if (distances.length > k) {
        distances.pop();
        indices.pop();
      }
    }
  }

  within(target: Float32Array, maxDistance: number): number[] {
    const result: number[] = [];
    const squaredMaxDist = maxDistance * maxDistance;

    this.search(
      0,
      this.size - 1,
      0,
      target,
      squaredMaxDist,
      (index, distSq) => {
        if (distSq < squaredMaxDist) {
          result.push(index);
        }
      },
      () => squaredMaxDist
    );

    return result;
  }
}
