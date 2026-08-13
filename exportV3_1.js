import fs from 'fs';
import path from 'path';
import { house16x76Model } from './src/house/models/house16x76Model.js';
import { GeometryValidator } from './src/house/validators/geometryValidator.js';

const modelPath = path.resolve('16x76_House_Plan_v3_1.json');
const validationPath = path.resolve('16x76_House_Plan_v3_1.validation.json');

const validationReport = GeometryValidator.validate(house16x76Model);

fs.writeFileSync(modelPath, JSON.stringify(house16x76Model, null, 2), 'utf-8');
console.log(`[EXPORT] Saved Model V3.1 JSON: ${modelPath}`);

fs.writeFileSync(validationPath, JSON.stringify(validationReport, null, 2), 'utf-8');
console.log(`[EXPORT] Saved Validation V3.1 JSON: ${validationPath}`);
