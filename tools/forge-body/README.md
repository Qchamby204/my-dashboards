# Forge 3D body

Build-time source for `shared/forge-body.bin.gz`, the muscle body that the heat figure
shows (`shared/forge-body3d.js`).

- `anatomy.mjs`: the shapes. Base volumes blend smoothly; each muscle blends with a
  tight radius so it keeps a soft groove. `MUSCLES` must match `shared/forge-body3d.js`.
- `gen.mjs`: signed distance field, surface nets, projection onto the surface, and a
  muscle label, second label, blend and coverage per vertex. Writes `body.bin`.
- `render.mjs`: a small offline rasteriser for checking the body without WebGL.

```
node gen.mjs 0.009 body.bin
node render.mjs 0,35,90,180 '{"chest":0.8,"glutes":0.5}' preview.png body.bin
gzip -9 -n -c body.bin > ../../shared/forge-body.bin.gz
```
