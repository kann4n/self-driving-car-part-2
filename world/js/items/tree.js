class Tree {
  constructor(center, size, height = 200) {
    this.center = center;
    this.size = size;
    this.height = height;

    this.base = this.#generateShape(this.center, size);
  }

  static load(info) {
    return new Tree(Point.load(info.center), info.size, info.height);
  }

  #generateShape(point, size) {
    const points = [];
    const radius = size / 2;
    const step = Math.PI / 16;
    for (let angle = 0; angle < 2 * Math.PI; angle += step) {
      const kindOfRandom = getPesudoRandom(angle, this.center.x, size);
      const noisyRadius = radius * lerp(0.5, 1, kindOfRandom);
      points.push(translate(point, angle, noisyRadius));
    }
    return new Polygon(points);
  }

  draw(ctx, viewPoint) {
    const top = getFake3dPoint(this.center, viewPoint, this.height);

    const levelCount = 7;
    const treeTopRadius = 50;
    for (let level = 0; level < levelCount; level++) {
      const t = level / (levelCount - 1);
      const point = lerp2D(this.center, top, t);
      const color = `rgb(40, ${lerp(50, 200, t)}, 60)`;
      const size = lerp(this.size, treeTopRadius, t);
      const shape = this.#generateShape(point, size);
      shape.draw(ctx, { fill: color, stroke: "rgba(0, 0, 0, 0)" });
    }
  }
}
