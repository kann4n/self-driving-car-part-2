class Segment {
  constructor(p1, p2, oneway = false) {
    this.p1 = p1;
    this.p2 = p2;
    this.oneway = oneway;
  }

  static load(info) {
    const p1 = Point.load(info.p1);
    const p2 = Point.load(info.p2);
    return new Segment(p1, p2);
  }

  draw(ctx, { width = 2, color = "black", dash = [], cap = "" } = {}) {
    ctx.beginPath();
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.lineCap = cap;
    if (this.oneway) {
      dash = [4, 4];
    }
    ctx.setLineDash(dash);
    ctx.moveTo(this.p1.x, this.p1.y);
    ctx.lineTo(this.p2.x, this.p2.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  distanceToPoint(point) {
    const projection = this.projectPoint(point);
    if (projection.offset > 0 && projection.offset < 1) {
      return distance(point, projection.point);
    }
    const d1 = distance(point, this.p1);
    const d2 = distance(point, this.p2);
    return Math.min(d1, d2);
  }

  projectPoint(point) {
    const a = subtract(point, this.p1);
    const b = subtract(this.p2, this.p1);
    const normB = normalize(b);
    const scaler = dot(a, normB);
    const projection = {
      point: add(this.p1, scale(normB, scaler)),
      offset: scaler / magnitude(b),
    };
    return projection;
  }

  length() {
    return distance(this.p1, this.p2);
  }

  directionVector() {
    return normalize(subtract(this.p2, this.p1));
  }

  equals(segment) {
    return this.includes(segment.p1) && this.includes(segment.p2);
  }

  includes(point) {
    return this.p1.equals(point) || this.p2.equals(point);
  }
}
