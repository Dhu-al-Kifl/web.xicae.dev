import { n as u } from "./esm-kJLaD_tY.js";
const d = {
	quality: 50,
	qualityAlpha: -1,
	denoiseLevel: 0,
	tileColsLog2: 0,
	tileRowsLog2: 0,
	speed: 6,
	subsample: 1,
	chromaDeltaQ: !1,
	sharpness: 0,
	tune: 0,
	enableSharpYUV: !1,
	bitDepth: 8,
	lossless: !1
};
function o(s, t, e = {}) {
	let a;
	return t && (a = (n, l) => {
		const r = new WebAssembly.Instance(t, n);
		return l(r), r.exports;
	}), s({
		noInitialRun: !0,
		instantiateWasm: a,
		...e
	});
}
let i;
const f = () => typeof process < "u" && process.release && process.release.name === "node", c = () => {
	var s;
	return ((s = globalThis.caches) === null || s === void 0 ? void 0 : s.default) !== void 0;
};
async function p(s, t) {
	let e = s, a = t;
	if (arguments.length === 1 && !(s instanceof WebAssembly.Module) && (e = void 0, a = s), !f() && !c() && await u()) return i = o((await import("./avif_enc_mt-izsvvWXE.js")).default, e, a), i;
	return i = o((await import("./avif_enc-BaIaHJ9_.js")).default, e, a), i;
}
async function b(s, t = {}) {
	i || (i = p());
	const e = {
		...d,
		...t
	};
	if (e.bitDepth !== 8 && e.bitDepth !== 10 && e.bitDepth !== 12) throw new Error("Invalid bit depth. Supported values are 8, 10, or 12.");
	if (!(s.data instanceof Uint16Array) && e.bitDepth !== 8) throw new Error("Invalid image data for bit depth. Must use Uint16Array for bit depths greater than 8.");
	e.lossless && (t.quality !== void 0 && t.quality, t.qualityAlpha !== void 0 && t.qualityAlpha !== 100 && t.qualityAlpha, t.subsample !== void 0 && t.subsample, e.quality = 100, e.qualityAlpha = -1, e.subsample = 3);
	const a = (await i).encode(new Uint8Array(s.data.buffer), s.width, s.height, e);
	if (!a) throw new Error("Encoding error.");
	return a.buffer;
}
export { b as default };
