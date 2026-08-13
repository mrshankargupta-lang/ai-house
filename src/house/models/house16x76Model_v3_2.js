export const house16x76Model = {
  version: "3.2",
  metadata: {
    projectName: "16x76 Narrow Plot House Plan",
    targetBHK: 3
  },
  plot: {
    widthInches: 192,
    depthInches: 912,
    setbacks: { front: 0, rear: 0, left: 0, right: 0 }
  },
  walls: {
    outerInches: 9,
    innerInches: 4.5
  },
  floors: [
    {
      name: "Ground Floor",
      level: 0,
      rooms: [
        { id: "verandah", name: "Front Verandah", type: "porch", x: 9, y: 9, w: 174, h: 96 },
        { id: "living", name: "Living Room", type: "living", x: 9, y: 105, w: 174, h: 192 },
        { id: "kitchen", name: "Kitchen / Dining", type: "kitchen", x: 9, y: 297, w: 174, h: 144 },
        { id: "staircase1", name: "Staircase Passage", type: "passage", x: 9, y: 441, w: 174, h: 96 },
        { id: "bed1", name: "Master Bedroom", type: "bedroom", x: 9, y: 537, w: 174, h: 168 },
        { id: "toilet1", name: "Attached Bath", type: "toilet", x: 9, y: 705, w: 174, h: 84 },
        { id: "rear_yard", name: "Rear Utility Yard", type: "yard", x: 9, y: 789, w: 174, h: 114 }
      ],
      openings: [
        { id: "op1", roomId: "living", type: "door", wall: "north", offsetInches: 60, widthInches: 36 },
        { id: "op2", roomId: "living", type: "window", wall: "west", offsetInches: 36, widthInches: 48 },
        { id: "op3", roomId: "kitchen", type: "door", wall: "north", offsetInches: 24, widthInches: 32 },
        { id: "op4", roomId: "bed1", type: "door", wall: "north", offsetInches: 24, widthInches: 36 },
        { id: "op5", roomId: "bed1", type: "window", wall: "south", offsetInches: 48, widthInches: 48 },
        { id: "op6", roomId: "toilet1", type: "door", wall: "north", offsetInches: 24, widthInches: 30 }
      ]
    },
    {
      name: "First Floor",
      level: 1,
      rooms: [
        { id: "balcony1", name: "Front Balcony", type: "porch", x: 9, y: 9, w: 174, h: 96 },
        { id: "bed2", name: "Bedroom 2", type: "bedroom", x: 9, y: 105, w: 174, h: 180 },
        { id: "lounge", name: "Family Lounge", type: "living", x: 9, y: 285, w: 174, h: 156 },
        { id: "staircase2", name: "Staircase Passage", type: "passage", x: 9, y: 441, w: 174, h: 96 },
        { id: "bed3", name: "Bedroom 3", type: "bedroom", x: 9, y: 537, w: 174, h: 168 },
        { id: "toilet2", name: "Common Bath", type: "toilet", x: 9, y: 705, w: 174, h: 84 },
        { id: "rear_balcony", name: "Rear Terrace", type: "yard", x: 9, y: 789, w: 174, h: 114 }
      ],
      openings: [
        { id: "op7", roomId: "bed2", type: "door", wall: "north", offsetInches: 24, widthInches: 36 },
        { id: "op8", roomId: "bed2", type: "window", wall: "south", offsetInches: 48, widthInches: 48 },
        { id: "op9", roomId: "lounge", type: "door", wall: "north", offsetInches: 24, widthInches: 36 },
        { id: "op10", roomId: "bed3", type: "door", wall: "north", offsetInches: 24, widthInches: 36 },
        { id: "op11", roomId: "bed3", type: "window", wall: "south", offsetInches: 48, widthInches: 48 },
        { id: "op12", roomId: "toilet2", type: "door", wall: "north", offsetInches: 24, widthInches: 30 },
        { id: "op13", roomId: "balcony1", type: "door", wall: "south", offsetInches: 60, widthInches: 36 }
      ]
    }
  ]
};
