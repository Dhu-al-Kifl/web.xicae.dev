async function D(e, n, t) {
	if (t.numThreads() === 0) throw new Error("num_threads must be > 0.");
	const o = {
		module: e,
		memory: n,
		receiver: t.receiver()
	};
	await Promise.all(Array.from({ length: t.numThreads() }, async () => {
		const a = new Worker(new URL("/_astro/workerHelpers.worker-Cxs8X3ft.js", "" + import.meta.url), { type: "module" });
		return a.postMessage(o), await new Promise((_) => a.addEventListener("message", _, { once: !0 })), a;
	})), t.build();
}
let r;
const s = new Array(128).fill(void 0);
s.push(void 0, null, !0, !1);
function l(e) {
	return s[e];
}
let g = s.length;
function E(e) {
	e < 132 || (s[e] = g, g = e);
}
function m(e) {
	const n = l(e);
	return E(e), n;
}
const k = typeof TextDecoder < "u" ? new TextDecoder("utf-8", {
	ignoreBOM: !0,
	fatal: !0
}) : { decode: () => {
	throw Error("TextDecoder not available");
} };
typeof TextDecoder < "u" && k.decode();
let b = null;
function p() {
	return (b === null || b.buffer !== r.memory.buffer) && (b = new Uint8Array(r.memory.buffer)), b;
}
function T(e, n) {
	return e = e >>> 0, k.decode(p().slice(e, e + n));
}
function i(e) {
	g === s.length && s.push(s.length + 1);
	const n = g;
	return g = s[n], s[n] = e, n;
}
let v = 0;
function A(e, n) {
	const t = n(e.length * 1, 1) >>> 0;
	return p().set(e, t / 1), v = e.length, t;
}
let w = null;
function y() {
	return (w === null || w.buffer !== r.memory.buffer) && (w = new Int32Array(r.memory.buffer)), w;
}
function R(e, n) {
	return e = e >>> 0, p().subarray(e / 1, e / 1 + n);
}
function z(e, n, t, o) {
	try {
		const c = r.__wbindgen_add_to_stack_pointer(-16), h = A(e, r.__wbindgen_malloc), u = v;
		r.optimise(c, h, u, n, t, o);
		var a = y()[c / 4 + 0], _ = y()[c / 4 + 1], d = R(a, _).slice();
		return r.__wbindgen_free(a, _ * 1, 1), d;
	} finally {
		r.__wbindgen_add_to_stack_pointer(16);
	}
}
function C(e, n, t, o, a, _) {
	try {
		const u = r.__wbindgen_add_to_stack_pointer(-16), j = A(e, r.__wbindgen_malloc), x = v;
		r.optimise_raw(u, j, x, n, t, o, a, _);
		var d = y()[u / 4 + 0], c = y()[u / 4 + 1], h = R(d, c).slice();
		return r.__wbindgen_free(d, c * 1, 1), h;
	} finally {
		r.__wbindgen_add_to_stack_pointer(16);
	}
}
function f(e, n) {
	try {
		return e.apply(this, n);
	} catch (t) {
		r.__wbindgen_exn_store(i(t));
	}
}
function q(e) {
	return m(r.initThreadPool(e));
}
const W = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => r.__wbg_wbg_rayon_poolbuilder_free(e >>> 0));
var F = class I {
	static __wrap(n) {
		n = n >>> 0;
		const t = Object.create(I.prototype);
		return t.__wbg_ptr = n, W.register(t, t.__wbg_ptr, t), t;
	}
	__destroy_into_raw() {
		const n = this.__wbg_ptr;
		return this.__wbg_ptr = 0, W.unregister(this), n;
	}
	free() {
		const n = this.__destroy_into_raw();
		r.__wbg_wbg_rayon_poolbuilder_free(n);
	}
	numThreads() {
		return r.wbg_rayon_poolbuilder_numThreads(this.__wbg_ptr) >>> 0;
	}
	receiver() {
		return r.wbg_rayon_poolbuilder_receiver(this.__wbg_ptr) >>> 0;
	}
	build() {
		r.wbg_rayon_poolbuilder_build(this.__wbg_ptr);
	}
};
async function O(e, n) {
	if (typeof Response == "function" && e instanceof Response) {
		if (typeof WebAssembly.instantiateStreaming == "function") try {
			return await WebAssembly.instantiateStreaming(e, n);
		} catch (o) {
			if (e.headers.get("Content-Type") == "application/wasm") throw o;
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
function U() {
	const e = {};
	return e.wbg = {}, e.wbg.__wbg_self_ce0dbfc45cf2f5be = function() {
		return f(function() {
			const n = self.self;
			return i(n);
		}, arguments);
	}, e.wbg.__wbg_window_c6fb939a7f436783 = function() {
		return f(function() {
			const n = window.window;
			return i(n);
		}, arguments);
	}, e.wbg.__wbindgen_object_drop_ref = function(n) {
		m(n);
	}, e.wbg.__wbg_globalThis_d1e6af4856ba331b = function() {
		return f(function() {
			const n = globalThis.globalThis;
			return i(n);
		}, arguments);
	}, e.wbg.__wbg_global_207b558942527489 = function() {
		return f(function() {
			const n = global.global;
			return i(n);
		}, arguments);
	}, e.wbg.__wbindgen_is_undefined = function(n) {
		return l(n) === void 0;
	}, e.wbg.__wbg_newnoargs_e258087cd0daa0ea = function(n, t) {
		return i(new Function(T(n, t)));
	}, e.wbg.__wbg_call_27c0f87801dedf93 = function() {
		return f(function(n, t) {
			return i(l(n).call(l(t)));
		}, arguments);
	}, e.wbg.__wbindgen_throw = function(n, t) {
		throw new Error(T(n, t));
	}, e.wbg.__wbindgen_module = function() {
		const n = M.__wbindgen_wasm_module;
		return i(n);
	}, e.wbg.__wbindgen_memory = function() {
		const n = r.memory;
		return i(n);
	}, e.wbg.__wbg_startWorkers_2ee336a9694dda13 = function(n, t, o) {
		return i(D(m(n), m(t), F.__wrap(o)));
	}, e.wbg.__wbindgen_object_clone_ref = function(n) {
		return i(l(n));
	}, e.wbg.__wbg_instanceof_Window_f401953a2cf86220 = function(n) {
		let t;
		try {
			t = l(n) instanceof Window;
		} catch {
			t = !1;
		}
		return t;
	}, e;
}
function P(e, n) {
	e.wbg.memory = n || new WebAssembly.Memory({
		initial: 18,
		maximum: 16384,
		shared: !0
	});
}
function S(e, n) {
	return r = e.exports, M.__wbindgen_wasm_module = n, w = null, b = null, r.__wbindgen_start(), r;
}
async function M(e, n) {
	if (r !== void 0) return r;
	typeof e > "u" && (e = new URL("/_astro/squoosh_oxipng_bg-BayMGzvb.wasm", "" + import.meta.url));
	const t = U();
	(typeof e == "string" || typeof Request == "function" && e instanceof Request || typeof URL == "function" && e instanceof URL) && (e = fetch(e)), P(t, n);
	const { instance: o, module: a } = await O(await e, t);
	return S(o, a);
}
const B = globalThis.ServiceWorkerGlobalScope !== void 0 && typeof self < "u" && globalThis.caches && globalThis.caches.default !== void 0, L = typeof process == "object" && process.release && process.release.name === "node";
(B || L) && (globalThis.ImageData || (globalThis.ImageData = class {
	constructor(n, t, o) {
		this.data = n, this.width = t, this.height = o;
	}
}), import.meta.url === void 0 && (import.meta.url = "https://localhost"), typeof self < "u" && self.location === void 0 && (self.location = { href: "" }));
export { M as default, q as initThreadPool, z as optimise, C as optimise_raw };
