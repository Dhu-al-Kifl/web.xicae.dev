var C = Object.create, O = Object.defineProperty, j = Object.getOwnPropertyDescriptor, E = Object.getOwnPropertyNames, D = Object.getPrototypeOf, I = Object.prototype.hasOwnProperty, R = (n, e) => () => (e || (n((e = { exports: {} }).exports, e, e.exports), n = null), e.exports), S = (n, e, o, a) => {
	if (e && typeof e == "object" || typeof e == "function") for (let t of E(e)) !I.call(n, t) && t !== o && (a = j(e, t), O(n, t, {
		get: a && a.get && !a.configurable ? a.get : () => e[t],
		enumerable: !a || a.enumerable
	}));
	return n;
}, z = (n, e, o) => (o = n != null ? C(D(n)) : {}, S(e || !n || !n.__esModule || !I.call(n, "default") ? O(o, "default", {
	value: n,
	enumerable: !0
}) : o, n));
function A(n = "", e = "", o) {
	const a = n.toLowerCase(), t = e.toLowerCase();
	if (a.endsWith(".heic") || a.endsWith(".heif") || t.includes("image/heic") || t.includes("image/heif")) return !0;
	if (o && o.byteLength >= 12) {
		const i = new Uint8Array(o, 0, 12);
		if (i[4] === 102 && i[5] === 116 && i[6] === 121 && i[7] === 112) {
			const s = String.fromCharCode(i[8], i[9], i[10], i[11]).toLowerCase();
			if ([
				"heic",
				"heix",
				"heim",
				"heis",
				"mif1",
				"msf1"
			].includes(s)) return !0;
		}
	}
	return !1;
}
async function B(n) {
	const { default: e } = await import("./libheif-js-D-urjqIV.js").then((g) => z(g.default, 1)), o = (e.default || e).HeifDecoder;
	if (!o) throw new Error("HeifDecoder is not available in libheif-js runtime.");
	const a = new o().decode(n);
	if (!a || a.length === 0) throw new Error("Failed to decode HEIC image: No images found inside container.");
	const t = a[0], i = t.get_width(), s = t.get_height(), l = new Uint8ClampedArray(i * s * 4);
	return await new Promise((g, u) => {
		t.display({
			data: l,
			width: i,
			height: s
		}, (m) => {
			if (!m) return u(/* @__PURE__ */ new Error("HEIC display error: unable to render image planes."));
			g();
		});
	}), new ImageData(l, i, s);
}
function L(n, e = {}) {
	const { width: o, height: a, data: t } = n;
	if (o <= 0 || a <= 0) throw new Error("Invalid image dimensions for BMP encoding.");
	const i = o * 3, s = (4 - i % 4) % 4, l = (i + s) * a, g = 40, u = 54, m = u + l, p = new ArrayBuffer(m), c = new DataView(p), f = new Uint8Array(p);
	f[0] = 66, f[1] = 77, c.setUint32(2, m, !0), c.setUint16(6, 0, !0), c.setUint16(8, 0, !0), c.setUint32(10, u, !0), c.setUint32(14, g, !0), c.setInt32(18, o, !0), c.setInt32(22, a, !0), c.setUint16(26, 1, !0), c.setUint16(28, 24, !0), c.setUint32(30, 0, !0), c.setUint32(34, l, !0);
	const M = Math.round((e.dpi || 72) * 39.3701);
	c.setInt32(38, M, !0), c.setInt32(42, M, !0), c.setUint32(46, 0, !0), c.setUint32(50, 0, !0);
	let y = u;
	for (let U = a - 1; U >= 0; U--) {
		const x = U * o * 4;
		for (let w = 0; w < o; w++) {
			const v = x + w * 4;
			f[y++] = t[v + 2], f[y++] = t[v + 1], f[y++] = t[v];
		}
		for (let w = 0; w < s; w++) f[y++] = 0;
	}
	return p;
}
function N(n, e, o) {
	const a = 22 + n.byteLength, t = new ArrayBuffer(a), i = new DataView(t), s = new Uint8Array(t);
	i.setUint16(0, 0, !0), i.setUint16(2, 1, !0), i.setUint16(4, 1, !0);
	const l = e >= 256 ? 0 : e, g = o >= 256 ? 0 : o;
	return i.setUint8(6, l), i.setUint8(7, g), i.setUint8(8, 0), i.setUint8(9, 0), i.setUint16(10, 1, !0), i.setUint16(12, 32, !0), i.setUint32(14, n.byteLength, !0), i.setUint32(18, 22, !0), s.set(n, 22), t;
}
function P(n, e, o, a, t) {
	if (t && t > 0 && t <= 1) return {
		width: Math.max(1, Math.round(n * t)),
		height: Math.max(1, Math.round(e * t))
	};
	if (!o && !a) return {
		width: n,
		height: e
	};
	const i = o || n, s = a || e, l = Math.min(1, Math.min(i / n, s / e));
	return {
		width: Math.max(1, Math.round(n * l)),
		height: Math.max(1, Math.round(e * l))
	};
}
async function _(n, e, o) {
	if (n.width === e && n.height === o) return n;
	const a = await createImageBitmap(n), t = new OffscreenCanvas(e, o), i = t.getContext("2d");
	i.imageSmoothingEnabled = !0, i.imageSmoothingQuality = "high", i.drawImage(a, 0, 0, e, o), a.close();
	const s = i.getImageData(0, 0, e, o);
	return t.width = 0, t.height = 0, s;
}
function H(n, e = "", o = "") {
	if (n && n !== "original") return n;
	const a = (e + " " + o).toLowerCase();
	return a.includes("png") ? "png" : a.includes("webp") ? "webp" : a.includes("avif") ? "avif" : a.includes("bmp") ? "bmp" : a.includes("ico") ? "ico" : "jpeg";
}
function F(n, e) {
	return `${n.replace(/\.[^/.]+$/, "")}_compressed.${e === "jpeg" ? "jpg" : e}`;
}
self.onmessage = async (n) => {
	const e = n.data, o = e.fileName || "image.jpg", a = e.mimeType || "", t = (i, s) => {
		const l = {
			type: "progress",
			percent: i,
			stage: s
		};
		self.postMessage(l);
	};
	try {
		t(5, "Reading image data into memory");
		let i, s;
		e.file instanceof ArrayBuffer ? (i = e.file, s = new Blob([i], { type: a })) : (s = e.file, i = await s.arrayBuffer());
		const l = i.byteLength, g = H(e.format, o, a);
		let u, m = 0, p = 0;
		if (A(o, a, i)) {
			t(20, "Decoding image...");
			const r = await B(i), h = P(r.width, r.height, e.maxWidth, e.maxHeight, e.scaleFactor);
			m = h.width, p = h.height, u = await _(r, h.width, h.height);
		} else {
			t(25, "Reading image...");
			const r = await createImageBitmap(s), h = P(r.width, r.height, e.maxWidth, e.maxHeight, e.scaleFactor);
			m = h.width, p = h.height;
			const b = new OffscreenCanvas(h.width, h.height), d = b.getContext("2d");
			d.imageSmoothingEnabled = !0, d.imageSmoothingQuality = "high", d.drawImage(r, 0, 0, h.width, h.height), r.close(), u = d.getImageData(0, 0, h.width, h.height), b.width = 0, b.height = 0;
		}
		t(50, `Optimizing ${g.toUpperCase()}...`);
		let c, f = "image/jpeg";
		const M = Math.max(1, Math.min(100, e.quality ?? 80));
		if (g === "jpeg") {
			f = "image/jpeg", t(65, "Compressing photo...");
			const { default: r } = await import("./encode-R0k-VUx0.js");
			c = await r(u, { quality: M });
		} else if (g === "png") {
			f = "image/png", t(60, "Processing PNG...");
			const [{ default: r }, { default: h }] = await Promise.all([import("./encode-CNFkFIEM.js"), import("./optimise-B6ELISh-.js")]), b = await r(u);
			t(75, "Applying lossless compression..."), c = await h(b, { level: Math.max(0, Math.min(6, e.pngOptimizationLevel ?? 2)) });
		} else if (g === "webp") {
			f = "image/webp", t(70, "Compressing WebP...");
			const { default: r } = await import("./encode-Cm_eScP_.js");
			c = await r(u, {
				quality: M,
				lossless: e.lossless ? 1 : 0
			});
		} else if (g === "avif") {
			f = "image/avif", t(70, "Compressing AVIF...");
			const { default: r } = await import("./encode-BUu0e4jg.js");
			c = await r(u, {
				quality: M,
				speed: 6
			});
		} else if (g === "bmp") f = "image/bmp", t(70, "Encoding BMP..."), c = L(u);
		else if (g === "ico") {
			f = "image/x-icon", t(60, "Preparing icon...");
			let r = u;
			if (r.width > 256 || r.height > 256) {
				const d = P(r.width, r.height, 256, 256);
				r = await _(r, d.width, d.height), m = d.width, p = d.height;
			}
			const { default: h } = await import("./encode-CNFkFIEM.js"), b = await h(r);
			t(80, "Packaging icon..."), c = N(new Uint8Array(b), r.width, r.height);
		} else throw new Error(`Unsupported target image format: ${g}`);
		t(95, "Finalizing file...");
		const y = new Blob([c], { type: f }), U = y.size, x = l > 0 ? U / l : 1, w = Math.max(0, Math.round((1 - x) * 100));
		t(100, "Compression completed successfully");
		const v = {
			type: "done",
			blob: y,
			fileName: F(o, g),
			originalSize: l,
			compressedSize: U,
			compressionRatio: Math.round(x * 1e3) / 1e3,
			savedPercent: w,
			width: m,
			height: p,
			format: g
		};
		self.postMessage(v);
	} catch (i) {
		const s = {
			type: "error",
			error: i?.message || "An error occurred during image compression."
		};
		self.postMessage(s);
	}
};
export { R as t };
