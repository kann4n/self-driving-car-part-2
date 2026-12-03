function getNearestPoint(pos, points, threshold = Number.MAX_SAFE_INTEGER) {
  let nearest = null;
  let minDistance = Number.MAX_SAFE_INTEGER;
  for (let point of points) {
    const dist = distance(point, pos);
    if (dist < minDistance && dist < threshold) {
      nearest = point;
      minDistance = dist;
    }
  }
  return nearest;
}

function getNearestSegment(pos, segs, threshold = Number.MAX_SAFE_INTEGER) {
  let nearest = null;
  let minDistance = Number.MAX_SAFE_INTEGER;
  for (let seg of segs) {
    const dist = seg.distanceToPoint(pos);
    if (dist < minDistance && dist < threshold) {
      nearest = seg;
      minDistance = dist;
    }
  }
  return nearest;
}

function distance(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function average(p1, p2) {
  return new Point((p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
}

function add(p1, p2) {
  return new Point(p1.x + p2.x, p1.y + p2.y);
}

function subtract(p1, p2) {
  return new Point(p1.x - p2.x, p1.y - p2.y);
}

function dot(p1, p2) {
  return p1.x * p2.x + p1.y * p2.y;
}

function scale(p, s) {
  return new Point(p.x * s, p.y * s);
}

function normalize(p) {
  return scale(p, 1 / magnitude(p));
}

function magnitude(p) {
  return Math.hypot(p.x, p.y);
}

function angle(p) {
  return Math.atan2(p.y, p.x);
}

function translate(loc, angle, offset) {
  return new Point(
    loc.x + Math.cos(angle) * offset,
    loc.y + Math.sin(angle) * offset,
  );
}

function prependicular(p) {
  return new Point(-p.y, p.x);
}

function getIntersection(A, B, C, D) {
  const tTop = (D.x - C.x) * (A.y - C.y) - (D.y - C.y) * (A.x - C.x);
  const uTop = (C.y - A.y) * (A.x - B.x) - (C.x - A.x) * (A.y - B.y);
  const bottom = (D.y - C.y) * (B.x - A.x) - (D.x - C.x) * (B.y - A.y);
  const eps = 0.0001;

  if (Math.abs(bottom) > eps) {
    const t = tTop / bottom;
    const u = uTop / bottom;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      return {
        x: lerp(A.x, B.x, t),
        y: lerp(A.y, B.y, t),
        offset: t,
      };
    }
  }
  return null;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerp2D(A, B, t) {
  return new Point(lerp(A.x, B.x, t), lerp(A.y, B.y, t));
}

function invLerp(a, b, t) {
  return (t - a) / (b - a);
}


function getRandomColor() {
  const hue = Math.random() * 360;
  return `hsl(${hue}, 100%, 50%)`;
}

// Pseudo-random number generator
// return a positive pseudo-random number between 0 and 1
// based on a, b, c, and d whatever that is.
function getPesudoRandom(a, b, c) {
  return Math.cos(((a + b) * c) % 23) ** 2;
}

function getFake3dPoint(point, viewPoint, height) {
  const dir = normalize(subtract(point, viewPoint));
  const dist = distance(point, viewPoint);
  const shrinker = 300; // at zoom 9 it looks like earthquick
  const scaleFactor = Math.atan(dist / shrinker) / (Math.PI / 2);
  return add(point, scale(dir, height * scaleFactor));
}

function degToRad(deg) {
  return deg * Math.PI / 180;
}

function radToDeg(rad) {
  return rad * 180 / Math.PI;
}
