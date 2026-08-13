export const house16x76Model = {
  version: "3.1",
  metadata: {
    title: "16x76 3BHK House Plan Model",
    targetBHK: 3
  },
  plot: {
    widthInches: 192,  // 16 ft
    depthInches: 912,  // 76 ft
    setbacks: { front: 36, rear: 36, left: 0, right: 0 }
  },
  walls: {
    outerInches: 9,
    innerInches: 4.5
  },
  floors: [
    {
      level: 0,
      name: "Ground Floor",
      rooms: [
        { id: "g_verandah", name: "Front Verandah / Parking", type: "porch", x: 9, y: 9, w: 174, h: 108 },
        { id: "g_living", name: "Drawing / Living Room", type: "living", x: 9, y: 117, w: 174, h: 180 },
        { id: "g_staircase", name: "Staircase & Passage", type: "circulation", x: 9, y: 297, w: 174, h: 108 },
        { id: "g_ots", name: "Courtyard / O.T.S.", type: "open_sky", x: 9, y: 405, w: 54, h: 60 },
        { id: "g_toilet", name: "Common Toilet", type: "toilet", x: 63, y: 405, w: 120, h: 60 },
        { id: "g_dining", name: "Dining Area", type: "dining", x: 9, y: 465, w: 174, h: 132 },
        { id: "g_kitchen", name: "Kitchen", type: "kitchen", x: 9, y: 597, w: 174, h: 108 },
        { id: "g_bedroom1", name: "Bedroom 1", type: "bedroom", x: 9, y: 705, w: 174, h: 162 },
        { id: "g_yard", name: "Rear Utility / Yard", type: "yard", x: 9, y: 867, w: 174, h: 36 }
      ],
      openings: [
        { id: "g_op1", type: "door", roomId: "g_living", wall: "north", offsetInches: 69, widthInches: 36, connectsTo: "g_verandah" },
        { id: "g_op2", type: "window", roomId: "g_living", wall: "north", offsetInches: 12, widthInches: 48, connectsTo: "exterior" },
        { id: "g_op3", type: "door", roomId: "g_toilet", wall: "south", offsetInches: 12, widthInches: 30, connectsTo: "g_dining" },
        { id: "g_op4", type: "window", roomId: "g_toilet", wall: "west", offsetInches: 12, widthInches: 36, connectsTo: "g_ots" },
        { id: "g_op5", type: "window", roomId: "g_dining", wall: "north", offsetInches: 6, widthInches: 36, connectsTo: "g_ots" },
        { id: "g_op6", type: "door", roomId: "g_kitchen", wall: "north", offsetInches: 69, widthInches: 36, connectsTo: "g_dining" },
        { id: "g_op7", type: "door", roomId: "g_bedroom1", wall: "north", offsetInches: 69, widthInches: 36, connectsTo: "g_kitchen" },
        { id: "g_op8", type: "door", roomId: "g_bedroom1", wall: "south", offsetInches: 69, widthInches: 36, connectsTo: "g_yard" },
        { id: "g_op9", type: "window", roomId: "g_bedroom1", wall: "south", offsetInches: 12, widthInches: 48, connectsTo: "g_yard" }
      ]
    },
    {
      level: 1,
      name: "First Floor",
      rooms: [
        { id: "f_balcony", name: "Front Balcony", type: "porch", x: 9, y: 117, w: 174, h: 60 },
        { id: "f_bedroom2", name: "Bedroom 2 (Master)", type: "bedroom", x: 9, y: 177, w: 174, h: 120 },
        { id: "f_staircase", name: "Staircase Landing", type: "circulation", x: 9, y: 297, w: 174, h: 108 },
        { id: "f_ots", name: "Cutout / O.T.S.", type: "open_sky", x: 9, y: 405, w: 54, h: 60 },
        { id: "f_toilet", name: "Upper Toilet", type: "toilet", x: 63, y: 405, w: 120, h: 60 },
        { id: "f_family", name: "Family Lounge", type: "living", x: 9, y: 465, w: 174, h: 240 },
        { id: "f_bedroom3", name: "Bedroom 3", type: "bedroom", x: 9, y: 705, w: 174, h: 162 },
        { id: "f_terrace", name: "Rear Open Terrace", type: "yard", x: 9, y: 867, w: 174, h: 36 }
      ],
      openings: [
        { id: "f_op1", type: "door", roomId: "f_bedroom2", wall: "north", offsetInches: 69, widthInches: 36, connectsTo: "f_balcony" },
        { id: "f_op2", type: "window", roomId: "f_bedroom2", wall: "north", offsetInches: 12, widthInches: 48, connectsTo: "exterior" },
        { id: "f_op3", type: "door", roomId: "f_bedroom3", wall: "north", offsetInches: 69, widthInches: 36, connectsTo: "f_family" },
        { id: "f_op4", type: "window", roomId: "f_bedroom3", wall: "south", offsetInches: 12, widthInches: 48, connectsTo: "f_terrace" }
      ]
    }
  ]
};
