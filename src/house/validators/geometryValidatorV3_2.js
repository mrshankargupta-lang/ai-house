export class GeometryValidatorV3_2 {
  static formatDimension(inches) {
    if (typeof inches !== 'number' || isNaN(inches)) return `0'-0"`;
    const feet = Math.floor(inches / 12);
    const remInches = inches % 12;
    const formattedInches = Number.isInteger(remInches) ? `${remInches}` : `${remInches.toFixed(1)}`;
    return `${feet}'-${formattedInches}"`;
  }

  // Helper to deduplicate and merge 1D overlapping or collinear contiguous intervals [start, end]
  static mergeIntervals(intervals) {
    if (!intervals.length) return [];

    // 1. Deduplicate identical edge segments (e.g. Room A bottom edge & Room B top edge)
    const uniqueSegmentsMap = new Map();
    for (const inv of intervals) {
      const key = `${inv.start}:${inv.end}`;
      if (!uniqueSegmentsMap.has(key)) {
        uniqueSegmentsMap.set(key, { ...inv, rooms: [...inv.rooms] });
      } else {
        const existing = uniqueSegmentsMap.get(key);
        existing.rooms = Array.from(new Set([...existing.rooms, ...inv.rooms]));
      }
    }
    const uniqueIntervals = Array.from(uniqueSegmentsMap.values());

    // 2. Sort by start coordinate
    uniqueIntervals.sort((a, b) => a.start - b.start);

    // 3. Merge contiguous/overlapping segments
    const merged = [uniqueIntervals[0]];
    for (let i = 1; i < uniqueIntervals.length; i++) {
      const prev = merged[merged.length - 1];
      const curr = uniqueIntervals[i];

      if (curr.start <= prev.end) {
        prev.end = Math.max(prev.end, curr.end);
        prev.rooms = Array.from(new Set([...prev.rooms, ...curr.rooms]));
      } else {
        merged.push(curr);
      }
    }
    return merged;
  }

  static validate(model) {
    const result = {
      valid: false,
      timestamp: new Date().toISOString(),
      errors: [],
      checks: {
        plot: false,
        dimensions: false,
        boundariesAndWalls: false,
        overlaps: false,
        setbacks: false,
        openingsGeometry: false,
        programRequirement: false,
        wallTopology: false
      },
      topologySummary: {
        totalFloors: 0,
        totalBedrooms: 0,
        consolidatedWallRuns: [],
        openingCoordinates: []
      }
    };

    const { plot, walls, floors, metadata } = model;
    const outerWallThick = walls?.outerInches || 9;
    const { widthInches: plotW, depthInches: plotD, setbacks } = plot;

    if (!plotW || !plotD) {
      result.errors.push("Missing plot dimensions.");
      return result;
    }
    result.checks.plot = true;

    // Derive outer and inner boundary coordinates dynamically
    const innerLeft   = outerWallThick;
    const innerRight  = plotW - outerWallThick;
    const innerTop    = outerWallThick;
    const innerBottom = plotD - outerWallThick;

    const floorList = Array.isArray(floors) ? floors : [];
    if (floorList.length === 0) {
      result.errors.push("No floor plans defined.");
      return result;
    }

    let dimPass = true;
    let boundPass = true;
    let overlapPass = true;
    let setbackPass = true;
    let openingsPass = true;
    let totalBedrooms = 0;

    const minY = setbacks?.front || 0;
    const maxY = plotD - (setbacks?.rear || 0);
    const openTypes = ['porch', 'yard', 'open_sky'];

    const consolidatedRuns = [];
    const openingCoords = [];

    for (const fl of floorList) {
      const rooms = fl.rooms || [];
      const openings = fl.openings || [];

      // A. Room Dimensions, Plot Boundary & Setback Checks
      for (const r of rooms) {
        if (r.type === 'bedroom') totalBedrooms++;

        // 1. Positive dimensions check
        if (r.w <= 0 || r.h <= 0) {
          dimPass = false;
          result.errors.push(`[${fl.name}] Room [${r.name}] has non-positive dimensions: w=${r.w}, h=${r.h}.`);
        }

        // 2. Explicit Plot Boundary Check (Fix #1)
        if (r.x < 0 || r.y < 0 || (r.x + r.w) > plotW || (r.y + r.h) > plotD) {
          boundPass = false;
          result.errors.push(`[${fl.name}] Room [${r.name}] extends outside plot bounds [${plotW}x${plotD}]. Box: x=${r.x}, y=${r.y}, w=${r.w}, h=${r.h}.`);
        }

        // 3. Setback Enforcement
        if (!openTypes.includes(r.type)) {
          if (r.y < minY || (r.y + r.h) > maxY) {
            setbackPass = false;
            result.errors.push(`[${fl.name}] Enclosed Room [${r.name}] violates setback limits [minY=${minY}, maxY=${maxY}].`);
          }
        }
      }

      // B. Overlap Check
      for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
          const r1 = rooms[i], r2 = rooms[j];
          const overlapX = Math.max(0, Math.min(r1.x + r1.w, r2.x + r2.w) - Math.max(r1.x, r2.x));
          const overlapY = Math.max(0, Math.min(r1.y + r1.h, r2.y + r2.h) - Math.max(r1.y, r2.y));
          if ((overlapX * overlapY) > 0.01) {
            overlapPass = false;
            result.errors.push(`[${fl.name}] Overlap between [${r1.name}] and [${r2.name}].`);
          }
        }
      }

      // C. Opening Geometry & Bounds Validation (Fix #2)
      for (const op of openings) {
        const room = rooms.find(r => r.id === op.roomId);
        if (!room) {
          openingsPass = false;
          result.errors.push(`[${fl.name}] Opening [${op.id}] specifies missing roomId [${op.roomId}].`);
          continue;
        }

        const wallLength = (op.wall === 'north' || op.wall === 'south') ? room.w : room.h;

        // Strict positive and bound checks
        if (typeof op.offsetInches !== 'number' || op.offsetInches < 0) {
          openingsPass = false;
          result.errors.push(`[${fl.name}] Opening [${op.id}] has negative or invalid offset: ${op.offsetInches}.`);
        }
        if (typeof op.widthInches !== 'number' || op.widthInches <= 0) {
          openingsPass = false;
          result.errors.push(`[${fl.name}] Opening [${op.id}] has non-positive width: ${op.widthInches}.`);
        }
        if (op.offsetInches + op.widthInches > wallLength) {
          openingsPass = false;
          result.errors.push(`[${fl.name}] Opening [${op.id}] overflow: offset(${op.offsetInches}) + width(${op.widthInches}) > wallLength(${wallLength}) in room [${room.name}].`);
        }

        // Calculate exact Cartesian segments
        let p1 = { x: 0, y: 0 }, p2 = { x: 0, y: 0 };
        switch (op.wall) {
          case 'north':
            p1 = { x: room.x + op.offsetInches, y: room.y };
            p2 = { x: p1.x + op.widthInches, y: room.y };
            break;
          case 'south':
            p1 = { x: room.x + op.offsetInches, y: room.y + room.h };
            p2 = { x: p1.x + op.widthInches, y: room.y + room.h };
            break;
          case 'west':
            p1 = { x: room.x, y: room.y + op.offsetInches };
            p2 = { x: room.x, y: p1.y + op.widthInches };
            break;
          case 'east':
            p1 = { x: room.x + room.w, y: room.y + op.offsetInches };
            p2 = { x: room.x + room.w, y: p1.y + op.widthInches };
            break;
          default:
            openingsPass = false;
            result.errors.push(`[${fl.name}] Opening [${op.id}] has invalid wall direction: [${op.wall}].`);
        }

        openingCoords.push({
          floor: fl.name,
          id: op.id,
          type: op.type,
          room: room.name,
          wall: op.wall,
          segment: { p1, p2 },
          widthInches: op.widthInches
        });
      }

      // D. Wall Topology Normalization & Extraction (Fix #3 & Fix #5)
      const horizontalMap = new Map();
      const verticalMap = new Map();

      for (const r of rooms) {
        // Top edge
        if (!horizontalMap.has(r.y)) horizontalMap.set(r.y, []);
        horizontalMap.get(r.y).push({ start: r.x, end: r.x + r.w, rooms: [r.name] });

        // Bottom edge
        const bottomY = r.y + r.h;
        if (!horizontalMap.has(bottomY)) horizontalMap.set(bottomY, []);
        horizontalMap.get(bottomY).push({ start: r.x, end: r.x + r.w, rooms: [r.name] });

        // Left edge
        if (!verticalMap.has(r.x)) verticalMap.set(r.x, []);
        verticalMap.get(r.x).push({ start: r.y, end: r.y + r.h, rooms: [r.name] });

        // Right edge
        const rightX = r.x + r.w;
        if (!verticalMap.has(rightX)) verticalMap.set(rightX, []);
        verticalMap.get(rightX).push({ start: r.y, end: r.y + r.h, rooms: [r.name] });
      }

      // Consolidate Horizontals
      horizontalMap.forEach((intervals, y) => {
        const merged = GeometryValidatorV3_2.mergeIntervals(intervals);
        merged.forEach(m => {
          let classification = "PARTITION_4_5IN";
          if (y === 0 || y === plotD || y === innerTop || y === innerBottom) {
            classification = "EXTERIOR_9IN";
          }
          consolidatedRuns.push({
            floor: fl.name,
            orientation: "HORIZONTAL",
            fixedAxisCoord: y,
            range: [m.start, m.end],
            grossLengthInches: m.end - m.start,
            classification,
            roomsInvolved: m.rooms
          });
        });
      });

      // Consolidate Verticals
      verticalMap.forEach((intervals, x) => {
        const merged = GeometryValidatorV3_2.mergeIntervals(intervals);
        merged.forEach(m => {
          let classification = "PARTITION_4_5IN";
          if (x === 0 || x === plotW || x === innerLeft || x === innerRight) {
            classification = "EXTERIOR_9IN";
          }
          consolidatedRuns.push({
            floor: fl.name,
            orientation: "VERTICAL",
            fixedAxisCoord: x,
            range: [m.start, m.end],
            grossLengthInches: m.end - m.start,
            classification,
            roomsInvolved: m.rooms
          });
        });
      });
    }

    const programReqPass = totalBedrooms >= (metadata?.targetBHK || 3);
    const wallTopologyPass = consolidatedRuns.length > 0;

    result.checks.dimensions = dimPass;
    result.checks.boundariesAndWalls = boundPass;
    result.checks.overlaps = overlapPass;
    result.checks.setbacks = setbackPass;
    result.checks.openingsGeometry = openingsPass;
    result.checks.programRequirement = programReqPass;
    result.checks.wallTopology = wallTopologyPass;

    // Fix #4: wallTopology is strictly required for result.valid
    result.valid = dimPass && boundPass && overlapPass && setbackPass && openingsPass && programReqPass && wallTopologyPass;

    result.topologySummary.totalFloors = floorList.length;
    result.topologySummary.totalBedrooms = totalBedrooms;
    result.topologySummary.consolidatedWallRuns = consolidatedRuns;
    result.topologySummary.openingCoordinates = openingCoords;

    return result;
  }
}
