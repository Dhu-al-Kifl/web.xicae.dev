(function() {
	async function D() {
		const t = "22.0.0-git20695-13", s = new URL("/compiler/" + t + "/", self.location.href), i = self.fetch.bind(self), c = await i(new URL("assets.json", s));
		if (!c.ok || !c.headers.get("content-type")?.includes("json")) return import("https://cdn.jsdelivr.net/npm/@yowasp/clang@" + t + "/gen/bundle.js");
		const r = await c.json();
		return self.fetch = async (a, p) => {
			const g = new URL(a instanceof Request ? a.url : String(a), s), u = g.href.slice(s.href.length);
			if (!g.href.startsWith(s.href) || !Object.hasOwn(r, u)) return i(a, p);
			const { count: h, size: y } = r[u], _ = await Promise.all(Array.from({ length: h }, async (k, U) => {
				const d = await i(new URL(u + "." + U + ".bin", s));
				if (!d.ok) throw new Error("Compiler asset unavailable: " + u);
				return d.blob();
			})), b = new Blob(_).stream().pipeThrough(new DecompressionStream("gzip"));
			return new Response(b, { headers: {
				"Content-Length": String(y),
				"Content-Type": u.endsWith(".wasm") ? "application/wasm" : "application/octet-stream"
			} });
		}, import(new URL("bundle.js", s).href);
	}
	async function R(t, s) {
		const i = performance.now();
		let c = "", r = "";
		try {
			const { commands: a } = await D(), p = t.language === "cpp" || (t.filename || "").endsWith(".cpp") || (t.filename || "").endsWith(".cc"), g = t.filename || (p ? "main.cpp" : "main.c"), u = p ? a["clang++"] : a.clang, h = {};
			for (const e of t.files || []) typeof e.content == "string" && (h[e.name] = e.content);
			h[g] = t.code;
			const y = new TextDecoder();
			let _ = "", b;
			try {
				b = await u([
					g,
					...p ? ["-fno-exceptions"] : [],
					"-O0",
					"-o",
					"a.wasm"
				], h, {
					stdout: (e) => {
						if (e && e.length) {
							const n = y.decode(e);
							c += n, s?.({
								id: t.id,
								type: "stdout",
								chunk: n
							});
						}
					},
					stderr: (e) => {
						if (e && e.length) {
							const n = y.decode(e);
							_ += n, s?.({
								id: t.id,
								type: "stderr",
								chunk: n
							});
						}
					}
				});
			} catch (e) {
				const n = _ || e?.message || "Compilation failed";
				return r += n.endsWith(`
`) ? n : n + `
`, _ || s?.({
					id: t.id,
					type: "stderr",
					chunk: r
				}), {
					id: t.id,
					success: !1,
					stdout: c,
					stderr: r,
					executionTimeMs: Math.round(performance.now() - i)
				};
			}
			const k = b?.["a.wasm"];
			if (!k) return r = `Compilation failed: no WebAssembly binary produced.
`, s?.({
				id: t.id,
				type: "stderr",
				chunk: r
			}), {
				id: t.id,
				success: !1,
				stdout: c,
				stderr: r,
				executionTimeMs: Math.round(performance.now() - i)
			};
			const U = new TextEncoder().encode(t.stdin ?? "");
			let d = 0;
			const j = new TextDecoder();
			let v = 0, f;
			const E = { wasi_snapshot_preview1: {
				fd_write: (e, n, o, W) => {
					const w = new DataView(f.buffer), A = new Uint8Array(f.buffer);
					let x = 0;
					for (let l = 0; l < o; l++) {
						const M = w.getUint32(n + l * 8, !0), T = w.getUint32(n + l * 8 + 4, !0), m = j.decode(A.subarray(M, M + T));
						x += T, e === 1 ? (c += m, s?.({
							id: t.id,
							type: "stdout",
							chunk: m
						})) : (r += m, s?.({
							id: t.id,
							type: "stderr",
							chunk: m
						}));
					}
					return w.setUint32(W, x, !0), 0;
				},
				fd_prestat_get: () => 8,
				fd_prestat_dir_name: () => 8,
				fd_read: (e, n, o, W) => {
					if (e !== 0) return 8;
					const w = new DataView(f.buffer), A = new Uint8Array(f.buffer), x = d;
					for (let l = 0; l < o && d < U.length; l++) {
						const M = w.getUint32(n + 8 * l, !0), T = w.getUint32(n + 8 * l + 4, !0), m = U.subarray(d, d + T);
						A.set(m, M), d += m.length;
					}
					return w.setUint32(W, d - x, !0), 0;
				},
				fd_close: () => 0,
				fd_seek: () => 70,
				fd_fdstat_get: () => 0,
				environ_sizes_get: (e, n) => {
					const o = new DataView(f.buffer);
					return o.setUint32(e, 0, !0), o.setUint32(n, 0, !0), 0;
				},
				environ_get: () => 0,
				args_sizes_get: (e, n) => {
					const o = new DataView(f.buffer);
					return o.setUint32(e, 0, !0), o.setUint32(n, 0, !0), 0;
				},
				args_get: () => 0,
				clock_time_get: (e, n, o) => (new DataView(f.buffer).setBigUint64(o, BigInt(Math.round(performance.now() * 1e6)), !0), 0),
				random_get: (e, n) => {
					const o = new Uint8Array(f.buffer, e, n);
					return crypto.getRandomValues(o), 0;
				},
				proc_exit: (e) => {
					throw v = e, /* @__PURE__ */ new Error(`__WASI_EXIT_${e}`);
				}
			} }, L = await WebAssembly.compile(k), C = await WebAssembly.instantiate(L, E);
			f = C.exports.memory;
			try {
				C.exports._start?.();
			} catch (e) {
				if (!String(e?.message || "").startsWith("__WASI_EXIT_")) throw e;
			}
			return {
				id: t.id,
				success: v === 0,
				stdout: c,
				stderr: r,
				executionTimeMs: Math.round(performance.now() - i)
			};
		} catch (a) {
			const p = a?.message || String(a);
			return r += `${p}
`, s?.({
				id: t.id,
				type: "stderr",
				chunk: `${p}
`
			}), {
				id: t.id,
				success: !1,
				stdout: c,
				stderr: r,
				executionTimeMs: Math.round(performance.now() - i)
			};
		}
	}
	self.onmessage = async ({ data: t }) => {
		const s = await R(t, (i) => self.postMessage({ chunk: i }));
		self.postMessage({ result: s });
	};
})();
