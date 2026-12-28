// Shrinks a chosen photo to a full-size and a small version before it is uploaded.
const MAX = 20 * 1024 * 1024;
async function render(bmp, size) {
  const k = Math.min(1, size / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height);
  const get = (t) => new Promise((r) => c.toBlob(r, t, 0.84)); let b = await get('image/webp');
  if (b?.type !== 'image/webp') b = await get('image/jpeg'); // Safari cannot write WebP
  return b;
}
const b64 = async (blob) => { const a = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
export async function prepare(file, folder, name) {
  if (file.size > MAX) throw new Error(`${file.name} is larger than 20 MB. Choose a smaller photo.`);
  let bmp; try { bmp = await createImageBitmap(file); } catch { throw new Error(`${file.name} could not be opened. Use a JPG, PNG or WebP photo.`); }
  let full,small;
  try { if(bmp.width*bmp.height>64000000)throw Error('Choose a photo below 64 megapixels.');
    full=await render(bmp,folder==='banners'?1800:1200);small=await render(bmp,520);
    if(!full||!small)throw Error('Photo conversion failed. Please choose a different image.');
  } finally {bmp.close()}
  const ext = full.type === 'image/webp' ? 'webp' : 'jpg', stem = `images/${folder}/${name}-${crypto.randomUUID().slice(0, 8)}`;
  return { path: `${stem}.${ext}`, preview: URL.createObjectURL(small), files: [{ path: `${stem}.${ext}`, base64: await b64(full) }, { path: `${stem}-s.${ext}`, base64: await b64(small) }] };
}
