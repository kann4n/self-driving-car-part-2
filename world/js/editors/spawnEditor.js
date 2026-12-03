class SpawnEditor extends MarkEditor {
  constructor(viewport, world) {
    super(viewport, world, world.laneGuides);
  }
  
  createMarking(center, directionVector) {
    return new Spawn(
      center,
      directionVector,
      this.world.roadWidth / 2,
      this.world.roadWidth / 2,
    );
  }
}
