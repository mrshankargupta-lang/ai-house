import fs from 'fs';
import path from 'path';

const modelPath = path.resolve('16x76_House_Plan_v3_2.json');
const houseData = JSON.parse(fs.readFileSync(modelPath, 'utf-8'));

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>16x76 House Plan V3.2 Visualizer</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #181825; color: #cdd6f4; margin: 20px; text-align: center; }
    h1 { color: #89b4fa; margin-bottom: 5px; }
    p { color: #a6adc8; margin-bottom: 25px; }
    #canvas-container { display: flex; justify-content: center; gap: 40px; flex-wrap: wrap; }
    .card { background: #1e1e2e; padding: 20px; border-radius: 12px; border: 1px solid #45475a; box-shadow: 0 4px 12px rgba(0,0,0,0.4); }
    h2 { color: #f9e2af; font-size: 18px; margin-top: 0; margin-bottom: 15px; }
    canvas { background: #11111b; border: 2px solid #585b70; border-radius: 8px; }
  </style>
</head>
<body>
  <h1>AI-HOUSE — 16' × 76' FLOOR PLAN (V3.2.1)</h1>
  <p>Plot Boundary: 16 ft Wide × 76 ft Deep (192" × 912") | Scale: 1 ft = 12 px</p>
  <div id="canvas-container"></div>

  <script>
    const data = ${JSON.stringify(houseData)};
    const container = document.getElementById('canvas-container');

    const scale = 1; // 1 inch = 1 px (12 px per foot)
    const padding = 40;

    data.floors.forEach((floor) => {
      const card = document.createElement('div');
      card.className = 'card';
      
      const title = document.createElement('h2');
      title.innerText = floor.name;
      card.appendChild(title);

      const canvas = document.createElement('canvas');
      canvas.width = (192 * scale) + (padding * 2);
      canvas.height = (912 * scale) + (padding * 2);
      const ctx = canvas.getContext('2d');

      const ox = padding;
      const oy = padding;

      // Draw Plot Border
      ctx.strokeStyle = '#f38ba8';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(ox, oy, 192 * scale, 912 * scale);
      ctx.setLineDash([]);

      // Draw Rooms
      floor.rooms.forEach(room => {
        const rx = ox + (room.x * scale);
        const ry = oy + (room.y * scale);
        const rw = room.w * scale;
        const rh = room.h * scale;

        ctx.fillStyle = room.type === 'bedroom' ? 'rgba(166, 227, 161, 0.15)' :
                        room.type === 'living' ? 'rgba(137, 180, 250, 0.15)' :
                        room.type === 'kitchen' ? 'rgba(250, 179, 135, 0.15)' :
                        room.type === 'toilet' ? 'rgba(249, 226, 175, 0.15)' : 'rgba(203, 166, 247, 0.15)';
        
        ctx.strokeStyle = '#89b4fa';
        ctx.lineWidth = 2;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeRect(rx, ry, rw, rh);

        ctx.fillStyle = '#cdd6f4';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(room.name, rx + 8, ry + 18);

        ctx.fillStyle = '#a6adc8';
        ctx.font = '10px monospace';
        const wFt = (room.w / 12).toFixed(1);
        const hFt = (room.h / 12).toFixed(1);
        ctx.fillText(\`\${wFt}' × \${hFt}'\`, rx + 8, ry + 32);
      });

      // Draw Openings
      if (floor.openings) {
        floor.openings.forEach(op => {
          const room = floor.rooms.find(r => r.id === op.roomId);
          if (!room) return;

          ctx.strokeStyle = op.type === 'door' ? '#f38ba8' : '#89dceb';
          ctx.lineWidth = 5;

          let px1 = 0, py1 = 0, px2 = 0, py2 = 0;
          if (op.wall === 'north') {
            px1 = ox + (room.x + op.offsetInches) * scale;
            py1 = oy + room.y * scale;
            px2 = px1 + (op.widthInches * scale);
            py2 = py1;
          } else if (op.wall === 'south') {
            px1 = ox + (room.x + op.offsetInches) * scale;
            py1 = oy + (room.y + room.h) * scale;
            px2 = px1 + (op.widthInches * scale);
            py2 = py1;
          } else if (op.wall === 'west') {
            px1 = ox + room.x * scale;
            py1 = oy + (room.y + op.offsetInches) * scale;
            px2 = px1;
            py2 = py1 + (op.widthInches * scale);
          } else if (op.wall === 'east') {
            px1 = ox + (room.x + room.w) * scale;
            py1 = oy + (room.y + op.offsetInches) * scale;
            px2 = px1;
            py2 = py1 + (op.widthInches * scale);
          }

          ctx.beginPath();
          ctx.moveTo(px1, py1);
          ctx.lineTo(px2, py2);
          ctx.stroke();
        });
      }

      card.appendChild(canvas);
      container.appendChild(card);
    });
  </script>
</body>
</html>`;

fs.writeFileSync('house_plan_v3_2.html', htmlContent, 'utf-8');
console.log('[RENDERER] Generated house_plan_v3_2.html');
