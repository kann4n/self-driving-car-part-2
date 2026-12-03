
function addRandomPoint() {
	const point = new Point(Math.random() * canvas.width, Math.random() * canvas.height);
  console.log(graph.tryAddPoint(point));
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	graph.draw(ctx);
}

function addRandomSegment() {
	const index1 = Math.floor(Math.random() * graph.points.length);
	const index2 = Math.floor(Math.random() * graph.points.length);
	let success = graph.tryAddSegment(new Segment(graph.points[index1], graph.points[index2]));
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  graph.draw(ctx);
	console.log(success);
}

function removeRandomSegment() {
	if (graph.segments.length <= 0) {
    console.log("No segments to remove");
		return;
  }
	const index = Math.floor(Math.random() * graph.segments.length);
	graph.removeSegment(graph.segments[index]);
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	graph.draw(ctx);
}

function removeRandomPoint() {
	if (graph.points.length <= 0) {
    console.log("No points to remove");
		return;
  }
	const index = Math.floor(Math.random() * graph.points.length);
	graph.removePoint(graph.points[index]);
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	graph.draw(ctx);
}

function removeAll() {
	graph.dispose();
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	graph.draw(ctx);
}
