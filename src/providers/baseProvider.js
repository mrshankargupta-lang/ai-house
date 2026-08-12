export class BaseProvider {
  constructor(name) { this.name = name; }
  async isAvailable() { throw new Error("isAvailable() not implemented"); }
  async generate() { throw new Error("generate() not implemented"); }
}
