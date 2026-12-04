const showVisualization = true;

const carCanvas = document.getElementById("carCanvas");
carCanvas.width = window.innerWidth - (showVisualization ? 300 : 50);
const networkCanvas = document.getElementById("networkCanvas");
networkCanvas.width = 300;
networkCanvas.style.display = showVisualization ? "block" : "none";
const miniMapCanvas = document.getElementById("miniMapCanvas");

carCanvas.height = window.innerHeight;
networkCanvas.height = window.innerHeight - 300;

const carCtx = carCanvas.getContext("2d");
const networkCtx = networkCanvas.getContext("2d");

const savedWorld = localStorage.getItem("world");
const worldInfo = savedWorld ? JSON.parse(savedWorld) : null;
const world = worldInfo ? World.load(worldInfo) : new World(new Graph());
const viewport = new Viewport(carCanvas, {
  minZoom: 0.5,
  zoom: world.zoom,
  maxZoom: 15,
  offset: world.offset,
});

const miniMap = new Minimap(miniMapCanvas, world, miniMapCanvas.width);

const N = 100;
const cars = generateCars(N);
let bestCar = cars[0];
if (localStorage.getItem("bestBrain")) {
  for (let i = 0; i < cars.length; i++) {
    cars[i].brain = JSON.parse(localStorage.getItem("bestBrain"));
    if (i != 0) {
      NeuralNetwork.mutate(cars[i].brain, 0.1);
    }
  }
}

const traffic = [];
const roadBorders = world.roadBorders.map((s) => [s.p1, s.p2]);

if (worldInfo) {
  animate();
}

function save() {
  localStorage.setItem("bestBrain", JSON.stringify(bestCar.brain));
}

function discard() {
  localStorage.removeItem("bestBrain");
}

function generateCars(N) {
  const points = world.markings.filter((m) => m instanceof Spawn);
  const point = points.length > 0 ? points[0].center : new Point(50, 100);
  const dir = points.length > 0 ? points[0].directionVector : new Point(0, -1);
  const startAngle = Math.PI / 2 - angle(dir);
  const cars = [];
  for (let i = 1; i <= N; i++) {
    cars.push(new Car(point.x, point.y, 30, 50, startAngle, "AI", 3));
  }
  return cars;
}

function animate(time) {
  for (let i = 0; i < traffic.length; i++) {
    traffic[i].update(roadBorders, []);
  }
  for (let i = 0; i < cars.length; i++) {
    cars[i].update(roadBorders, traffic);
  }
  bestCar = cars.find(
    (c) => c.fitness == Math.max(...cars.map((c) => c.fitness)),
  );

  world.cars = cars;
  world.bestCar = bestCar;

  viewport.offset = { x: -bestCar.x, y: -bestCar.y };

  viewport.reset();
  const viewPoint = scale(viewport.getOffset(), -1);
  world.draw(carCtx, viewPoint, false);
  miniMap.update(viewPoint);

  for (let i = 0; i < traffic.length; i++) {
    traffic[i].draw(carCtx);
  }

  if (showVisualization) {
    networkCtx.lineDashOffset = -time / 50;
    networkCtx.clearRect(0, 0, networkCanvas.width, networkCanvas.height);
    Visualizer.drawNetwork(networkCtx, bestCar.brain);
  }
  requestAnimationFrame(animate);
}

if (!worldInfo) {
  WarnPage.style.display = "block";
  container.style.display = "none";
}
