class Minimap {
  constructor(canvas, world, size) {
    this.canvas = canvas;
    this.world = world;
    this.graph = world.graph;
    this.size = size;

    this.canvas.width = this.size;
    this.canvas.height = this.size;
    this.ctx = canvas.getContext("2d");
  }

  update(viewPoint) {
    this.ctx.clearRect(0, 0, this.size, this.size);

    const scaler = 0.05;
    const scaledViewport = scale(viewPoint, -scaler);
    this.ctx.save();
    this.ctx.translate(
      scaledViewport.x + this.size / 2,
      scaledViewport.y + this.size / 2,
    );
    this.ctx.scale(scaler, scaler);
    for (const seg of this.graph.segments) {
      seg.draw(this.ctx, { width: 5 / scaler, color: "white" });
    }
    this.ctx.restore();
    new Point(this.size / 2, this.size / 2).draw(this.ctx, {
      color: "green",
      outline: true,
    });
  }
}
