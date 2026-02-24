import { NodeIO } from "@gltf-transform/core";

const io = new NodeIO();

const variants = [
  { out: "ball_white.glb", rgba: [1.0, 1.0, 1.0, 1.0] }, // #FFFFFF
  { out: "ball_gray.glb", rgba: [0.6118, 0.6392, 0.6863, 1.0] }, // #9CA3AF
  { out: "ball_black.glb", rgba: [0.0667, 0.0667, 0.0667, 1.0] }, // #111111
  { out: "ball_red.glb", rgba: [0.9373, 0.2667, 0.2667, 1.0] }, // #EF4444
  { out: "ball_yellow.glb", rgba: [0.9804, 0.8, 0.0824, 1.0] }, // #FACC15
];

const input = "basket_ball.glb";
const materialToTint = "Material.001"; // при желании поменяй на Material.002

for (const v of variants) {
  const doc = await io.read(input);
  const mat = doc
    .getRoot()
    .listMaterials()
    .find((m) => m.getName() === materialToTint);
  if (!mat) throw new Error(`${materialToTint} not found`);
  mat.setBaseColorFactor(v.rgba);
  await io.write(v.out, doc);
  console.log("Saved:", v.out);
}
