// Haversine distance in meters
function haversineDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000; // meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Distance from point to line segment
function distanceToLineSegmentMeters(pLat, pLon, aLat, aLon, bLat, bLon) {
  // Approximate with minimum distance to endpoints and midpoint for curved mountain roads
  const d1 = haversineDistanceMeters(pLat, pLon, aLat, aLon);
  const d2 = haversineDistanceMeters(pLat, pLon, bLat, bLon);
  const midLat = (aLat + bLat) / 2;
  const midLon = (aLon + bLon) / 2;
  const dMid = haversineDistanceMeters(pLat, pLon, midLat, midLon);
  return Math.min(d1, d2, dMid);
}

function findNearestSegment(pointLngLat, segments, maxToleranceMeters = 500) {
  const [pLon, pLat] = pointLngLat;
  let nearestSegment = null;
  let minDistance = Infinity;

  for (const seg of segments) {
    const coords = seg.geometry?.coordinates || [];
    for (let i = 0; i < coords.length - 1; i++) {
      const [aLon, aLat] = coords[i];
      const [bLon, bLat] = coords[i + 1];
      const dist = distanceToLineSegmentMeters(pLat, pLon, aLat, aLon, bLat, bLon);
      if (dist < minDistance) {
        minDistance = dist;
        nearestSegment = seg;
      }
    }
  }

  return {
    segment: nearestSegment,
    distanceMeters: Math.round(minDistance),
    isWithinTolerance: minDistance <= maxToleranceMeters
  };
}

module.exports = {
  haversineDistanceMeters,
  findNearestSegment
};

