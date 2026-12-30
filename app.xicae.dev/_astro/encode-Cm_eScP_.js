import { t as c } from "./esm-kJLaD_tY.js";
const p = {
	quality: 75,
	target_size: 0,
	target_PSNR: 0,
	method: 4,
	sns_strength: 50,
	filter_strength: 60,
	filter_sharpness: 0,
	filter_type: 1,
	partitions: 0,
	segments: 4,
	pass: 1,
	show_compressed: 0,
	preprocessing: 0,
	autofilter: 0,
	partition_limit: 0,
	alpha_compression: 1,
	alpha_filtering: 1,
	alpha_quality: 100,
	lossless: 0,
	exact: 0,
	image_hint: 0,
	emulate_jpeg_size: 0,
	thread_level: 0,
	low_memory: 0,
	near_lossless: 100,
	use_delta_palette: 0,
	use_sharp_yuv: 0
};
function l(t, i, n = {}) {
	let e;
	return i && (e = (r, a) => {
		const o = new WebAssembly.Instance(i, r);
		return a(o), o.exports;
	}), t({
		noInitialRun: !0,
		instantiateWasm: e,
		...n
	});
}
let s;
async function u(t, i) {
	let n = t, e = i;
	if (arguments.length === 1 && !(t instanceof WebAssembly.Module) && (n = void 0, e = t), await c()) return s = l((await import("./webp_enc_simd-1pVWxjnl.js")).default, n, e), s;
	return s = l((await import("./webp_enc-CARmqFQk.js")).default, n, e), s;
}
async function f(t, i = {}) {
	s || (s = u());
	const n = {
		...p,
		...i
	}, e = (await s).encode(t.data, t.width, t.height, n);
	if (!e) throw new Error("Encoding error.");
	return e.buffer;
}
export { f as default };
