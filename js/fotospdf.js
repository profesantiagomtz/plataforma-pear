// Junta varias fotos en un solo PDF (una foto por hoja), directo en el navegador.
// Así el alumno puede mandar varias fotos de su cuaderno y el profe ve un solo archivo.

function cargar(file) {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error(`No pude abrir la foto «${file.name}». Toma la foto otra vez o mándala como JPG.`)); };
    img.src = url;
  });
}

// Achica la foto (máx. 1600 px por lado) y la convierte a JPG.
async function aJpg(file) {
  const img = await cargar(file);
  const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.8));
  if (!blob) throw new Error(`No pude preparar la foto «${file.name}».`);
  return { w, h, bytes: new Uint8Array(await blob.arrayBuffer()) };
}

export async function fotosAPdf(files, nombre = 'evidencia.pdf', onPaso) {
  const fotos = [];
  for (let i = 0; i < files.length; i++) { onPaso?.(i + 1, files.length); fotos.push(await aJpg(files[i])); }
  const enc = new TextEncoder(); const partes = []; const offs = []; let len = 0;
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); len += b.length; };
  const obj = (n, cuerpo) => { offs[n] = len; put(`${n} 0 obj\n`); cuerpo(); put('\nendobj\n'); };
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const n = fotos.length; const kids = fotos.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => put(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`));
  fotos.forEach((f, i) => {
    const pg = 3 + i * 3, ct = pg + 1, im = pg + 2;
    const W = 595, H = Math.round(595 * f.h / f.w); // ancho de hoja carta/A4, alto según la foto
    const s = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    obj(pg, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
    obj(ct, () => put(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`));
    obj(im, () => { put(`<< /Type /XObject /Subtype /Image /Width ${f.w} /Height ${f.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${f.bytes.length} >>\nstream\n`); put(f.bytes); put('\nendstream'); });
  });
  const total = 3 + n * 3; const xref = len;
  put(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++) put(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
  put(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new File(partes, nombre, { type: 'application/pdf' });
}
