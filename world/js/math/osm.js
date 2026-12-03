const Osm = {
  parseRoads: (data) => {
    const nodes = data.elements.filter((e) => e.type == "node");

    const lats = nodes.map((n) => n.lat);
    const lons = nodes.map((n) => n.lon);

    const minLat = Math.min(...lats); //  -
    const maxLat = Math.max(...lats); // ---  it is median
    const dLat = maxLat - minLat; //  -

    const minLon = Math.min(...lons); // / | \
    const maxLon = Math.max(...lons); // | | |
    const dLon = maxLon - minLon; // \ | /

    const aspectRatio = dLon / dLat;

    const metersPerDegreeLat = 111000;
    // now every pixel represents a meter so we scale it more
    const height = dLat * metersPerDegreeLat * 10;
    // latitude degrees != distance as the radius of the earth varies
    const width = height * aspectRatio * Math.cos(degToRad(maxLat));

    const points = [];
    const segments = [];
    for (const node of nodes) {
      const x = invLerp(minLon, maxLon, node.lon) * width;
      const y = invLerp(maxLat, minLat, node.lat) * height; // as y grows downwards, invert it
      const point = new Point(x, y);
      point.id = node.id;
      points.push(point);
    }

    const ways = data.elements.filter((e) => e.type == "way");
    for (const way of ways) {
      const ids = way.nodes;
      for (let i = 1; i < ids.length; i++) {
        const prev = points.find((p) => p.id == ids[i - 1]);
        const curr = points.find((p) => p.id == ids[i]);
        const oneway = way.tags.oneway || way.tags.lines == 1;
        segments.push(new Segment(prev, curr, oneway));
      }
    }
    console.log("X1", minLon, "X2", maxLon, "\nY1", minLat, "Y2", maxLat);
    console.info(
      "to save time auto generate default to false please turn on(once) if you want to see buildings, tree, etc.",
    );
    return { points, segments };
  },
};
