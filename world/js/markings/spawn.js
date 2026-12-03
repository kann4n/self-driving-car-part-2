class Spawn extends Mark {
  constructor(center, directionVector, width, height) {
    super(center, directionVector, width, height);
    this.image = new Image();
    this.image.src = "assets/brown-car.png";
    this.type = "spawn";
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.center.x, this.center.y);
    ctx.rotate(angle(this.directionVector) - Math.PI / 2);

    ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);

    ctx.restore();
  }
}
