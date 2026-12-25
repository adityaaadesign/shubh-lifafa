/* Puts many pictures on one sheet: node tests/sheet.mjs out.png height a.png b.png … */
import sharp from "sharp"; const [out, h, ...f] = process.argv.slice(2), H = +h;
const im = await Promise.all(f.map(async x => { const b = await sharp(x).resize({ height: H }).png().toBuffer(); return { b, w: (await sharp(b).metadata()).width }; }));
let x = 0; const at = im.map(i => { const c = { input: i.b, left: x, top: 0 }; x += i.w + 12; return c; }); await sharp({ create: { width: x, height: H, channels: 3, background: "#888" } }).composite(at).png().toFile(out);
