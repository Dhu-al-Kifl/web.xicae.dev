let o;
const i = new Array(128).fill(void 0);
i.push(void 0, null, !0, !1);
let u = i.length;
function d(e) {
	u === i.length && i.push(i.length + 1);
	const n = u;
	return u = i[n], i[n] = e, n;
}
function y(e) {
	return i[e];
}
function W(e) {
	e < 132 || (i[e] = u, u = e);
}
function I(e) {
	const n = y(e);
	return W(e), n;
}
const m = typeof TextDecoder < "u" ? new TextDecoder("utf-8", {
	ignoreBOM: !0,
	fatal: !0
}) : { decode: () => {
	throw Error("TextDecoder not available");
} };
typeof TextDecoder < "u" && m.decode();
let c = null;
function g() {
	return (c === null || c.byteLength === 0) && (c = new Uint8Array(o.memory.buffer)), c;
}
function D(e, n) {
	return e = e >>> 0, m.decode(g().subarray(e, e + n));
}
let l = null;
function T() {
	return (l === null || l.byteLength === 0) && (l = new Uint8ClampedArray(o.memory.buffer)), l;
}
function M(e, n) {
	return e = e >>> 0, T().subarray(e / 1, e / 1 + n);
}
let p = 0;
function R(e, n) {
	const t = n(e.length * 1, 1) >>> 0;
	return g().set(e, t / 1), p = e.length, t;
}
let f = null;
function h() {
	return (f === null || f.byteLength === 0) && (f = new Int32Array(o.memory.buffer)), f;
}
function E(e, n) {
	return e = e >>> 0, g().subarray(e / 1, e / 1 + n);
}
function C(e, n, t, r) {
	try {
		const w = o.__wbindgen_add_to_stack_pointer(-16), A = R(e, o.__wbindgen_malloc), U = p;
		o.encode(w, A, U, n, t, r);
		var a = h()[w / 4 + 0], s = h()[w / 4 + 1], b = E(a, s).slice();
		return o.__wbindgen_free(a, s * 1, 1), b;
	} finally {
		o.__wbindgen_add_to_stack_pointer(16);
	}
}
async function L(e, n) {
	if (typeof Response == "function" && e instanceof Response) {
		if (typeof WebAssembly.instantiateStreaming == "function") try {
			return await WebAssembly.instantiateStreaming(e, n);
		} catch (r) {
			if (e.headers.get("Content-Type") == "application/wasm") throw r;
		}
		const t = await e.arrayBuffer();
		return await WebAssembly.instantiate(t, n);
	} else {
		const t = await WebAssembly.instantiate(e, n);
		return t instanceof WebAssembly.Instance ? {
			instance: t,
			module: e
		} : t;
	}
}
function O() {
	const e = {};
	return e.wbg = {}, e.wbg.__wbindgen_memory = function() {
		return d(o.memory);
	}, e.wbg.__wbg_buffer_a448f833075b71ba = function(n) {
		return d(y(n).buffer);
	}, e.wbg.__wbg_newwithbyteoffsetandlength_099217381c451830 = function(n, t, r) {
		return d(new Uint16Array(y(n), t >>> 0, r >>> 0));
	}, e.wbg.__wbindgen_object_drop_ref = function(n) {
		I(n);
	}, e.wbg.__wbg_newwithownedu8clampedarrayandsh_91db5987993a08fb = function(n, t, r, a) {
		var s = M(n, t).slice();
		return o.__wbindgen_free(n, t * 1, 1), d(new ImageData(s, r >>> 0, a >>> 0));
	}, e.wbg.__wbindgen_throw = function(n, t) {
		throw new Error(D(n, t));
	}, e;
}
function S(e, n) {
	return o = e.exports, v.__wbindgen_wasm_module = n, f = null, c = null, l = null, o;
}
async function v(e) {
	if (o !== void 0) return o;
	typeof e > "u" && (e = new URL("/_astro/squoosh_png_bg-DAY7U9NW.wasm", "" + import.meta.url));
	const n = O();
	(typeof e == "string" || typeof Request == "function" && e instanceof Request || typeof URL == "function" && e instanceof URL) && (e = fetch(e));
	const { instance: t, module: r } = await L(await e, n);
	return S(t, r);
}
const j = globalThis.ServiceWorkerGlobalScope !== void 0 && typeof self < "u" && globalThis.caches && globalThis.caches.default !== void 0, k = typeof process == "object" && process.release && process.release.name === "node";
(j || k) && (globalThis.ImageData || (globalThis.ImageData = class {
	constructor(n, t, r) {
		this.data = n, this.width = t, this.height = r;
	}
}), import.meta.url === void 0 && (import.meta.url = "https://localhost"), typeof self < "u" && self.location === void 0 && (self.location = { href: "" }));
let _;
async function x(e) {
	return _ || (_ = v(e)), _;
}
async function B(e, n = {}) {
	var t;
	await x();
	const r = (t = n?.bitDepth) !== null && t !== void 0 ? t : 8;
	if (r !== 8 && r !== 16) throw new Error("Invalid bit depth. Must be either 8 or 16.");
	const a = e.data instanceof Uint16Array;
	if (a && r !== 16) throw new Error("Invalid bit depth, must be 16 for Uint16Array or manually convert to RGB8 values with Uint8Array.");
	if (!a && r === 16) throw new Error("Invalid bit depth, must be 8 for Uint8Array or manually convert to RGB16 values with Uint16Array.");
	const b = await C(new Uint8Array(e.data.buffer), e.width, e.height, r);
	if (!b) throw new Error("Encoding error.");
	return b.buffer;
}
export { B as default, x as init };
