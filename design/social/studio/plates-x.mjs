// photos -> x/plates. node plates-x.mjs <folder> <scene...>
import {createRequire} from "node:module"; const sharp=createRequire("D:/Code/shagun/web/package.json")("sharp"); const [,,dir,...scenes]=process.argv;
for (const s of scenes) await sharp(`${dir}/${s}.png`).resize(2400,2049,{fit:"fill"}).jpeg({quality:94,chromaSubsampling:"4:4:4"}).toFile(`D:/Code/shagun/design/social/x/plates/${s}.jpg`);
