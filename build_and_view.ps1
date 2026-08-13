Set-Location "C:\Users\DELL\ai-house"

Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "AI-HOUSE — GENERATING JSON & CANVAS VISUALIZER" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# 1. Ensure exportV3_2.js exists
$exporterContent = @'
import fs from 'fs';
import path from 'path';
import { house16x76Model } from './src/house/models/house16x76Model_v3_2.js';
import { GeometryValidatorV3_2 } from './src/house/validators/geometryValidatorV3_2.js';

const modelPath = path.resolve('16x76_House_Plan_v3_2.json');
const validationPath = path.resolve('16x76_House_Plan_v3_2.validation.json');

const validationReport = GeometryValidatorV3_2.validate(house16x76Model);

fs.writeFileSync(modelPath, JSON.stringify(house16x76Model, null, 2), 'utf-8');
fs.writeFileSync(validationPath, JSON.stringify(validationReport, null, 2), 'utf-8');
console.log(`[EXPORTER] Model V3.2 JSON saved successfully.`);
'@
Set-Content -Path "exportV3_2.js" -Value $exporterContent -Encoding UTF8

# 2. Run Exporter to create 16x76_House_Plan_v3_2.json
Write-Host "`n[1] RUNNING MODEL EXPORTER..." -ForegroundColor Yellow
node ".\exportV3_2.js"

if (-not (Test-Path ".\16x76_House_Plan_v3_2.json")) {
    Write-Host "ERROR: 16x76_House_Plan_v3_2.json was not created!" -ForegroundColor Red
    exit 1
}
Write-Host "PASS: 16x76_House_Plan_v3_2.json ready." -ForegroundColor Green

# 3. Create Canvas Renderer JS
$canvasContent = @'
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
    body { font-family: sans-serif; background: #1e1e2e; color: #cdd6f4; margin: 20px; text-align: center; }
    h1 { margin-bottom: 5px; }
    p { color: #a6adc8; font-size: 14px; }
    #canvas-container { display: flex; justify-content: center; margin-top: 20px; }
    canvas { background: #11111b; border: 2px solid #45475a; border-radius: 8px; }
  </style>
</head>
<body>
  <h1>AI-HOUSE — 16' × 76' FLOOR PLAN (V3.2.1)</h1>
  <p>Plot Boundary: 16 ft Wide × 76 ft Deep</p>
  <div id="canvas-container">
    <canvas id="floorCanvas" width="500" height="1200"></canvas>
  </div>

  <script>
    const data = ${JSON.stringify(houseData)};
    const canvas = document.getElementById('floorCanvas');
    const ctx = canvas.getContext('2d');

    const scale = 14;
    const offsetX = 130;
    const offsetY = 50;

    // Draw Plot Boundary
    ctx.strokeStyle = '#f38ba8';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(offsetX, offsetY, 16 * scale, 76 * scale);
    ctx.setLineDash([]);

    ctx.fillStyle = '#f38ba8';
    ctx.font = '12px monospace';
    ctx.fillText("16' Plot Boundary", offsetX + 10, offsetY - 10);

    // Draw Rooms
    if (data.floors) {
      data.floors.forEach(floor => {
        if (floor.rooms) {
          floor.rooms.forEach(room => {
            const rx = offsetX + (room.x || 0) * scale;
            const ry = offsetY + (room.y || 0) * scale;
            const rw = (room.width || room.w) * scale;
            const rh = (room.length || room.l || room.height) * scale;

            ctx.fillStyle = 'rgba(137, 180, 250, 0.15)';
            ctx.strokeStyle = '#89b4fa';
            ctx.lineWidth = 2;
            ctx.fillRect(rx, ry, rw, rh);
            ctx.strokeRect(rx, ry, rw, rh);

            ctx.fillStyle = '#cdd6f4';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText(room.name || room.id, rx + 8, ry + 18);
          });
        }
      });
    }
  </script>
</body>
</html>`;

fs.writeFileSync('house_plan_v3_2.html', htmlContent, 'utf-8');
console.log('[RENDERER] house_plan_v3_2.html generated successfully.');
'@
Set-Content -Path "generate_canvas_v3_2.js" -Value $canvasContent -Encoding UTF8

# 4. Generate HTML and Open
Write-Host "`n[2] GENERATING HTML VISUALIZER..." -ForegroundColor Yellow
node ".\generate_canvas_v3_2.js"

if (Test-Path ".\house_plan_v3_2.html") {
    Write-Host "PASS: Opening house_plan_v3_2.html in browser..." -ForegroundColor Green
    Invoke-Item ".\house_plan_v3_2.html"
} else {
    Write-Host "ERROR: house_plan_v3_2.html generation failed." -ForegroundColor Red
}