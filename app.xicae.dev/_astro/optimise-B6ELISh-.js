import { n as r } from "./esm-kJLaD_tY.js";
const s = {
	level: 2,
	interlace: !1,
	optimiseAlpha: !1
};
async function l(i) {
	const { default: t, initThreadPool: e, optimise: a, optimise_raw: o } = await import("./squoosh_oxipng-Qyje7j8c.js");
	return await t(i), await e(globalThis.navigator.hardwareConcurrency), {
		optimise: a,
		optimise_raw: o
	};
}
async function c(i) {
	const { default: t, optimise: e, optimise_raw: a } = await import("./squoosh_oxipng-BkUc1_zA.js");
	return await t(i), {
		optimise: e,
		optimise_raw: a
	};
}
let n;
async function f(i) {
	var t;
	if (!n) {
		const e = ((t = globalThis.navigator) === null || t === void 0 ? void 0 : t.hardwareConcurrency) > 1;
		typeof self < "u" && typeof WorkerGlobalScope < "u" && self instanceof WorkerGlobalScope && e && await r() ? n = l(i) : n = c(i);
	}
	return n;
}
async function u(i, t = {}) {
	const e = {
		...s,
		...t
	}, { optimise: a, optimise_raw: o } = await f();
	return i instanceof ImageData ? o(i.data, i.width, i.height, e.level, e.interlace, e.optimiseAlpha).buffer : a(new Uint8Array(i), e.level, e.interlace, e.optimiseAlpha).buffer;
}
export { u as default, f as init };
