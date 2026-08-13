import { GeometryValidator } from "../validators/geometryValidator.js";
import { house16x76Model } from "../models/house16x76Model.js";

const result = GeometryValidator.validate(house16x76Model);

console.log("AI-HOUSE 16x76 Renderer");
console.log("-----------------------");
console.log(`Plot: ${GeometryValidator.formatDimension(house16x76Model.plot.widthInches)} x ${GeometryValidator.formatDimension(house16x76Model.plot.depthInches)}`);
console.log(`Geometry valid: ${result.valid}`);

if (result.errors.length > 0) {
    console.error("Errors:");
    for (const error of result.errors) {
        console.error(`- ${error}`);
    }
}

export { house16x76Model, GeometryValidator, result };
