export default async function handler(req, res) {
  const mod = await import("../../server/index.js");
  const app = mod.default;
  return app(req, res);
}
