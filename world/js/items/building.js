class Building {
  constructor(poly, height = 200) {
    this.base = poly;
    this.height = height;
  }

  static load(info) {
    return new Building(Polygon.load(info.base), info.height);
  }

  draw(ctx, viewPoint) {
    const { ceiling, sides } = this.#generateWallsAndCeiling(viewPoint);
    // closer points last one to draw
    sides.sort(
      (a, b) => b.distanceToPoint(viewPoint) - a.distanceToPoint(viewPoint),
    );

    const roof = this.#generateRoof(ceiling, viewPoint);
    // closer points last one to draw
    roof.sort(
      (a, b) => b.distanceToPoint(viewPoint) - a.distanceToPoint(viewPoint),
    );

    this.base.draw(ctx, {
      fill: "black",
      stroke: "rgba(0, 0, 0, 0.3)",
      lineWidth: 30,
    });
    for (const side of sides) {
      side.draw(ctx, { fill: "white", stroke: "#aaa" });
    }

    ceiling.draw(ctx, { fill: "white", stroke: "#fff", lineWidth: 6 });
    for (const poly of roof) {
      poly.draw(ctx, { fill: "#e11", stroke: "#d11", lineWidth: 8 });
    }
  }

  #generateWallsAndCeiling(viewPoint) {
    // Lower wall height slightly to leave room for a pitched roof
    const wallHeight = this.height * 0.6;

    const topPoints = this.base.points.map((p) =>
      getFake3dPoint(p, viewPoint, wallHeight),
    );
    const ceiling = new Polygon(topPoints);

    const sides = [];
    for (let i = 0; i < this.base.points.length; i++) {
      const next = (i + 1) % this.base.points.length;
      sides.push(
        new Polygon([
          this.base.points[i],
          this.base.points[next],
          topPoints[next],
          topPoints[i],
        ]),
      );
    }

    return { ceiling, sides };
  }

  #generateRoof(ceiling, viewPoint) {
    const baseMidPoints = [
      average(this.base.points[0], this.base.points[1]),
      average(this.base.points[2], this.base.points[3]),
    ];

    const topMidPoints = baseMidPoints.map((p) =>
      getFake3dPoint(p, viewPoint, this.height),
    );

    const roof1 = new Polygon([
      ceiling.points[0],
      ceiling.points[3],
      topMidPoints[1],
      topMidPoints[0],
    ]);

    const roof2 = new Polygon([
      ceiling.points[2],
      ceiling.points[1],
      topMidPoints[0],
      topMidPoints[1],
    ]);

    return [roof1, roof2];
  }
}
