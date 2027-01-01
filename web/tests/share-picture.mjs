/* Makes public/share.jpg, the picture WhatsApp, LinkedIn and X show for a link. Needs the site running: node tests/share-picture.mjs [address] */
import { chromium } from "playwright-core"; import sharp from "sharp";
const S = process.argv[2] ?? "http://localhost:5191", b = await chromium.launch({ channel: "chrome" }), p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await p.goto(S + "/nothing"); await p.evaluate(() => {
  document.body.innerHTML = `<style>
    body{margin:0;overflow:hidden} .s{position:relative;width:1200px;height:630px;overflow:hidden;background:radial-gradient(circle at 50% 30%,#1F6456,#164A3E 55%,#0E3129);color:#F7F1E5;text-align:center}
    .s .gold{position:absolute;left:50%;top:-330px;width:1100px;translate:-50% 0;opacity:.16} .s .pocket{position:absolute;left:0;bottom:0;width:1200px;height:253px} .s .seal{position:absolute;left:50%;top:424px;width:140px;translate:-50% 0;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}
    .s h1{position:relative;margin:0;padding-top:92px;font:400 84px/1.06 var(--font-display);letter-spacing:-.01em} .s p{position:relative;margin:0;padding-top:44px;font:400 34px/1.3 var(--font-display);color:#E2C27A} .s p+h1{padding-top:16px}
  </style><div class="s"><img class="gold" src="/art/looks/n-gold.webp"><p><span lang="hi">शुभ लिफ़ाफ़ा</span>&nbsp; Shubh Lifafa</p><h1>A little from everyone,<br>all for you two</h1><svg class="pocket" viewBox="0 0 360 76"><clipPath id="c"><path d="M0 12C70 16 130 22 180 36C230 22 290 16 360 12V76H0Z"/></clipPath><image href="/art/looks/a-pocket.webp" y="2" width="360" height="76" preserveAspectRatio="xMidYMid slice" clip-path="url(#c)"/><path d="M0 12C70 16 130 22 180 36C230 22 290 16 360 12" fill="none" stroke="#E2C27A" stroke-width="1"/></svg><img class="seal" src="/art/looks/g-seal.webp"></div>`;
}); await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); }); await p.waitForTimeout(400);
await sharp(await p.screenshot()).resize(1200, 630).jpeg({ quality: 84, mozjpeg: true }).toFile("public/share.jpg"); await b.close();
