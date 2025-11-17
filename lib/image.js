import { createCanvas, loadImage } from "canvas";
import { bmvbhash } from "blockhash-core";

// quick 64-bit dHash from ImageData (grayscale downsample + gradient)
function dhash64(imageData) {
  const W = 9, H = 8; // 8x8 diffs -> 64-bit
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");
  // draw nearest-neighbor scaled grayscale
  const tmp = createCanvas(imageData.width, imageData.height);
  tmp.getContext("2d").putImageData(imageData, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, 0, 0, W, H);

  const { data } = ctx.getImageData(0, 0, W, H);
  // compute luminance per pixel
  const lum = [];
  for (let i = 0; i < data.length; i += 4) {
    lum.push(0.2126*data[i] + 0.7152*data[i+1] + 0.0722*data[i+2]);
  }
  // horizontal diffs (per row 8 values)
  let bits = "";
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W-1; x++) {
      const a = lum[y*W + x], b = lum[y*W + x + 1];
      bits += (a < b) ? "1" : "0";
    }
  }
  return bits; // length 64
}

// binarize, compute features, return ImageData + auxiliary buffers
export async function preprocessAndDescribe(buffer, outW = 256, outH = 64) {
  const img = await loadImage(buffer);
  const canvas = createCanvas(outW, outH);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, outW, outH);

  let id = ctx.getImageData(0, 0, outW, outH);
  const data = id.data;

  // grayscale + global threshold (Otsu-ish approximation using fixed 128 fallback)
  // quick grayscale:
  let hist = new Array(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const g = ((data[i] + data[i+1] + data[i+2]) / 3) | 0;
    data[i] = data[i+1] = data[i+2] = g;
    hist[g]++;
  }
  // compute simple threshold: mean of peaks (fallback to 128)
  // (kept simple/fast for server; you can swap with real Otsu later)
  let total = outW*outH, sum = 0;
  for (let i=0;i<256;i++) sum += i*hist[i];
  let sumB=0, wB=0, wF=0, varMax=0, threshold=128;
  for (let t=0;t<256;t++){
    wB += hist[t];
    if (wB === 0) continue;
    wF = total - wB; if (wF === 0) break;
    sumB += t*hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const varBetween = wB * wF * (mB - mF) * (mB - mF);
    if (varBetween > varMax) { varMax = varBetween; threshold = t; }
  }

  // apply threshold + simple opening (1px) to remove specks
  const bin = new Uint8ClampedArray(outW*outH); // 0/255
  for (let i=0,p=0;i<data.length;i+=4,p++){
    const v = data[i] > threshold ? 255 : 0;
    bin[p] = v;
    data[i] = data[i+1] = data[i+2] = v;
  }
  // write back
  ctx.putImageData(id, 0, 0);

  // compute features: black ratio, bbox, centroid
  let minX=outW, minY=outH, maxX=0, maxY=0, black=0, sx=0, sy=0;
  for (let y=0,p=0;y<outH;y++){
    for (let x=0;x<outW;x++,p++){
      if (bin[p]===0){ // black ink
        black++;
        if (x<minX) minX=x; if (y<minY) minY=y;
        if (x>maxX) maxX=x; if (y>maxY) maxY=y;
        sx += x; sy += y;
      }
    }
  }
  const blackRatio = black / (outW*outH);
  if (black === 0) { // degenerate safeguard
    minX=minY=0; maxX=maxY=0; sx=0; sy=0;
  }
  const bboxW = Math.max(1, maxX-minX+1);
  const bboxH = Math.max(1, maxY-minY+1);
  const bboxArea = bboxW * bboxH;
  const centroidX = black ? (sx/black)/outW : 0.5;
  const centroidY = black ? (sy/black)/outH : 0.5;

  // hashes
  const imageData = ctx.getImageData(0,0,outW,outH);
  const bmvb16 = bmvbhash(imageData, 16); // 256 bits string
  const bmvb8  = bmvbhash(imageData, 8);  // 64 bits string
  const dhash  = dhash64(imageData);      // 64 bits string

  return {
    imageData, // binarized ImageData
    binPngBuffer: canvas.toBuffer("image/png"),
    hashes: { bmvb16, bmvb8, dhash },
    features: {
      width: outW,
      height: outH,
      aspect: outW/outH,
      blackRatio,
      bboxArea,
      centroidX,
      centroidY,
    }
  };
}

// hamming distance for equal-length bit strings
export function hamming(a, b) {
  let d = 0;
  for (let i=0;i<a.length;i++) if (a[i] !== b[i]) d++;
  return d;
}

// cosine similarity for numeric feature vectors
export function cosineSim(a, b) {
  let num=0, da=0, db=0;
  for (let i=0;i<a.length;i++){
    num += a[i]*b[i]; da += a[i]*a[i]; db += b[i]*b[i];
  }
  return num / (Math.sqrt(da)*Math.sqrt(db) || 1);
}

// pack features in fixed vector
export function toVec(f) {
  return [
    f.aspect,
    f.blackRatio,
    f.bboxArea / (f.width*f.height),
    f.centroidX,
    f.centroidY
  ];
}
