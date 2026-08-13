import fs from 'fs';
import path from 'path';
import { house16x76Model } from './src/house/models/house16x76Model_v3_2.js';
import { GeometryValidatorV3_2 } from './src/house/validators/geometryValidatorV3_2.js';

const modelPath = path.resolve('16x76_House_Plan_v3_2.json');
const validationPath = path.resolve('16x76_House_Plan_v3_2.validation.json');

const validationReport = GeometryValidatorV3_2.validate(house16x76Model);

fs.writeFileSync(modelPath, JSON.stringify(house16x76Model, null, 2), 'utf-8');
fs.writeFileSync(validationPath, JSON.stringify(validationReport, null, 2), 'utf-8');
console.log(`[EXPORTER] Model V3.2 JSON saved to: ${modelPath}`);
console.log(`[EXPORTER] Validation V3.2 JSON saved to: ${validationPath}`);
