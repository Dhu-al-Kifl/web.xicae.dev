let o;
const w = typeof TextDecoder < "u" ? new TextDecoder("utf-8", {
	ignoreBOM: !0,
	fatal: !0
}) : { decode: () => {
	throw Error("TextDecoder not available");
} };
typeof TextDecoder < "u" && w.decode();
let s = null;
function b() {
	return (s === null || s.byteLength === 0) && (s = new Uint8Array(o.memory.buffer)), s;
}
function v(e, t) {
	return e = e >>> 0, w.decode(b().subarray(e, e + t));
}
let g = 0;
function y(e, t) {
	const n = t(e.length * 1, 1) >>> 0;
	return b().set(e, n / 1), g = e.length, n;
}
let c = null;
function d() {
	return (c === null || c.byteLength === 0) && (c = new Int32Array(o.memory.buffer)), c;
}
function m(e, t) {
	return e = e >>> 0, b().subarray(e / 1, e / 1 + t);
}
function x(e, t, n, i) {
	try {
		const a = o.__wbindgen_add_to_stack_pointer(-16), u = y(e, o.__wbindgen_malloc), r = g;
		o.optimise(a, u, r, t, n, i);
		var l = d()[a / 4 + 0], f = d()[a / 4 + 1], _ = m(l, f).slice();
		return o.__wbindgen_free(l, f * 1, 1), _;
	} finally {
		o.__wbindgen_add_to_stack_pointer(16);
	}
}
function D(e, t, n, i, l, f) {
	try {
		const r = o.__wbindgen_add_to_stack_pointer(-16), h = y(e, o.__wbindgen_malloc), p = g;
		o.optimise_raw(r, h, p, t, n, i, l, f);
		var _ = d()[r / 4 + 0], a = d()[r / 4 + 1], u = m(_, a).slice();
		return o.__wbindgen_free(_, a * 1, 1), u;
	} finally {
		o.__wbindgen_add_to_stack_pointer(16);
	}
}
async function T(e, t) {
	if (typeof Response == "function" && e instanceof Response) {
		if (typeof WebAssembly.instantiateStreaming == "function") try {
			return await WebAssembly.instantiateStreaming(e, t);
		} catch (i) {
			if (e.headers.get("Content-Type") == "application/wasm") throw i;
		}
		const n = await e.arrayBuffer();
		return await WebAssembly.instantiate(n, t);
	} else {
		const n = await WebAssembly.instantiate(e, t);
		return n instanceof WebAssembly.Instance ? {
			instance: n,
			module: e
		} : n;
	}
}
function W() {
	const e = {};
	return e.wbg = {}, e.wbg.__wbindgen_throw = function(t, n) {
		throw new Error(v(t, n));
	}, e;
}
function A(e, t) {
	return o = e.exports, I.__wbindgen_wasm_module = t, c = null, s = null, o;
}
async function I(e) {
	if (o !== void 0) return o;
	typeof e > "u" && (e = new URL("/_astro/squoosh_oxipng_bg-OFMN1KwG.wasm", "" + import.meta.url));
	const t = W();
	(typeof e == "string" || typeof Request == "function" && e instanceof Request || typeof URL == "function" && e instanceof URL) && (e = fetch(e));
	const { instance: n, module: i } = await T(await e, t);
	return A(n, i);
}
const R = globalThis.ServiceWorkerGlobalScope !== void 0 && typeof self < "u" && globalThis.caches && globalThis.caches.default !== void 0, M = typeof process == "object" && process.release && process.release.name === "node";
(R || M) && (globalThis.ImageData || (globalThis.ImageData = class {
	constructor(t, n, i) {
		this.data = t, this.width = n, this.height = i;
	}
}), import.meta.url === void 0 && (import.meta.url = "https://localhost"), typeof self < "u" && self.location === void 0 && (self.location = { href: "" }));
export { I as default, x as optimise, D as optimise_raw };
