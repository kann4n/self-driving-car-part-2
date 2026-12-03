class Mark {
  constructor(center, directionVector, width, height) {
    this.center = center;
    this.directionVector = directionVector;
    this.width = width;
    this.height = height;

    this.support = new Segment(
      translate(this.center, angle(directionVector), height / 2),
      translate(this.center, angle(directionVector), -height / 2),
    );

    this.poly = new Envelope(this.support, width, 0).poly;
    this.type = "mark";
  }

  static load(info) {
    const point = Point.load(info.center);
    const dir = Point.load(info.directionVector);
    switch (info.type) {
      case "mark":
        return new Mark(point, dir, info.width, info.height);
      case "cross":
        return new Cross(point, dir, info.width, info.height);
      case "light":
        return new Light(point, dir, info.width, info.height);
      case "park":
        return new Park(point, dir, info.width, info.height);
      case "spawn":
        return new Spawn(point, dir, info.width, info.height);
      case "stop":
        return new Stop(point, dir, info.width, info.height);
      case "target":
        return new Target(point, dir, info.width, info.height);
      default:
        throw new Error("Unknown marking type: " + info.type);
    }
  }

  draw(ctx) {
    this.poly.draw(ctx);
  }
}
