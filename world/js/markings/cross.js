class Cross extends Mark {
  constructor(center, directionVector, width, height) {
    super(center, directionVector, width, height);    
    this.borders = [this.poly.segments[0], this.poly.segments[2]];
    this.type = "cross";
  }

  draw(ctx) {
    const prep = prependicular(this.directionVector);
    const line = new Segment(
      add(this.center, scale(prep, this.width / 2)),
      add(this.center, scale(prep, -this.width / 2)),
    );
    line.draw(ctx, { width: this.height, color: "white", dash: [12, 10] });
  }
}
