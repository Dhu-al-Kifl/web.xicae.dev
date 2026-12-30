import { n as M, t as $ } from "./video-worker-7sw2h8Yr.js";
var n;
(function(t) {
	t.LOAD = "LOAD", t.EXEC = "EXEC", t.FFPROBE = "FFPROBE", t.WRITE_FILE = "WRITE_FILE", t.READ_FILE = "READ_FILE", t.DELETE_FILE = "DELETE_FILE", t.RENAME = "RENAME", t.CREATE_DIR = "CREATE_DIR", t.LIST_DIR = "LIST_DIR", t.DELETE_DIR = "DELETE_DIR", t.ERROR = "ERROR", t.DOWNLOAD = "DOWNLOAD", t.PROGRESS = "PROGRESS", t.LOG = "LOG", t.MOUNT = "MOUNT", t.UNMOUNT = "UNMOUNT";
})(n || (n = {}));
const B = (() => {
	let t = 0;
	return () => t++;
})(), U = /* @__PURE__ */ new Error("ffmpeg is not loaded, call `await ffmpeg.load()` first"), x = /* @__PURE__ */ new Error("called FFmpeg.terminate()");
var N = class {
	#e = null;
	#r = {};
	#a = {};
	#s = [];
	#o = [];
	loaded = !1;
	#i = () => {
		this.#e && (this.#e.onmessage = ({ data: { id: t, type: a, data: e } }) => {
			switch (a) {
				case n.LOAD:
					this.loaded = !0, this.#r[t](e);
					break;
				case n.MOUNT:
				case n.UNMOUNT:
				case n.EXEC:
				case n.FFPROBE:
				case n.WRITE_FILE:
				case n.READ_FILE:
				case n.DELETE_FILE:
				case n.RENAME:
				case n.CREATE_DIR:
				case n.LIST_DIR:
				case n.DELETE_DIR:
					this.#r[t](e);
					break;
				case n.LOG:
					this.#s.forEach((r) => r(e));
					break;
				case n.PROGRESS:
					this.#o.forEach((r) => r(e));
					break;
				case n.ERROR: this.#a[t](e);
			}
			delete this.#r[t], delete this.#a[t];
		});
	};
	#t = ({ type: t, data: a }, e = [], r) => this.#e ? new Promise((o, c) => {
		const l = B();
		this.#e && this.#e.postMessage({
			id: l,
			type: t,
			data: a
		}, e), this.#r[l] = o, this.#a[l] = c, r?.addEventListener("abort", () => {
			c(new DOMException(`Message # ${l} was aborted`, "AbortError"));
		}, { once: !0 });
	}) : Promise.reject(U);
	on(t, a) {
		t === "log" ? this.#s.push(a) : t === "progress" && this.#o.push(a);
	}
	off(t, a) {
		t === "log" ? this.#s = this.#s.filter((e) => e !== a) : t === "progress" && (this.#o = this.#o.filter((e) => e !== a));
	}
	load = ({ classWorkerURL: t, ...a } = {}, { signal: e } = {}) => (this.#e || (this.#e = t ? new Worker(new URL(t, import.meta.url), { type: "module" }) : new Worker(new URL("/_astro/worker-DyTOlkKq.js", "" + import.meta.url), { type: "module" }), this.#i()), this.#t({
		type: n.LOAD,
		data: a
	}, void 0, e));
	exec = (t, a = -1, { signal: e } = {}) => this.#t({
		type: n.EXEC,
		data: {
			args: t,
			timeout: a
		}
	}, void 0, e);
	ffprobe = (t, a = -1, { signal: e } = {}) => this.#t({
		type: n.FFPROBE,
		data: {
			args: t,
			timeout: a
		}
	}, void 0, e);
	terminate = () => {
		const t = Object.keys(this.#a);
		for (const a of t) this.#a[a](x), delete this.#a[a], delete this.#r[a];
		this.#e && (this.#e.terminate(), this.#e = null, this.loaded = !1);
	};
	writeFile = (t, a, { signal: e } = {}) => {
		const r = [];
		return a instanceof Uint8Array && r.push(a.buffer), this.#t({
			type: n.WRITE_FILE,
			data: {
				path: t,
				data: a
			}
		}, r, e);
	};
	mount = (t, a, e) => this.#t({
		type: n.MOUNT,
		data: {
			fsType: t,
			options: a,
			mountPoint: e
		}
	}, []);
	unmount = (t) => this.#t({
		type: n.UNMOUNT,
		data: { mountPoint: t }
	}, []);
	readFile = (t, a = "binary", { signal: e } = {}) => this.#t({
		type: n.READ_FILE,
		data: {
			path: t,
			encoding: a
		}
	}, void 0, e);
	deleteFile = (t, { signal: a } = {}) => this.#t({
		type: n.DELETE_FILE,
		data: { path: t }
	}, void 0, a);
	rename = (t, a, { signal: e } = {}) => this.#t({
		type: n.RENAME,
		data: {
			oldPath: t,
			newPath: a
		}
	}, void 0, e);
	createDir = (t, { signal: a } = {}) => this.#t({
		type: n.CREATE_DIR,
		data: { path: t }
	}, void 0, a);
	listDir = (t, { signal: a } = {}) => this.#t({
		type: n.LIST_DIR,
		data: { path: t }
	}, void 0, a);
	deleteDir = (t, { signal: a } = {}) => this.#t({
		type: n.DELETE_DIR,
		data: { path: t }
	}, void 0, a);
}, I;
(function(t) {
	t.MEMFS = "MEMFS", t.NODEFS = "NODEFS", t.NODERAWFS = "NODERAWFS", t.IDBFS = "IDBFS", t.WORKERFS = "WORKERFS", t.PROXYFS = "PROXYFS";
})(I || (I = {}));
const C = /* @__PURE__ */ new Error("failed to get response body reader"), P = /* @__PURE__ */ new Error("failed to complete download");
const W = async (t, a) => {
	const e = await fetch(t);
	let r;
	try {
		const o = parseInt(e.headers.get("Content-Length") || "-1"), c = e.body?.getReader();
		if (!c) throw C;
		const l = [];
		let p = 0;
		for (;;) {
			const { done: h, value: s } = await c.read(), E = s ? s.length : 0;
			if (h) {
				if (o != -1 && o !== p) throw P;
				a && a({
					url: t,
					total: o,
					received: p,
					delta: E,
					done: h
				});
				break;
			}
			l.push(s), p += E, a && a({
				url: t,
				total: o,
				received: p,
				delta: E,
				done: h
			});
		}
		const i = new Uint8Array(p);
		let d = 0;
		for (const h of l) i.set(h, d), d += h.length;
		r = i.buffer;
	} catch {
		r = await e.arrayBuffer(), a && a({
			url: t,
			total: r.byteLength,
			received: r.byteLength,
			delta: 0,
			done: !0
		});
	}
	return r;
}, F = async (t, a, e = !1, r) => {
	const o = e ? await W(t, r) : await (await fetch(t)).arrayBuffer(), c = new Blob([o], { type: a });
	return URL.createObjectURL(c);
};
function A(t, a) {
	if (!t || t === "original") return a ? "scale=trunc(iw/2)*2:trunc(ih/2)*2" : null;
	if (t === "50pct") return "scale=trunc(iw/4)*2:trunc(ih/4)*2";
	let e = 1920, r = 1080;
	return t === "1080p" ? (e = 1920, r = 1080) : t === "720p" ? (e = 1280, r = 720) : t === "480p" ? (e = 854, r = 480) : typeof t == "object" && (e = t.width, r = t.height), `scale='min(${e},iw)':'min(${r},ih)':force_original_aspect_ratio=decrease:flags=lanczos,scale=trunc(iw/2)*2:trunc(ih/2)*2`;
}
function T(t) {
	const { inputName: a, outputName: e, outExt: r, ext: o, concurrency: c, trimArgs: l, estimatedDuration: p, config: i } = t, d = typeof navigator < "u" ? Math.min(Math.max(navigator.hardwareConcurrency || 4, 2), 8) : 4;
	let h = typeof c == "number" && c > 0 ? Math.min(c, 8) : d;
	(i.codec === "vp9" || i.codec === "vp8" || r === "webm") && (h = 1);
	const s = [];
	s.push(...l, "-i", a, "-threads", h.toString());
	const E = [], b = A(i.resolution, o === "gif");
	b && E.push(b), E.length > 0 && s.push("-vf", E.join(",")), i.fps && i.fps > 0 && s.push("-r", i.fps.toString());
	const u = !!(i.muteAudio || i.audioBitrate === 0 || i.customCliFlags?.includes("-an") || o === "gif"), g = u ? 0 : i.audioBitrate ?? 128e3, w = Math.round(g / 1e3);
	if ([
		"mp3",
		"wav",
		"aac",
		"flac",
		"ogg",
		"m4a",
		"opus",
		"aiff",
		"aif"
	].includes(r)) return s.push("-vn"), i.normalizeAudio && s.push("-af", "loudnorm=I=-16:TP=-0.17:LRA=11"), r === "mp3" ? s.push("-c:a", "libmp3lame", "-b:a", `${w}k`) : r === "wav" ? s.push("-c:a", "pcm_s16le") : r === "aac" || r === "m4a" ? s.push("-c:a", "aac", "-b:a", `${w}k`) : r === "flac" ? s.push("-c:a", "flac") : r === "ogg" ? s.push("-c:a", "libvorbis", "-b:a", `${w}k`) : r === "opus" ? s.push("-c:a", "libopus", "-b:a", `${w}k`) : (r === "aiff" || r === "aif") && s.push("-c:a", "pcm_s16be"), s.push(e), s;
	if (r === "gif") {
		const R = Math.min(i.fps || 15, 24), m = A(i.resolution, !1), v = m ? `${m},` : "scale=trunc(iw/2)*2:trunc(ih/2)*2,";
		return s.push("-an", "-vf", `fps=${R},${v}split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`), s.push("-loop", "0", e), s;
	}
	const f = i.codec;
	if (f === "copy") return s.push("-c:v", "copy"), u ? s.push("-an") : s.push("-c:a", "copy"), (r === "mp4" || r === "mov") && s.push("-movflags", "+faststart"), s.push(e), s;
	if (f === "hevc" ? s.push("-c:v", "libx265", "-preset", "ultrafast", "-tag:v", "hvc1", "-pix_fmt", "yuv420p") : f === "vp9" || r === "webm" && f !== "vp8" ? s.push("-c:v", "libvpx-vp9", "-quality", "realtime", "-speed", "8", "-pix_fmt", "yuv420p") : f === "vp8" ? s.push("-c:v", "libvpx", "-quality", "realtime", "-speed", "8", "-pix_fmt", "yuv420p") : f === "prores" ? s.push("-c:v", "prores_ks", "-profile:v", "2", "-pix_fmt", "yuv422p10le") : r === "wmv" ? s.push("-c:v", "msmpeg4v2", "-q:v", "4") : s.push("-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p"), i.targetBytes || i.targetSizeMB) {
		const { videoBitrateBps: R } = $(p, i.targetBytes, i.targetSizeMB, i.crf ?? 23, 1920, 1080, i.fps || 30, g, .965), m = Math.round(R / 1e3);
		s.push("-b:v", `${m}k`, "-maxrate", `${Math.round(m * 1.5)}k`, "-bufsize", `${Math.round(m * 2)}k`);
	} else {
		const R = Math.max(18, Math.min(32, i.crf ?? 23));
		f === "vp9" || r === "webm" && f !== "vp8" ? s.push("-b:v", "0", "-crf", R.toString()) : f !== "prores" && s.push("-crf", R.toString());
	}
	return u ? s.push("-an") : (i.normalizeAudio && s.push("-af", "loudnorm=I=-16:TP=-0.17:LRA=11"), r === "webm" ? s.push("-c:a", "libopus", "-b:a", `${w}k`) : r === "avi" ? s.push("-c:a", "mp3", "-b:a", `${w}k`) : r === "wmv" ? s.push("-c:a", "wmav2", "-b:a", `${w}k`) : f === "prores" ? s.push("-c:a", "pcm_s16le") : s.push("-c:a", "aac", "-b:a", `${w}k`)), (r === "mp4" || r === "mov") && s.push("-movflags", "+faststart"), s.push(e), s;
}
let L = null, D = null;
async function k(t, a) {
	try {
		const e = `${t}/ffmpeg-core.wasm.part1`, r = `${t}/ffmpeg-core.wasm.part2`, [o, c] = await Promise.all([fetch(e), fetch(r)]);
		if (o.ok && c.ok) {
			const [l, p] = await Promise.all([o.arrayBuffer(), c.arrayBuffer()]), i = new Blob([l, p], { type: "application/wasm" });
			return URL.createObjectURL(i);
		}
	} catch {}
	try {
		const e = `${t}/ffmpeg-core.wasm`, r = await fetch(e);
		if (r.ok) {
			const o = await r.arrayBuffer(), c = new Blob([o], { type: "application/wasm" });
			return URL.createObjectURL(c);
		}
	} catch {}
	return await F(`https://unpkg.com/${a ? "@ffmpeg/core-mt@0.12.10" : "@ffmpeg/core@0.12.10"}/dist/esm/ffmpeg-core.wasm`, "application/wasm");
}
async function _(t, a) {
	try {
		if ((await fetch(t, { method: "HEAD" })).ok) return t;
	} catch {}
	return a;
}
async function j(t) {
	return L && L.loaded ? L : D || (D = (async () => {
		const a = new N(), e = typeof importScripts == "function" || typeof WorkerGlobalScope < "u" && self instanceof WorkerGlobalScope, r = !(typeof navigator < "u" && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) && e && typeof SharedArrayBuffer < "u" && !!self.crossOriginIsolated, o = typeof self < "u" && self.location?.origin ? self.location.origin : "", c = o ? `${o}/ffmpeg/mt` : "/ffmpeg/mt", l = o ? `${o}/ffmpeg` : "/ffmpeg";
		if (!t && r) {
			let h = null;
			try {
				const s = c, E = "https://unpkg.com/@ffmpeg/core-mt@0.12.10/dist/esm", b = await _(`${s}/ffmpeg-core.js`, `${E}/ffmpeg-core.js`);
				h = await k(s, !0);
				const u = await _(`${s}/ffmpeg-core.worker.js`, `${E}/ffmpeg-core.worker.js`);
				return await a.load({
					coreURL: b,
					wasmURL: h,
					workerURL: u
				}), L = a, a;
			} catch {
				if (h?.startsWith("blob:")) try {
					URL.revokeObjectURL(h);
				} catch {}
			}
		}
		const p = t || l, i = await _(`${p}/ffmpeg-core.js`, "https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm/ffmpeg-core.js"), d = await k(p, !1);
		return await a.load({
			coreURL: i,
			wasmURL: d
		}), L = a, a;
	})().catch((a) => {
		throw D = null, a;
	}), D);
}
async function z(t, a, e, r) {
	if (!t || t.byteLength === 0) throw new Error("Cannot transcode empty file: input is 0 bytes.");
	const o = await j(e.ffmpegCoreBaseUrl), c = a.includes(".") && a.split(".").pop() || "mp4", l = (e.codec === "vp9" ? "webm" : e.format || "mp4").toLowerCase(), p = `input_${Date.now()}.${c}`, i = `output_${Date.now()}.${l}`;
	let d = e.durationSeconds || 10;
	e.trimStart !== void 0 && e.trimEnd !== void 0 && e.trimEnd > e.trimStart && (d = e.trimEnd - e.trimStart);
	const h = performance.now();
	let s = 0;
	const E = ({ progress: u, time: g }) => {
		const w = Math.max(.001, (performance.now() - h) / 1e3), f = Math.min(99, Math.max(1, Math.round(u * 100)));
		g > 0 && (d = Math.max(d, g / 1e6));
		const R = f / 100 * d / w;
		s = Math.round(R * (e.fps || 30) * 10) / 10;
		const m = u > 0 ? w / u * (1 - u) : 0, v = M(m);
		r({
			type: "progress",
			percent: f,
			fps: s,
			timeRemaining: v,
			stage: "Compressing..."
		});
	}, b = ({ message: u }) => {};
	o.on("progress", E), o.on("log", b);
	try {
		await o.writeFile(p, t);
		const u = [];
		e.trimStart !== void 0 && e.trimStart !== null && e.trimStart > 0 && u.push("-ss", e.trimStart.toString()), e.trimEnd !== void 0 && e.trimEnd !== null && e.trimEnd > (e.trimStart || 0) && u.push("-to", e.trimEnd.toString());
		let g = e.concurrency || 4;
		try {
			e.concurrency || (typeof navigator < "u" && navigator && navigator.hardwareConcurrency ? g = Math.min(8, Math.max(1, navigator.hardwareConcurrency)) : typeof self < "u" && self.navigator && self.navigator.hardwareConcurrency && (g = Math.min(8, Math.max(1, self.navigator.hardwareConcurrency))));
		} catch {
			g = 4;
		}
		const w = !!(e.muteAudio || e.audioBitrate === 0 || e.customCliFlags?.includes("-an") || c === "gif");
		let f;
		if (l === "gif") {
			const m = `palette_${Date.now()}.png`, v = e.resolution === "480p" ? 480 : e.resolution === "720p" || e.resolution === "1080p" ? 640 : 480, y = e.fps || 15;
			try {
				const O = [
					...u,
					"-i",
					p,
					"-threads",
					g.toString(),
					"-vf",
					`fps=${y},scale=${v}:-1:flags=lanczos,palettegen=stats_mode=diff`,
					"-y",
					m
				];
				await o.exec(O), f = [
					...u,
					"-i",
					p,
					"-threads",
					g.toString(),
					"-i",
					m,
					"-lavfi",
					`fps=${y},scale=${v}:-1:flags=lanczos [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=5`,
					"-y",
					i
				];
			} finally {
				try {
					await o.deleteFile(m);
				} catch {}
			}
		} else f = T({
			inputName: p,
			outputName: i,
			outExt: l,
			ext: c,
			concurrency: g,
			trimArgs: u,
			estimatedDuration: d,
			config: e
		});
		try {
			await o.exec(f);
		} catch (m) {
			if (!w && (l === "mp4" || l === "webm")) {
				const v = f.filter((O, S) => !(O === "-c:a" || f[S - 1] === "-c:a" || O === "-b:a" || f[S - 1] === "-b:a")), y = v.indexOf(i);
				if (y !== -1) v.splice(y, 0, "-an"), await o.exec(v);
				else throw m;
			} else throw m;
		}
		const R = await o.readFile(i);
		return {
			data: R instanceof Uint8Array ? R : new Uint8Array(R),
			duration: d
		};
	} finally {
		o.off("progress", E), o.off("log", b);
		try {
			await o.deleteFile(p);
		} catch {}
		try {
			await o.deleteFile(i);
		} catch {}
	}
}
export { z as transcodeWithFFmpeg };
