/* ============================================================
   utils.js
   Shared configuration, helpers, and CORE ALGORITHMS reused by
   image-codec.js, audio-codec.js, and video-codec.js.

   Keeping the algorithms here (instead of copy-pasted in every
   tab file) means image compression/steganography and the video
   frame compression/steganography are guaranteed to behave
   IDENTICALLY, since video frames are just images internally.
============================================================ */

const CODEC_CONFIG = {
  // Longest side an uploaded image (or a captured video frame) is allowed
  // to keep, in pixels. Larger sources are downscaled ONLY for browser
  // performance reasons (RLE/quantization run pixel-by-pixel in plain JS).
  MAX_IMAGE_DIM: 1400,
  MAX_VIDEO_FRAME_DIM: 480,
  VIDEO_FRAME_COUNT: 6,
  VIDEO_FRAME_HOLD_MS: 700 // how long each compressed frame is held when assembling the result video
};

/* ---------------------------------------------------------
   Formatting helpers
--------------------------------------------------------- */
function fmtBytes(n) {
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(2) + " KB";
  return (n / 1024 / 1024).toFixed(2) + " MB";
}

function setStats(el, pairs) {
  el.innerHTML = pairs.map(p => `<span class="k">${p[0]}</span><span class="v">${p[1]}</span>`).join("");
}

/* ---------------------------------------------------------
   Keep aspect ratio while capping the longest side to maxDim.
   Fixes the earlier bug where images were hard-capped to a
   small fixed width (320px), making results look "shrunk"
   regardless of the source photo's real resolution.
--------------------------------------------------------- */
function computeScaledDims(naturalW, naturalH, maxDim) {
  const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH));
  return {
    w: Math.max(1, Math.round(naturalW * scale)),
    h: Math.max(1, Math.round(naturalH * scale))
  };
}

/* ---------------------------------------------------------
   Bitstream marquee (purely decorative signature element)
--------------------------------------------------------- */
function initBitstreamMarquee() {
  let bits = "";
  for (let i = 0; i < 400; i++) bits += Math.random() < 0.5 ? "0" : "1";
  const el = document.getElementById("bitstreamText");
  if (el) el.textContent = bits + " · " + bits;
}

/* ---------------------------------------------------------
   Text <-> bit helpers, used by every LSB steganography routine
   (image pixels, video frame pixels, audio samples).
   Layout: [32-bit message length header][message bytes as UTF-8]
--------------------------------------------------------- */
function textToBits(str) {
  const bytes = new TextEncoder().encode(str);
  const bits = [];
  for (let b = 31; b >= 0; b--) bits.push((bytes.length >> b) & 1);
  for (const byte of bytes) {
    for (let b = 7; b >= 0; b--) bits.push((byte >> b) & 1);
  }
  return bits;
}

function bitsToText(bits) {
  let len = 0;
  for (let i = 0; i < 32; i++) len = (len << 1) | bits[i];
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[32 + i * 8 + b];
    bytes[i] = byte;
  }
  return new TextDecoder().decode(bytes);
}

/* ---------------------------------------------------------
   IMAGE COMPRESSION — step 1: color quantization (lossy)
   Rounds every RGB channel down to `bits` bits of precision.
--------------------------------------------------------- */
function quantizeImageData(imgData, bits) {
  const levels = Math.pow(2, bits);
  const step = 256 / levels;
  const d = imgData.data;
  const out = new Uint8ClampedArray(d.length);
  for (let i = 0; i < d.length; i += 4) {
    out[i] = Math.min(255, Math.round(d[i] / step) * step);
    out[i + 1] = Math.min(255, Math.round(d[i + 1] / step) * step);
    out[i + 2] = Math.min(255, Math.round(d[i + 2] / step) * step);
    out[i + 3] = d[i + 3];
  }
  return out;
}

/* ---------------------------------------------------------
   IMAGE COMPRESSION — step 2: Run-Length Encoding (lossless
   with respect to the quantized data). Encodes the byte stream
   as (value, runLength) pairs, runLength capped at 255.
--------------------------------------------------------- */
function rleEncode(bytes) {
  const out = [];
  let i = 0;
  while (i < bytes.length) {
    const v = bytes[i];
    let run = 1;
    while (i + run < bytes.length && bytes[i + run] === v && run < 255) run++;
    out.push(v, run);
    i += run;
  }
  return new Uint8Array(out);
}

function rleDecode(encoded, expectedLength) {
  const out = new Uint8ClampedArray(expectedLength);
  let p = 0;
  for (let i = 0; i < encoded.length; i += 2) {
    const v = encoded[i], run = encoded[i + 1];
    for (let k = 0; k < run; k++) out[p++] = v;
  }
  return out;
}

/* ---------------------------------------------------------
   LSB STEGANOGRAPHY on RGBA pixel arrays (used for images AND
   video frames — a frame is just an ImageData object too).
   Only the Red channel's least significant bit is modified.
--------------------------------------------------------- */
function embedLSB(imgData, message) {
  const bits = textToBits(message);
  const d = imgData.data;
  const capacity = d.length / 4;
  if (bits.length > capacity) {
    throw new Error("Pesan terlalu panjang untuk kapasitas media ini (maks " + Math.floor(capacity / 8 - 4) + " karakter).");
  }
  const out = new Uint8ClampedArray(d);
  for (let i = 0; i < bits.length; i++) {
    const idx = i * 4; // Red channel of pixel i
    out[idx] = (out[idx] & 0xFE) | bits[i];
  }
  return out;
}

function extractLSB(imgData) {
  const d = imgData.data;
  const headerBits = [];
  for (let i = 0; i < 32; i++) headerBits.push(d[i * 4] & 1);
  let len = 0;
  for (let i = 0; i < 32; i++) len = (len << 1) | headerBits[i];
  if (len < 0 || len > d.length / 4) {
    throw new Error("Tidak ditemukan pesan valid pada media ini.");
  }
  const totalBits = 32 + len * 8;
  const bits = [];
  for (let i = 0; i < totalBits; i++) bits.push(d[i * 4] & 1);
  return bitsToText(bits);
}
