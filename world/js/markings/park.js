class Park extends Mark {
  constructor(center, directionVector, width, height) {
    super(center, directionVector, width, height);
    this.borders = [this.poly.segments[0], this.poly.segments[2]];
    this.type = "park";
  }

  draw(ctx) {
    this.borders.forEach((border) => {
      border.draw(ctx, { color: "white", width: 5 });
    });

    ctx.save();
    ctx.translate(this.center.x, this.center.y);

    ctx.beginPath();
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = "white";
    ctx.font = "bold " + this.height * 0.9 + "px Arial";
    ctx.fillText("P", 0, 3);

    ctx.restore();
  }
} 

