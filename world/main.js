const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 600;
canvas.height = 600;

const savedWorld = localStorage.getItem("world");
const worldInfo = savedWorld ? JSON.parse(savedWorld) : null;
let world = worldInfo ? World.load(worldInfo) : new World(new Graph());
const graph = world.graph;

const viewport = new Viewport(canvas, {
  minZoom: 0.5,
  zoom: world.zoom,
  maxZoom: 15,
  offset: world.offset,
});

const tools = {
  graph: { button: graphBtn, editor: new GraphEditor(viewport, graph) },
  stop: { button: stopBtn, editor: new StopEditor(viewport, world) },
  cross: { button: crossBtn, editor: new CrossEditor(viewport, world) },
  spawn: { button: spawnBtn, editor: new SpawnEditor(viewport, world) },
  park: { button: parkBtn, editor: new ParkEditor(viewport, world) },
  light: { button: lightBtn, editor: new LightEditor(viewport, world) },
  target: { button: targetBtn, editor: new TargetEditor(viewport, world) },
};
let oldGraphHash = graph.hash();

setMode("graph"); // graphEditor is on by default

animate();

function animate() {
  viewport.reset();
  if (autoGenarateOn.checked && graph.hash() != oldGraphHash) {
    world.generate();
    oldGraphHash = graph.hash();
  }
  const viewPoint = scale(viewport.getOffset(), -1);
  world.draw(ctx, viewPoint);
  ctx.globalAlpha = 0.5;
  for (const tool of Object.values(tools)) {
    tool.editor.display();
  }
  requestAnimationFrame(animate);
}

function save() {
  world.offset = viewport.offset;
  world.zoom = viewport.zoom;
  const e = document.createElement("a");
  e.setAttribute(
    "href",
    "data:text/plain;charset=utf-8," +
      encodeURIComponent(JSON.stringify(world)),
  );
  e.setAttribute("download", `world_${Date.now()}.json`);
  e.click();
  localStorage.setItem("world", JSON.stringify(world));
  console.log("World Saved with key world");
}

function dispose() {
  tools["graph"].editor.dispose();
  world.markings.length = 0;
}

function deleteLocalStorage() {
  localStorage.removeItem("world");
  location.reload();
  console.log("world from Local storage cleared");
}

function setMode(mode) {
  disableEditors();
  tools[mode].button.style.backgroundColor = "white";
  tools[mode].button.style.filter = "";
  tools[mode].editor.enable();
}

function disableEditors() {
  for (const tool of Object.values(tools)) {
    tool.button.style.backgroundColor = "gray";
    tool.button.style.filter = "grayscale(100%)";
    tool.editor.disable();
  }
}

function load(event) {
  const file = event.target.files[0];

  if (!file) {
    alert("No file selected");
    return;
  }
  const reader = new FileReader();
  reader.readAsText(file);

  reader.onload = function (e) {
    const content = e.target.result;
    const worldData = JSON.parse(content);
    world = World.load(worldData);
    localStorage.setItem("world", JSON.stringify(world));
    location.reload();
  };
}

function parseOsmMData() {
  if (osmDataContainer.value == "") {
    alert("give me data first");
    return;
  }
  osmInfoSpan.innerText = "large maps might take a while... please wait...";
  const osmData = Osm.parseRoads(JSON.parse(osmDataContainer.value));
  graph.points = osmData.points;
  graph.segments = osmData.segments;
  osmPanel.style.display = "none";
}