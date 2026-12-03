class CrossEditor extends MarkEditor {
  constructor(viewport, world) {
    super(viewport, world, world.graph.segments);
  }
  
  createMarking(center, directionVector) {
    return new Cross(
      center,
      directionVector,
      this.world.roadWidth,
      this.world.roadWidth / 2,
    );
  }
}
