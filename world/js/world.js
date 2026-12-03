class World {
  constructor(
    graph,
    roadWidth = 100,
    roadRoundness = 4,
    buildingHeight = 200,
    buildingWidth = 200,
    buildingMinLength = 200,
    spaceing = 100,
    treeRootRadius = 300,
    treeTopRadius = 50,
    treeHeight = 200,
  ) {
    this.graph = graph;
    this.roadWidth = roadWidth;

    this.roadRoundness = roadRoundness;
    this.buildingWidth = buildingWidth;
    this.buildingMinLength = buildingMinLength;
    this.buildingHeight = buildingHeight;
    this.spaceing = spaceing;

    this.treeRootRadius = treeRootRadius;
    this.treeTopRadius = treeTopRadius;
    this.treeHeight = treeHeight;

    this.envelopes = [];
    this.roadBorders = [];
    this.buildings = [];
    this.trees = [];
    this.laneGuides = [];
    this.markings = [];

    this.cars = [];
    this.bestCar = null;
    
    this.frameCount = 0;

    this.generate();
  }

  static load(info) {
    const world = new World(new Graph());
    world.graph = Graph.load(info.graph);
    world.roadWidth = info.roadWidth;
    world.roadRoundness = info.roadRoundness;
    world.buildingHeight = info.buildingHeight;
    world.buildingWidth = info.buildingWidth;
    world.buildingMinLength = info.buildingMinLength;
    world.spaceing = info.spaceing;
    world.treeRootRadius = info.treeRootRadius;
    world.treeTopRadius = info.treeTopRadius;
    world.treeHeight = info.treeHeight;

    world.envelopes = info.envelopes.map((e) => Envelope.load(e));
    world.roadBorders = info.roadBorders.map((s) => Segment.load(s));
    world.buildings = info.buildings.map((b) => Building.load(b));
    world.trees = info.trees.map((t) => Tree.load(t));
    world.laneGuides = info.laneGuides.map((g) => Segment.load(g));
    world.markings = info.markings.map((m) => Mark.load(m));
    world.offset = info.offset;
    world.zoom = info.zoom;
    return world;
  }

  generate() {
    this.envelopes.length = 0;
    for (const seg of this.graph.segments) {
      this.envelopes.push(
        new Envelope(seg, this.roadWidth, this.roadRoundness),
      );
    }
    this.roadBorders = Polygon.union(this.envelopes.map((e) => e.poly));
    this.buildings = this.#generateBuildings();
    this.trees = this.#generateTrees(50, 5);

    this.laneGuides.length = 0;
    this.laneGuides.push(...this.#generateLaneGuides());
  }

  #generateBuildings() {
    const tmpEnvelopes = [];
    for (const seg of this.graph.segments) {
      tmpEnvelopes.push(
        new Envelope(
          seg,
          this.roadWidth + this.buildingWidth + this.spaceing * 2,
          this.roadRoundness,
        ),
      );
    }
    const guides = Polygon.union(tmpEnvelopes.map((e) => e.poly));
    for (let i = 0; i < guides.length; i++) {
      const seg = guides[i];
      if (seg.length() < this.buildingMinLength) {
        guides.splice(i, 1);
        i--;
      }
    }

    const supports = [];
    for (const seg of guides) {
      const len = seg.length() + this.spaceing;
      const buildingCount = Math.floor(
        len / (this.buildingMinLength + this.spaceing),
      );
      const buildingLength = len / buildingCount - this.spaceing;

      const dir = seg.directionVector();
      let q1 = seg.p1;
      let q2 = add(q1, scale(dir, buildingLength));
      supports.push(new Segment(q1, q2));

      for (let i = 2; i < buildingCount; i++) {
        q1 = add(q2, scale(dir, this.spaceing));
        q2 = add(q1, scale(dir, buildingLength));
        supports.push(new Segment(q1, q2));
      }
    }

    const bases = [];
    for (const seg of supports) {
      bases.push(new Envelope(seg, this.buildingWidth).poly);
    }
    const eps = 0.001;
    for (let i = 0; i < bases.length - 1; i++) {
      for (let j = i + 1; j < bases.length; j++) {
        if (
          bases[i].intersectsPoly(bases[j]) ||
          bases[i].distanceToPoly(bases[j]) < this.spaceing - eps
        ) {
          bases.splice(j, 1);
          j--;
        }
      }
    }

    return bases.map((base) => new Building(base, this.buildingHeight));
  }

  #generateTrees(maxTries = 50, closeness = 5) {
    const points = [
      ...this.roadBorders.map((seg) => [seg.p1, seg.p2]).flat(),
      ...this.buildings.map((b) => b.base.points).flat(),
    ];

    const left = Math.min(...points.map((p) => p.x));
    const right = Math.max(...points.map((p) => p.x));
    const top = Math.min(...points.map((p) => p.y));
    const bottom = Math.max(...points.map((p) => p.y));
    const illegalPolys = [
      ...this.buildings.map((b) => b.base),
      ...this.envelopes.map((e) => e.poly),
    ];
    const trees = [];
    let tryCount = 0;
    while (tryCount < maxTries) {
      // getting random point in whole active world
      const pos = new Point(
        lerp(left, right, Math.random()),
        lerp(top, bottom, Math.random()),
      );
      let keep = true;
      // avoid placing trees on top of buildings / roads
      for (const poly of illegalPolys) {
        if (
          poly.containsPoint(pos) ||
          poly.distanceToPoint(pos) < this.treeRootRadius
        ) {
          keep = false;
          break;
        }
      }
      // avoid placing trees too close to each other
      if (keep) {
        for (const tree of trees) {
          if (distance(pos, tree.center) < this.treeRootRadius) {
            keep = false;
            break;
          }
        }
      }
      // avoid placing trees too far from something
      if (keep) {
        let closeToSomething = false;
        for (const poly of illegalPolys) {
          if (poly.distanceToPoint(pos) < this.treeRootRadius * closeness) {
            closeToSomething = true;
            break;
          }
        }
        keep = closeToSomething;
      }
      if (keep) {
        trees.push(new Tree(pos, this.treeRootRadius, this.treeHeight));
        tryCount = 0;
      }
      tryCount++;
    }
    return trees;
  }

  #generateLaneGuides() {
    const tmpEnvelopes = [];
    for (const seg of this.graph.segments) {
      tmpEnvelopes.push(
        new Envelope(seg, this.roadWidth / 2, this.roadRoundness),
      );
    }
    const guideSegs = Polygon.union(tmpEnvelopes.map((e) => e.poly));
    return guideSegs;
  }

  #getIntersections() {
    const subset = [];
    for (const point of this.graph.points) {
      let degree = 0;
      for (const seg of this.graph.segments) {
        if (seg.includes(point)) degree++;
      }
      if (degree > 2) subset.push(point);
    }
    return subset;
  }

  #updateLights() {
    const lights = this.markings.filter((m) => m instanceof Light);
    const controlCenters = [];
    const intersections = this.#getIntersections();    
    const targetPoints =
      intersections.length > 0 ? intersections : this.graph.points;
   
    for (const light of lights) {
      let point = getNearestPoint(light.center, targetPoints, this.roadWidth);
      if (point == null) continue;
      let controlCenter = controlCenters.find((center) => center.equals(point));
      if (!controlCenter) {
        controlCenter = new Point(point.x, point.y);
        controlCenter.lights = [light];
        controlCenters.push(controlCenter);
      } else {
        controlCenter.lights.push(light);
      }
    }
    const gDuration = 2,
      yDuration = 1;
    for (const center of controlCenters) {
      center.ticks = center.lights.length * (gDuration + yDuration);
    }
    const tick = Math.floor(this.frameCount / 60);
    for (const center of controlCenters) {
      const cTick = tick % center.ticks;
      const gyIndex = Math.floor(cTick / (gDuration + yDuration));
      const color =
        cTick % (gDuration + yDuration) < gDuration ? "green" : "yellow";
      for (let i = 0; i < center.lights.length; i++) {
        const light = center.lights[i];
        if (i == gyIndex) {
          light.state = color;
        } else {
          light.state = "red";
        }
      }
    }
    this.frameCount++;
  }

  draw(ctx, viewPoint, showSpawnMarkers = true, renderRadius = 2000) {
    this.#updateLights();
    for (const env of this.envelopes) {
      env.draw(ctx, { fill: "#AAA", stroke: "#AAA", lineWidth: 16 });
    }
    for (const marking of this.markings) {
      if (!(marking instanceof Spawn) || showSpawnMarkers) {
        marking.draw(ctx);
      }
    }
    for (const seg of this.graph.segments) {
      seg.draw(ctx, { color: "white", width: 4, dash: [10, 10] });
    }
    for (const seg of this.roadBorders) {
      seg.draw(ctx, { color: "white", width: 4 });
    }

    ctx.globalAlpha = 0.2;
    for (const car of this.cars) {
      car.draw(ctx);
    }
    ctx.globalAlpha = 1;
    if (this.bestCar) {
      this.bestCar.draw(ctx, true);
    }
    const items = [...this.buildings, ...this.trees].filter(
      (i) => i.base.distanceToPoint(viewPoint) < renderRadius
    );
    // sort items by distance to viewPoint to avoid z-fighting
    items.sort(
      (a, b) =>
        b.base.distanceToPoint(viewPoint) - a.base.distanceToPoint(viewPoint),
    );
    for (const item of items) {
      item.draw(ctx, viewPoint);
    }
  }
}
