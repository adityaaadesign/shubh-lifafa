/* The ledger as a real Excel file, made on the couple's own device. Nothing is uploaded.
   ShagunXlsx.build(gifts, about) -> Uint8Array. An .xlsx is a zip of small XML files; this writes both by hand
   so the page needs no library. Two sheets: Summary (formulas over Gifts) and Gifts. */
export const ShagunXlsx = (() => {
  // Characters XML can't hold are dropped; everything else is escaped. Names are stored as text, never as formulas.
  const x = t => String(t).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "").replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const text = (ref, v, s = 0) => v === "" ? `<c r="${ref}" s="${s}"/>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  const num = (ref, v, s = 0) => `<c r="${ref}" s="${s}"><v>${v}</v></c>`;
  const calc = (ref, f, v, s = 0) => `<c r="${ref}" s="${s}"><f>${x(f)}</f><v>${v}</v></c>`;
  const row = (n, cells, ht) => `<row r="${n}"${ht ? ` ht="${ht}" customHeight="1"` : ""}>${cells.join("")}</row>`;
  // Excel does not grow rows by itself in a file it did not write, and Hindi letters are tall
  const tall = (...t) => 8 + 15 * Math.max(...t.map(([s, w]) => String(s).split("\n").reduce((a, l) => a + Math.max(1, Math.ceil(l.length / w)), 0)));
  const serial = ms => (ms + 5.5 * 3600e3) / 86400e3 + 25569; // Excel's day number, in India's time

  const HEAD = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n`, MAIN = `xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"`;
  const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", PKG = "http://schemas.openxmlformats.org/package/2006";
  // Rupees with Indian commas: 1,52,209
  const LAKH = `[>=10000000]"₹"##\\,##\\,##\\,##0;[>=100000]"₹"##\\,##\\,##0;"₹"##,##0`;
  const styles = `${HEAD}<styleSheet ${MAIN}><numFmts count="2"><numFmt numFmtId="164" formatCode="${x(LAKH)}"/><numFmt numFmtId="165" formatCode="d mmm yyyy, h:mm AM/PM"/></numFmts>
<fonts count="5"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFF7F0E3"/><name val="Arial"/></font><font><b/><sz val="16"/><color rgb="FF1A3D2B"/><name val="Arial"/></font><font><sz val="10"/><color rgb="FF5F564A"/><name val="Arial"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1A3D2B"/></patternFill></fill></fills>
<borders count="3"><border><left/><right/><top/><bottom/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFDDD0B5"/></bottom></border><border><left/><right/><top style="thin"><color rgb="FF1A3D2B"/></top><bottom style="double"><color rgb="FF1A3D2B"/></bottom></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="11">${[
    `numFmtId="0" fontId="0" borderId="0"`,                                    // 0 plain
    `numFmtId="0" fontId="3" borderId="0"`,                                    // 1 title
    `numFmtId="0" fontId="4" borderId="0"`,                                    // 2 small note
    `numFmtId="0" fontId="2" fillId="2" borderId="0" H`,                       // 3 heading
    `numFmtId="0" fontId="2" fillId="2" borderId="0" R`,                       // 4 heading, right
    `numFmtId="0" fontId="0" borderId="1" W`,                                  // 5 text
    `numFmtId="164" fontId="0" borderId="1" T`,                                // 6 rupees
    `numFmtId="165" fontId="0" borderId="1" L`,                                // 7 date
    `numFmtId="3" fontId="0" borderId="1" T`,                                  // 8 count
    `numFmtId="164" fontId="1" borderId="2" C`,                                  // 9 total rupees
    `numFmtId="9" fontId="0" borderId="1" T`,                                  // 10 percent
  ].map(s => { const al = { R: `horizontal="right" vertical="center"`, C: `vertical="center"`, W: `horizontal="left" vertical="center" wrapText="1" indent="1"`, T: `vertical="center"`, L: `horizontal="left" vertical="center" indent="1"`, H: `horizontal="left" vertical="center" indent="1"` }[s.slice(-1)]; const b = al ? s.slice(0, -2) : s; return `<xf ${b.includes("fillId") ? b : b.replace("borderId", `fillId="0" borderId`)} xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"${al ? ` applyAlignment="1"><alignment ${al}/></xf>` : "/>"}`; }).join("")}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

  function build(gifts, about) {
    const bank = g => g.how === "cash" ? "" : g.bank === null ? "To check" : g.bank ? "Yes" : "Not there";
    const last = gifts.length + 1;
    const giftSheet = `${HEAD}<worksheet ${MAIN}><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>
<cols>${[34, 14, 9, 24, 44, 15, 20].map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>
${row(1, ["From", "Amount", "How", "When", "Blessing", "In your bank", "Added by"].map((h, i) => text("ABCDEFG"[i] + 1, h, i === 1 ? 4 : 3)), 22)}
${gifts.map((g, i) => { const r = i + 2; return row(r, [text("A" + r, g.from || "No name on it", 5), num("B" + r, g.amt, 6), text("C" + r, g.how === "cash" ? "Cash" : "UPI", 5), num("D" + r, serial(Date.parse(g.at)), 7), text("E" + r, g.bless, 5), text("F" + r, bank(g), 5), text("G" + r, g.how === "upi" ? "" : g.by === "you" ? about.names : g.by || "", 5)], tall([g.from, 28], [g.bless, 38])); }).join("\n")}
</sheetData><autoFilter ref="A1:G${last}"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;

    const pick = (h, b) => gifts.filter(g => (h === "Cash" ? "cash" : "upi") === g.how && (b === null || bank(g) === b));
    const add = l => l.reduce((a, g) => a + g.amt, 0);
    const line = (r, label, h, b) => { const c = `Gifts!$C:$C,"${h}"${b === null ? "" : `,Gifts!$F:$F,"${b}"`}`, l = pick(h, b); return row(r, [text("A" + r, label, 5), calc("B" + r, `COUNTIFS(${c})`, l.length, 8), calc("C" + r, `SUMIFS(Gifts!$B:$B,${c})`, add(l), 6)], 23); };
    const total = add(gifts.filter(g => g.bank !== false));
    const summary = `${HEAD}<worksheet ${MAIN}><sheetViews><sheetView tabSelected="1" workbookViewId="0" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="1" width="38" customWidth="1"/><col min="2" max="2" width="10" customWidth="1"/><col min="3" max="3" width="18" customWidth="1"/></cols><sheetData>
${row(1, [text("A1", `${about.names}: shagun`, 1)], 26)}
${row(2, [text("A2", `Wedding on ${about.date}. Downloaded on ${about.today}.`, 2)])}
${row(4, [text("A4", "", 3), text("B4", "Gifts", 4), text("C4", "Amount", 4)], 22)}
${line(5, "UPI, in your bank", "UPI", "Yes")}
${line(6, "UPI, still to check", "UPI", "To check")}
${line(7, "Cash", "Cash", null)}
${row(8, [text("A8", "Total", 9), `<c r="B8" s="9"/>`, calc("C8", "SUM(C5:C7)", total, 9)], 24)}
${line(10, "UPI, not in your bank (not counted)", "UPI", "Not there")}
${about.goal ? `${row(12, [text("A12", "Goal: " + about.goal.name, 5), text("B12", "", 5), num("C12", about.goal.amount, 6)], 23)}
${row(13, [text("A13", "Reached so far", 5), text("B13", "", 5), calc("C13", "IF(C12>0,C8/C12,0)", total / about.goal.amount, 10)], 23)}` : ""}
${row(15, [text("A15", "These numbers add up the Gifts sheet. Change a gift there and they follow.", 2)])}
${row(16, [text("A16", "UPI gifts are what guests told us. Your bank statement is the final word.", 2)])}
</sheetData><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait"/></worksheet>`;

    return zip({
      "[Content_Types].xml": `${HEAD}<Types xmlns="${PKG}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${[1, 2].map(n => `<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
      "_rels/.rels": `${HEAD}<Relationships xmlns="${PKG}/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      "xl/workbook.xml": `${HEAD}<workbook ${MAIN} xmlns:r="${REL}"><sheets><sheet name="Summary" sheetId="1" r:id="rId1"/><sheet name="Gifts" sheetId="2" r:id="rId2"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="1" hidden="1">Gifts!$A$1:$G$${last}</definedName><definedName name="_xlnm.Print_Titles" localSheetId="1">Gifts!$1:$1</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
      "xl/_rels/workbook.xml.rels": `${HEAD}<Relationships xmlns="${PKG}/relationships"><Relationship Id="rId1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${REL}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${REL}/styles" Target="styles.xml"/></Relationships>`,
      "xl/styles.xml": styles, "xl/worksheets/sheet1.xml": summary, "xl/worksheets/sheet2.xml": giftSheet,
    });
  }

  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(files) { // stored, not compressed: 640 gifts is still a small file
    const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
    const head = (sig, size, fill) => { const v = new DataView(new ArrayBuffer(size)); v.setUint32(0, sig, true); fill(v); return new Uint8Array(v.buffer); };
    const DAY = 33; // 1 January 1980, the zip format's first day
    for (const [name, body] of Object.entries(files)) {
      const n = enc.encode(name), b = enc.encode(body), sum = crc(b), start = at;
      const common = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, DAY, true); v.setUint32(o + 10, sum, true); v.setUint32(o + 14, b.length, true); v.setUint32(o + 18, b.length, true); v.setUint16(o + 22, n.length, true); };
      parts.push(head(0x04034b50, 30, v => common(v, 4)), n, b); at += 30 + n.length + b.length;
      dir.push(head(0x02014b50, 46, v => { v.setUint16(4, 20, true); common(v, 6); v.setUint32(42, start, true); }), n);
    }
    const dirSize = dir.reduce((a, p) => a + p.length, 0), count = Object.keys(files).length;
    const all = [...parts, ...dir, head(0x06054b50, 22, v => { v.setUint16(8, count, true); v.setUint16(10, count, true); v.setUint32(12, dirSize, true); v.setUint32(16, at, true); })];
    const out = new Uint8Array(all.reduce((a, p) => a + p.length, 0)); let o = 0; all.forEach(p => { out.set(p, o); o += p.length; });
    return out;
  }
  return { build };
})();
