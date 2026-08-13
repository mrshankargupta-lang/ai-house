export class GeometryValidator {
  static formatDimension(inches) {
    if (typeof inches !== 'number' || isNaN(inches)) return `0'-0"`;
    const feet = Math.floor(inches / 12);
    const remInches = inches % 12;
    const formattedInches = Number.isInteger(remInches) ? `${remInches}` : `${remInches.toFixed(1)}`;
    return `${feet}'-${formattedInches}"`;
  }

  static validate(model) {
    const result = {
      valid: true,
      timestamp: new Date().toISOString(),
      errors: [],
      checks: {
        plot: false,
        dimensions: false,
        boundariesAndWalls: false,
        overlaps: false,
        setbacks: false,
        openingsGeometry: false,
        programRequirement: false
      },
      wallGraph: {
        exteriorWallSegmentsCount: 0,
        partitionWallsCount: 0,
        sharedPartitions: []
      },
      summary: {
        totalFloors: 0,
        totalBedrooms: 0
      }
    };

    const { plot, walls, floors, metadata } = model;

    if (!plot?.widthInches || !plot?.depthInches) {
      result.valid = false;
      result.errors.push("Missing plot dimensions.");
      return result;
    }
    result.checks.plot = true;

    const floorList = Array.isArray(floors) ? floors : [];
    if (floorList.length === 0) {
      result.valid = false;
      result.errors.push("No floor plans defined.");
      return result;
    }
    result.summary.totalFloors = floorList.length;

    const outerWallThick = walls?.outerInches || 9;
    const { widthInches: plotW, depthInches: plotD, setbacks } = plot;

    let dimPass = true;
    let boundPass = true;
    let overlapPass = true;
    let setbackPass = true;
    let openingsPass = true;
    let totalBedrooms = 0;

    let totalExtWallSegments = 0;
    const allSharedPartitions = [];

    const minY = setbacks?.front || 0;
    const maxY = plotD - (setbacks?.rear || 0);
    const openTypes = ['porch', 'yard', 'open_sky'];

    for (const fl of floorList) {
      const rooms = fl.rooms || [];
      const openings = fl.openings || [];

      // A. Dimensions & Boundary Check
      for (const r of rooms) {
        if (r.type === 'bedroom') totalBedrooms++;

        if (r.w <= 0 || r.h <= 0) {
          dimPass = false;
          result.errors.push(`[${fl.name}] Room [${r.name}] has invalid dimensions.`);
        }

        // Room must stay within plot bounds leaving room for outer walls
        if (r.x < outerWallThick || r.y < outerWallThick || (r.x + r.w) > (plotW - outerWallThick) || (r.y + r.h) > (plotD - outerWallThick)) {
          // Allow porches/yards to extend to plot boundary if applicable
          if (!openTypes.includes(r.type) && (r.x < outerWallThick || (r.x + r.w) > (plotW - outerWallThick))) {
            boundPass = false;
            result.errors.push(`[${fl.name}] Room [${r.name}] encroaches into exterior wall space or plot boundary.`);
          }
        }

        // Setback check for enclosed rooms
        if (!openTypes.includes(r.type)) {
          if (r.y < minY || (r.y + r.h) > maxY) {
            setbackPass = false;
            result.errors.push(`[${fl.name}] Room [${r.name}] violates setback limits.`);
          }
        }
      }

      // B. AABB Overlap Check
      for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
          const r1 = rooms[i];
          const r2 = rooms[j];
          const overlapX = Math.max(0, Math.min(r1.x + r1.w, r2.x + r2.w) - Math.max(r1.x, r2.x));
          const overlapY = Math.max(0, Math.min(r1.y + r1.h, r2.y + r2.h) - Math.max(r1.y, r2.y));

          if ((overlapX * overlapY) > 0.01) {
            overlapPass = false;
            result.errors.push(`[${fl.name}] Overlap between [${r1.name}] and [${r2.name}].`);
          }
        }
      }

      // C. Opening Placement & Geometry Check
      for (const op of openings) {
        const room = rooms.find(r => r.id === op.roomId);
        if (!room) {
          openingsPass = false;
          result.errors.push(`[${fl.name}] Opening [${op.id}] specifies missing roomId [${op.roomId}].`);
          continue;
        }

        if (op.widthInches <= 0 || op.offsetInches < 0) {
          openingsPass = false;
          result.errors.push(`[${fl.name}] Opening [${op.id}] has invalid dimensions or negative offset.`);
        }

        const validWalls = ['north', 'south', 'east', 'west'];
        if (!validWalls.includes(op.wall)) {
          openingsPass = false;
          result.errors.push(`[${fl.name}] Opening [${op.id}] has invalid wall direction [${op.wall}].`);
          continue;
        }

        const wallLength = (op.wall === 'north' || op.wall === 'south') ? room.w : room.h;
        if (op.offsetInches + op.widthInches > wallLength) {
          openingsPass = false;
          result.errors.push(`[${fl.name}] Opening [${op.id}] (${op.widthInches}") overflows wall segment (${wallLength}") of [${room.name}].`);
        }
      }

      // D. Dynamic Wall Graph Extraction (Derived Partition & Exterior Walls)
      for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
          const r1 = rooms[i];
          const r2 = rooms[j];

          const isVertTouch = (r1.x + r1.w === r2.x) || (r2.x + r2.w === r1.x);
          const overlapY = Math.max(0, Math.min(r1.y + r1.h, r2.y + r2.h) - Math.max(r1.y, r2.y));

          const isHorizTouch = (r1.y + r1.h === r2.y) || (r2.y + r2.h === r1.y);
          const overlapX = Math.max(0, Math.min(r1.x + r1.w, r2.x + r2.w) - Math.max(r1.x, r2.x));

          if (isVertTouch && overlapY > 0) {
            allSharedPartitions.push({ floor: fl.name, type: "vertical", between: [r1.name, r2.name], lengthInches: overlapY });
          }
          if (isHorizTouch && overlapX > 0) {
            allSharedPartitions.push({ floor: fl.name, type: "horizontal", between: [r1.name, r2.name], lengthInches: overlapX });
          }
        }
      }

      // Exterior wall count derived from room edges touching plot boundaries or exposed space
      for (const r of rooms) {
        if (r.x === outerWallThick) totalExtWallSegments++;
        if (r.x + r.w === plotW - outerWallThick) totalExtWallSegments++;
        if (r.y === outerWallThick) totalExtWallSegments++;
        if (r.y + r.h === plotD - outerWallThick) totalExtWallSegments++;
      }
    }

    result.checks.dimensions = dimPass;
    result.checks.boundariesAndWalls = boundPass;
    result.checks.overlaps = overlapPass;
    result.checks.setbacks = setbackPass;
    result.checks.openingsGeometry = openingsPass;

    // E. 3BHK Architectural Program Validation Check
    const targetBHK = metadata?.targetBHK || 3;
    const bhkPass = totalBedrooms >= targetBHK;
    result.checks.programRequirement = bhkPass;
    result.summary.totalBedrooms = totalBedrooms;

    if (!bhkPass) {
      result.errors.push(`Program violation: Target is ${targetBHK}BHK, but model only contains ${totalBedrooms} bedroom(s).`);
    }

    result.valid = dimPass && boundPass && overlapPass && setbackPass && openingsPass && bhkPass;

    result.wallGraph.exteriorWallSegmentsCount = totalExtWallSegments;
    result.wallGraph.partitionWallsCount = allSharedPartitions.length;
    result.wallGraph.sharedPartitions = allSharedPartitions;

    return result;
  }
}
