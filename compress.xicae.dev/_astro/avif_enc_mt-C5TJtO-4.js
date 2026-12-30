var aa = (() => {
	var Or = import.meta.url;
	return (function(De = {}) {
		function jr() {
			return m.buffer != R.buffer && P(), R;
		}
		function w() {
			return m.buffer != R.buffer && P(), Br;
		}
		function Z() {
			return m.buffer != R.buffer && P(), Vr;
		}
		function Ur() {
			return m.buffer != R.buffer && P(), Lr;
		}
		function U() {
			return m.buffer != R.buffer && P(), Nr;
		}
		function g() {
			return m.buffer != R.buffer && P(), Gr;
		}
		function Be() {
			return m.buffer != R.buffer && P(), qr;
		}
		function rr() {
			return m.buffer != R.buffer && P(), zr;
		}
		var o = De, vr, er, Ve = new Promise((r, e) => {
			vr = r, er = e;
		});
		const Le = globalThis.ServiceWorkerGlobalScope !== void 0 && typeof self < "u" && globalThis.caches && globalThis.caches.default !== void 0, Ne = typeof process == "object" && process.release && process.release.name === "node";
		(Le || Ne) && (globalThis.ImageData || (globalThis.ImageData = class {
			constructor(e, t, n) {
				this.data = e, this.width = t, this.height = n;
			}
		}), import.meta.url === void 0 && (import.meta.url = "https://localhost"), typeof self < "u" && self.location === void 0 && (self.location = { href: "" }));
		var xr = Object.assign({}, o), cr = (r, e) => {
			throw e;
		}, dr = typeof window == "object", q = typeof importScripts == "function", Ge = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string", p = o.ENVIRONMENT_IS_PTHREAD || !1, W = "";
		function Hr(r) {
			return o.locateFile ? o.locateFile(r, W) : W + r;
		}
		var _r;
		(dr || q) && (q ? W = self.location.href : typeof document < "u" && document.currentScript && (W = document.currentScript.src), Or && (W = Or), W.startsWith("blob:") ? W = "" : W = W.substr(0, W.replace(/[?#].*/, "").lastIndexOf("/") + 1), q && (_r = (r) => {
			var e = new XMLHttpRequest();
			return e.open("GET", r, !1), e.responseType = "arraybuffer", e.send(null), new Uint8Array(e.response);
		}));
		var qe = o.print || (() => {}).bind(console), $ = o.printErr || (() => {}).bind(console);
		Object.assign(o, xr), xr = null, o.arguments && o.arguments, o.thisProgram && o.thisProgram, o.quit && (cr = o.quit);
		var z;
		o.wasmBinary && (z = o.wasmBinary);
		var m, Dr, tr = !1, x, R, Br, Vr, Lr, Nr, Gr, qr, zr;
		function P() {
			var r = m.buffer;
			o.HEAP8 = R = new Int8Array(r), o.HEAP16 = Vr = new Int16Array(r), o.HEAPU8 = Br = new Uint8Array(r), o.HEAPU16 = Lr = new Uint16Array(r), o.HEAP32 = Nr = new Int32Array(r), o.HEAPU32 = Gr = new Uint32Array(r), o.HEAPF32 = qr = new Float32Array(r), o.HEAPF64 = zr = new Float64Array(r);
		}
		var Kr = o.INITIAL_MEMORY || 16777216;
		if (p) m = o.wasmMemory;
		else if (o.wasmMemory) m = o.wasmMemory;
		else if (m = new WebAssembly.Memory({
			initial: Kr / 65536,
			maximum: 32768,
			shared: !0
		}), !(m.buffer instanceof SharedArrayBuffer)) throw $("requested a shared WebAssembly.Memory but the returned buffer is not a SharedArrayBuffer, indicating that while the browser has SharedArrayBuffer it does not have WebAssembly threads support - you may need to set a flag"), Ge && $("(on node you may need: --experimental-wasm-threads --experimental-wasm-bulk-memory and/or recent version)"), Error("bad memory");
		P(), Kr = m.buffer.byteLength;
		var Xr = [], Yr = [], Jr = [];
		function ze() {
			if (o.preRun) for (typeof o.preRun == "function" && (o.preRun = [o.preRun]); o.preRun.length;) Zr(o.preRun.shift());
			wr(Xr);
		}
		function Qr() {
			p || wr(Yr);
		}
		function Ke() {
			if (!p) {
				if (o.postRun) for (typeof o.postRun == "function" && (o.postRun = [o.postRun]); o.postRun.length;) Ye(o.postRun.shift());
				wr(Jr);
			}
		}
		function Zr(r) {
			Xr.unshift(r);
		}
		function Xe(r) {
			Yr.unshift(r);
		}
		function Ye(r) {
			Jr.unshift(r);
		}
		var H = 0, hr = null, K = null;
		function re(r) {
			H++, o.monitorRunDependencies?.(H);
		}
		function ee(r) {
			if (H--, o.monitorRunDependencies?.(H), H == 0 && (hr !== null && (clearInterval(hr), hr = null), K)) {
				var e = K;
				K = null, e();
			}
		}
		function pr(r) {
			o.onAbort?.(r), r = "Aborted(" + r + ")", $(r), tr = !0, x = 1, r += ". Build with -sASSERTIONS for more info.";
			var e = new WebAssembly.RuntimeError(r);
			throw er(e), e;
		}
		var Je = "data:application/octet-stream;base64,", te = (r) => r.startsWith(Je), D;
		o.locateFile ? (D = "avif_enc_mt.wasm", te(D) || (D = Hr(D))) : D = new URL("/_astro/avif_enc_mt-DFoVXd45.wasm", "" + import.meta.url).href;
		function ne(r) {
			if (r == D && z) return new Uint8Array(z);
			if (_r) return _r(r);
			throw "both async and sync fetching of the wasm failed";
		}
		function Qe(r) {
			return !z && (dr || q) && typeof fetch == "function" ? fetch(r, { credentials: "same-origin" }).then((e) => {
				if (!e.ok) throw `failed to load wasm binary file at '${r}'`;
				return e.arrayBuffer();
			}).catch(() => ne(r)) : Promise.resolve().then(() => ne(r));
		}
		function ae(r, e, t) {
			return Qe(r).then((n) => WebAssembly.instantiate(n, e)).then(t, (n) => {
				$(`failed to asynchronously prepare wasm: ${n}`), pr(n);
			});
		}
		function Ze(r, e, t, n) {
			return !r && typeof WebAssembly.instantiateStreaming == "function" && !te(e) && typeof fetch == "function" ? fetch(e, { credentials: "same-origin" }).then((a) => WebAssembly.instantiateStreaming(a, t).then(n, function(i) {
				return $(`wasm streaming compile failed: ${i}`), $("falling back to ArrayBuffer instantiation"), ae(e, t, n);
			})) : ae(e, t, n);
		}
		function rt() {
			var r = { a: In };
			function e(n, a) {
				return d = n.exports, ft(d.ia), ve = d.ka, Xe(d.ca), Dr = a, ee("wasm-instantiate"), d;
			}
			re("wasm-instantiate");
			function t(n) {
				e(n.instance, n.module);
			}
			if (o.instantiateWasm) try {
				return o.instantiateWasm(r, e);
			} catch (n) {
				$(`Module.instantiateWasm callback failed with error: ${n}`), er(n);
			}
			return Ze(z, D, r, t).catch(er), {};
		}
		var ie = { 618220: () => {
			throw new Error("Invalid bit depth. Supported values are 8, 10, or 12.");
		} };
		function mr(r) {
			this.name = "ExitStatus", this.message = `Program terminated with exit(${r})`, this.status = r;
		}
		var gr = (r) => {
			r.terminate(), r.onmessage = (e) => {};
		}, et = (r) => {
			var e = v.pthreads[r];
			delete v.pthreads[r], gr(e), Fr(r), v.runningWorkers.splice(v.runningWorkers.indexOf(e), 1), e.pthread_ptr = 0;
		}, tt = (r) => {
			v.pthreads[r].postMessage({ cmd: "cancel" });
		}, oe = (r) => {
			var e = v.pthreads[r];
			v.returnWorkerToPool(e);
		}, se = (r) => {
			var e = v.getNewWorker();
			if (!e) return 6;
			v.runningWorkers.push(e), v.pthreads[r.pthread_ptr] = e, e.pthread_ptr = r.pthread_ptr;
			var t = {
				cmd: "run",
				start_routine: r.startRoutine,
				arg: r.arg,
				pthread_ptr: r.pthread_ptr
			};
			return e.postMessage(t, r.transferList), 0;
		}, yr = 0, nr = () => ce || yr > 0, T = () => xe(), b = (r) => je(r), nt = (r) => {
			var e = T(), t = r();
			return b(e), t;
		}, at = (r) => Ue(r), it = (r, e) => e + 2097152 >>> 0 < 4194305 - !!r ? (r >>> 0) + e * 4294967296 : NaN, S = (r, e, t, ...n) => nt(() => {
			for (var a = n.length, i = at(a * 8), l = i >> 3, s = 0; s < n.length; s++) {
				var f = n[s];
				rr()[l + s] = f;
			}
			return Me(r, e, a, i, t);
		});
		function le(r) {
			if (p) return S(0, 0, 1, r);
			x = r, nr() || (v.terminateAllThreads(), o.onExit?.(r), tr = !0), cr(r, new mr(r));
		}
		var ot = (r, e) => {
			if (x = r, p) throw ue(r), "unwind";
			le(r);
		}, br = ot, fe = (r) => {
			if (r instanceof mr || r == "unwind") return x;
			cr(1, r);
		}, v = {
			unusedWorkers: [],
			runningWorkers: [],
			tlsInitFunctions: [],
			pthreads: {},
			init() {
				p ? v.initWorker() : v.initMainThread();
			},
			initMainThread() {
				for (var r = navigator.hardwareConcurrency; r--;) v.allocateUnusedWorker();
				Zr(() => {
					re("loading-workers"), v.loadWasmModuleToAllWorkers(() => ee("loading-workers"));
				});
			},
			initWorker() {
				ce = !1;
			},
			setExitStatus: (r) => x = r,
			terminateAllThreads__deps: ["$terminateWorker"],
			terminateAllThreads: () => {
				for (var r of v.runningWorkers) gr(r);
				for (var r of v.unusedWorkers) gr(r);
				v.unusedWorkers = [], v.runningWorkers = [], v.pthreads = [];
			},
			returnWorkerToPool: (r) => {
				var e = r.pthread_ptr;
				delete v.pthreads[e], v.unusedWorkers.push(r), v.runningWorkers.splice(v.runningWorkers.indexOf(r), 1), r.pthread_ptr = 0, Fr(e);
			},
			receiveObjectTransfer(r) {},
			threadInitTLS() {
				v.tlsInitFunctions.forEach((r) => r());
			},
			loadWasmModuleToWorker: (r) => new Promise((e) => {
				r.onmessage = (a) => {
					var i = a.data, l = i.cmd;
					if (i.targetThread && i.targetThread != lr()) {
						var s = v.pthreads[i.targetThread];
						s ? s.postMessage(i, i.transferList) : $(`Internal error! Worker sent a message "${l}" to target pthread ${i.targetThread}, but that thread no longer exists!`);
						return;
					}
					l === "checkMailbox" ? sr() : l === "spawnThread" ? se(i) : l === "cleanupThread" ? oe(i.thread) : l === "killThread" ? et(i.thread) : l === "cancelThread" ? tt(i.thread) : l === "loaded" ? (r.loaded = !0, e(r)) : l === "alert" ? alert(`Thread ${i.threadId}: ${i.text}`) : i.target === "setimmediate" ? r.postMessage(i) : l === "callHandler" ? o[i.handler](...i.args) : l && $(`worker sent an unknown command ${l}`);
				}, r.onerror = (a) => {
					throw $(`worker sent an error! ${a.filename}:${a.lineno}: ${a.message}`), a;
				};
				var t = [];
				for (var n of [
					"onExit",
					"onAbort",
					"print",
					"printErr"
				]) o.hasOwnProperty(n) && t.push(n);
				r.postMessage({
					cmd: "load",
					handlers: t,
					urlOrBlob: o.mainScriptUrlOrBlob,
					wasmMemory: m,
					wasmModule: Dr
				});
			}),
			loadWasmModuleToAllWorkers(r) {
				if (p) return r();
				Promise.all(v.unusedWorkers.map(v.loadWasmModuleToWorker)).then(r);
			},
			allocateUnusedWorker() {
				var r;
				if (!o.locateFile) r = new Worker(new URL("/_astro/avif_enc_mt.worker-Cugf1pO5.js", "" + import.meta.url), { type: "module" });
				else {
					var e = Hr("avif_enc_mt.worker.mjs");
					r = new Worker(e, { type: "module" });
				}
				v.unusedWorkers.push(r);
			},
			getNewWorker() {
				return v.unusedWorkers.length == 0 && (v.allocateUnusedWorker(), v.loadWasmModuleToWorker(v.unusedWorkers[0])), v.unusedWorkers.pop();
			}
		};
		o.PThread = v;
		var wr = (r) => {
			for (; r.length > 0;) r.shift()(o);
		}, st = () => {
			var r = lr(), e = g()[r + 52 >> 2], t = e - g()[r + 56 >> 2];
			Oe(e, t), b(e);
		};
		o.establishStackSpace = st;
		function ue(r) {
			if (p) return S(1, 0, 0, r);
			br(r);
		}
		var ve, y = (r) => ve.get(r), lt = (r, e) => {
			yr = 0;
			var t = y(r)(e);
			function n(a) {
				nr() ? v.setExitStatus(a) : Mr(a);
			}
			n(t);
		};
		o.invokeEntryPoint = lt;
		var ce = o.noExitRuntime || !0, ft = (r) => v.tlsInitFunctions.push(r), de = (r, e, t) => {
			for (var n = e + t, a = ""; !(e >= n);) {
				var i = r[e++];
				if (!i) return a;
				if (!(i & 128)) {
					a += String.fromCharCode(i);
					continue;
				}
				var l = r[e++] & 63;
				if ((i & 224) == 192) {
					a += String.fromCharCode((i & 31) << 6 | l);
					continue;
				}
				var s = r[e++] & 63;
				if ((i & 240) == 224 ? i = (i & 15) << 12 | l << 6 | s : i = (i & 7) << 18 | l << 12 | s << 6 | r[e++] & 63, i < 65536) a += String.fromCharCode(i);
				else {
					var f = i - 65536;
					a += String.fromCharCode(55296 | f >> 10, 56320 | f & 1023);
				}
			}
			return a;
		}, X = (r, e) => r ? de(w(), r, e) : "", ut = (r, e, t, n) => {
			pr(`Assertion failed: ${X(r)}, at: ` + [
				e ? X(e) : "unknown filename",
				t,
				n ? X(n) : "unknown function"
			]);
		}, vt = (r) => {
			Fe(r, !q, 1, !dr, 5242880, !1), v.threadInitTLS();
		}, ct = (r) => {
			p ? postMessage({
				cmd: "cleanupThread",
				thread: r
			}) : oe(r);
		};
		function _e(r, e, t, n) {
			return p ? S(2, 0, 1, r, e, t, n) : he(r, e, t, n);
		}
		var he = (r, e, t, n) => {
			if (typeof SharedArrayBuffer > "u") return $("Current environment does not support SharedArrayBuffer, pthreads are not available!"), 6;
			var a = [], i = 0;
			if (p && (a.length === 0 || i)) return _e(r, e, t, n);
			if (i) return i;
			var l = {
				startRoutine: t,
				pthread_ptr: r,
				arg: n,
				transferList: a
			};
			return p ? (l.cmd = "spawnThread", postMessage(l, a), 0) : se(l);
		}, Tr = {
			varargs: void 0,
			getStr(r) {
				return X(r);
			}
		};
		function pe(r, e, t) {
			return p ? S(3, 0, 1, r, e, t) : (Tr.varargs = t, 0);
		}
		function me(r, e, t) {
			return p ? S(4, 0, 1, r, e, t) : (Tr.varargs = t, 0);
		}
		function ge(r, e, t, n) {
			if (p) return S(5, 0, 1, r, e, t, n);
			Tr.varargs = n;
		}
		var ar = {}, Ar = (r) => {
			for (; r.length;) {
				var e = r.pop();
				r.pop()(e);
			}
		};
		function ir(r) {
			return this.fromWireType(g()[r >> 2]);
		}
		var L = {}, B = {}, or = {}, ye, be = (r) => {
			throw new ye(r);
		}, we = (r, e, t) => {
			r.forEach(function(s) {
				or[s] = e;
			});
			function n(s) {
				var f = t(s);
				f.length !== r.length && be("Mismatched type converter count");
				for (var u = 0; u < r.length; ++u) M(r[u], f[u]);
			}
			var a = new Array(e.length), i = [], l = 0;
			e.forEach((s, f) => {
				B.hasOwnProperty(s) ? a[f] = B[s] : (i.push(s), L.hasOwnProperty(s) || (L[s] = []), L[s].push(() => {
					a[f] = B[s], ++l, l === i.length && n(a);
				}));
			}), i.length === 0 && n(a);
		}, dt = (r) => {
			var e = ar[r];
			delete ar[r];
			var t = e.rawConstructor, n = e.rawDestructor, a = e.fields, i = a.map((l) => l.getterReturnType).concat(a.map((l) => l.setterArgumentType));
			we([r], i, (l) => {
				var s = {};
				return a.forEach((f, u) => {
					var c = f.fieldName, _ = l[u], h = f.getter, C = f.getterContext, N = l[u + a.length], J = f.setter, Q = f.setterContext;
					s[c] = {
						read: (F) => _.fromWireType(h(C, F)),
						write: (F, Ir) => {
							var ur = [];
							J(Q, F, N.toWireType(ur, Ir)), Ar(ur);
						}
					};
				}), [{
					name: e.name,
					fromWireType: (f) => {
						var u = {};
						for (var c in s) u[c] = s[c].read(f);
						return n(f), u;
					},
					toWireType: (f, u) => {
						for (var c in s) if (!(c in u)) throw new TypeError(`Missing field: "${c}"`);
						var _ = t();
						for (c in s) s[c].write(_, u[c]);
						return f !== null && f.push(n, _), _;
					},
					argPackAdvance: O,
					readValueFromPointer: ir,
					destructorFunction: n
				}];
			});
		}, _t = (r, e, t, n, a) => {}, ht = () => {
			for (var r = new Array(256), e = 0; e < 256; ++e) r[e] = String.fromCharCode(e);
			Te = r;
		}, Te, A = (r) => {
			for (var e = "", t = r; w()[t];) e += Te[w()[t++]];
			return e;
		}, Ae, k = (r) => {
			throw new Ae(r);
		};
		function pt(r, e, t = {}) {
			var n = e.name;
			if (r || k(`type "${n}" must have a positive integer typeid pointer`), B.hasOwnProperty(r)) {
				if (t.ignoreDuplicateRegistrations) return;
				k(`Cannot register type '${n}' twice`);
			}
			if (B[r] = e, delete or[r], L.hasOwnProperty(r)) {
				var a = L[r];
				delete L[r], a.forEach((i) => i());
			}
		}
		function M(r, e, t = {}) {
			if (!("argPackAdvance" in e)) throw new TypeError("registerType registeredInstance requires argPackAdvance");
			return pt(r, e, t);
		}
		var O = 8, mt = (r, e, t, n) => {
			e = A(e), M(r, {
				name: e,
				fromWireType: function(a) {
					return !!a;
				},
				toWireType: function(a, i) {
					return i ? t : n;
				},
				argPackAdvance: O,
				readValueFromPointer: function(a) {
					return this.fromWireType(w()[a]);
				},
				destructorFunction: null
			});
		}, kr = [], j = [], Er = (r) => {
			r > 9 && --j[r + 1] === 0 && (j[r] = void 0, kr.push(r));
		}, gt = () => j.length / 2 - 5 - kr.length, yt = () => {
			j.push(0, 1, void 0, 1, null, 1, !0, 1, !1, 1), o.count_emval_handles = gt;
		}, V = {
			toValue: (r) => (r || k("Cannot use deleted val. handle = " + r), j[r]),
			toHandle: (r) => {
				switch (r) {
					case void 0: return 2;
					case null: return 4;
					case !0: return 6;
					case !1: return 8;
					default: {
						const e = kr.pop() || j.length;
						return j[e] = r, j[e + 1] = 1, e;
					}
				}
			}
		}, bt = {
			name: "emscripten::val",
			fromWireType: (r) => {
				var e = V.toValue(r);
				return Er(r), e;
			},
			toWireType: (r, e) => V.toHandle(e),
			argPackAdvance: O,
			readValueFromPointer: ir,
			destructorFunction: null
		}, wt = (r) => M(r, bt), Tt = (r, e) => {
			switch (e) {
				case 4: return function(t) {
					return this.fromWireType(Be()[t >> 2]);
				};
				case 8: return function(t) {
					return this.fromWireType(rr()[t >> 3]);
				};
				default: throw new TypeError(`invalid float width (${e}): ${r}`);
			}
		}, At = (r, e, t) => {
			e = A(e), M(r, {
				name: e,
				fromWireType: (n) => n,
				toWireType: (n, a) => a,
				argPackAdvance: O,
				readValueFromPointer: Tt(e, t),
				destructorFunction: null
			});
		}, $r = (r, e) => Object.defineProperty(e, "name", { value: r });
		function kt(r) {
			for (var e = 1; e < r.length; ++e) if (r[e] !== null && r[e].destructorFunction === void 0) return !0;
			return !1;
		}
		function Et(r, e, t, n, a, i) {
			var l = e.length;
			l < 2 && k("argTypes array size mismatch! Must at least get return value and 'this' types!");
			var s = e[1] !== null && t !== null, f = kt(e), u = e[0].name !== "void", c = l - 2, _ = new Array(c), h = [], C = [], N = function(...J) {
				J.length !== c && k(`function ${r} called with ${J.length} arguments, expected ${c}`), C.length = 0;
				var Q;
				h.length = s ? 2 : 1, h[0] = a, s && (Q = e[1].toWireType(C, this), h[1] = Q);
				for (var F = 0; F < c; ++F) _[F] = e[F + 2].toWireType(C, J[F]), h.push(_[F]);
				var Ir = n(...h);
				function ur(ta) {
					if (f) Ar(C);
					else for (var G = s ? 1 : 2; G < e.length; G++) {
						var na = G === 1 ? Q : _[G - 2];
						e[G].destructorFunction !== null && e[G].destructorFunction(na);
					}
					if (u) return e[0].fromWireType(ta);
				}
				return ur(Ir);
			};
			return $r(r, N);
		}
		var $t = (r, e, t) => {
			if (r[e].overloadTable === void 0) {
				var n = r[e];
				r[e] = function(...a) {
					return r[e].overloadTable.hasOwnProperty(a.length) || k(`Function '${t}' called with an invalid number of arguments (${a.length}) - expects one of (${r[e].overloadTable})!`), r[e].overloadTable[a.length].apply(this, a);
				}, r[e].overloadTable = [], r[e].overloadTable[n.argCount] = n;
			}
		}, Ct = (r, e, t) => {
			o.hasOwnProperty(r) ? ((t === void 0 || o[r].overloadTable !== void 0 && o[r].overloadTable[t] !== void 0) && k(`Cannot register public name '${r}' twice`), $t(o, r, r), o.hasOwnProperty(t) && k(`Cannot register multiple overloads of a function with the same number of arguments (${t})!`), o[r].overloadTable[t] = e) : (o[r] = e, t !== void 0 && (o[r].numArguments = t));
		}, Wt = (r, e) => {
			for (var t = [], n = 0; n < r; n++) t.push(g()[e + n * 4 >> 2]);
			return t;
		}, Rt = (r, e, t) => {
			o.hasOwnProperty(r) || be("Replacing nonexistent public symbol"), o[r].overloadTable !== void 0 && t !== void 0 ? o[r].overloadTable[t] = e : (o[r] = e, o[r].argCount = t);
		}, Pt = (r, e, t) => {
			r = r.replace(/p/g, "i");
			var n = o["dynCall_" + r];
			return n(e, ...t);
		}, St = (r, e, t = []) => r.includes("j") ? Pt(r, e, t) : y(e)(...t), Ft = (r, e) => (...t) => St(r, e, t), Y = (r, e) => {
			r = A(r);
			function t() {
				return r.includes("j") ? Ft(r, e) : y(e);
			}
			var n = t();
			return typeof n != "function" && k(`unknown function pointer with signature ${r}: ${e}`), n;
		}, Mt = (r, e) => {
			var t = $r(e, function(n) {
				this.name = e, this.message = n;
				var a = new Error(n).stack;
				a !== void 0 && (this.stack = this.toString() + `
` + a.replace(/^Error(:[^\n]*)?\n/, ""));
			});
			return t.prototype = Object.create(r.prototype), t.prototype.constructor = t, t.prototype.toString = function() {
				return this.message === void 0 ? this.name : `${this.name}: ${this.message}`;
			}, t;
		}, ke, Ee = (r) => {
			var e = Se(r), t = A(e);
			return I(e), t;
		}, It = (r, e) => {
			var t = [], n = {};
			function a(i) {
				if (!n[i] && !B[i]) {
					if (or[i]) {
						or[i].forEach(a);
						return;
					}
					t.push(i), n[i] = !0;
				}
			}
			throw e.forEach(a), new ke(`${r}: ` + t.map(Ee).join([", "]));
		}, Ot = (r) => {
			r = r.trim();
			const e = r.indexOf("(");
			return e !== -1 ? r.substr(0, e) : r;
		}, jt = (r, e, t, n, a, i, l) => {
			var s = Wt(e, t);
			r = A(r), r = Ot(r), a = Y(n, a), Ct(r, function() {
				It(`Cannot call ${r} due to unbound types`, s);
			}, e - 1), we([], s, (f) => {
				var u = [f[0], null].concat(f.slice(1));
				return Rt(r, Et(r, u, null, a, i, l), e - 1), [];
			});
		}, Ut = (r, e, t) => {
			switch (e) {
				case 1: return t ? (n) => jr()[n] : (n) => w()[n];
				case 2: return t ? (n) => Z()[n >> 1] : (n) => Ur()[n >> 1];
				case 4: return t ? (n) => U()[n >> 2] : (n) => g()[n >> 2];
				default: throw new TypeError(`invalid integer width (${e}): ${r}`);
			}
		}, xt = (r, e, t, n, a) => {
			e = A(e), a === -1 && (a = 4294967295);
			var i = (u) => u;
			if (n === 0) {
				var l = 32 - 8 * t;
				i = (u) => u << l >>> l;
			}
			var s = e.includes("unsigned"), f;
			s ? f = function(u, c) {
				return this.name, c >>> 0;
			} : f = function(u, c) {
				return this.name, c;
			}, M(r, {
				name: e,
				fromWireType: i,
				toWireType: f,
				argPackAdvance: O,
				readValueFromPointer: Ut(e, t, n !== 0),
				destructorFunction: null
			});
		}, Ht = (r, e, t) => {
			var n = [
				Int8Array,
				Uint8Array,
				Int16Array,
				Uint16Array,
				Int32Array,
				Uint32Array,
				Float32Array,
				Float64Array
			][e];
			function a(i) {
				var l = g()[i >> 2], s = g()[i + 4 >> 2];
				return new n(jr().buffer, s, l);
			}
			t = A(t), M(r, {
				name: t,
				fromWireType: a,
				argPackAdvance: O,
				readValueFromPointer: a
			}, { ignoreDuplicateRegistrations: !0 });
		}, Dt = (r, e, t, n) => {
			if (!(n > 0)) return 0;
			for (var a = t, i = t + n - 1, l = 0; l < r.length; ++l) {
				var s = r.charCodeAt(l);
				if (s >= 55296 && s <= 57343) {
					var f = r.charCodeAt(++l);
					s = 65536 + ((s & 1023) << 10) | f & 1023;
				}
				if (s <= 127) {
					if (t >= i) break;
					e[t++] = s;
				} else if (s <= 2047) {
					if (t + 1 >= i) break;
					e[t++] = 192 | s >> 6, e[t++] = 128 | s & 63;
				} else if (s <= 65535) {
					if (t + 2 >= i) break;
					e[t++] = 224 | s >> 12, e[t++] = 128 | s >> 6 & 63, e[t++] = 128 | s & 63;
				} else {
					if (t + 3 >= i) break;
					e[t++] = 240 | s >> 18, e[t++] = 128 | s >> 12 & 63, e[t++] = 128 | s >> 6 & 63, e[t++] = 128 | s & 63;
				}
			}
			return e[t] = 0, t - a;
		}, Bt = (r, e, t) => Dt(r, w(), e, t), Vt = (r) => {
			for (var e = 0, t = 0; t < r.length; ++t) {
				var n = r.charCodeAt(t);
				n <= 127 ? e++ : n <= 2047 ? e += 2 : n >= 55296 && n <= 57343 ? (e += 4, ++t) : e += 3;
			}
			return e;
		}, Lt = (r, e) => {
			e = A(e);
			var t = e === "std::string";
			M(r, {
				name: e,
				fromWireType(n) {
					var a = g()[n >> 2], i = n + 4, l;
					if (t) for (var s = i, f = 0; f <= a; ++f) {
						var u = i + f;
						if (f == a || w()[u] == 0) {
							var c = u - s, _ = X(s, c);
							l === void 0 ? l = _ : (l += "\0", l += _), s = u + 1;
						}
					}
					else {
						for (var h = new Array(a), f = 0; f < a; ++f) h[f] = String.fromCharCode(w()[i + f]);
						l = h.join("");
					}
					return I(n), l;
				},
				toWireType(n, a) {
					a instanceof ArrayBuffer && (a = new Uint8Array(a));
					var i, l = typeof a == "string";
					l || a instanceof Uint8Array || a instanceof Uint8ClampedArray || a instanceof Int8Array || k("Cannot pass non-string to std::string"), t && l ? i = Vt(a) : i = a.length;
					var s = Sr(4 + i + 1), f = s + 4;
					if (g()[s >> 2] = i, t && l) Bt(a, f, i + 1);
					else if (l) for (var u = 0; u < i; ++u) {
						var c = a.charCodeAt(u);
						c > 255 && (I(f), k("String has UTF-16 code units that do not fit in 8 bits")), w()[f + u] = c;
					}
					else for (var u = 0; u < i; ++u) w()[f + u] = a[u];
					return n !== null && n.push(I, s), s;
				},
				argPackAdvance: O,
				readValueFromPointer: ir,
				destructorFunction(n) {
					I(n);
				}
			});
		}, Nt = (r, e) => {
			for (var t = "", n = 0; !(n >= e / 2); ++n) {
				var a = Z()[r + n * 2 >> 1];
				if (a == 0) break;
				t += String.fromCharCode(a);
			}
			return t;
		}, Gt = (r, e, t) => {
			if (t ??= 2147483647, t < 2) return 0;
			t -= 2;
			for (var n = e, a = t < r.length * 2 ? t / 2 : r.length, i = 0; i < a; ++i) {
				var l = r.charCodeAt(i);
				Z()[e >> 1] = l, e += 2;
			}
			return Z()[e >> 1] = 0, e - n;
		}, qt = (r) => r.length * 2, zt = (r, e) => {
			for (var t = 0, n = ""; !(t >= e / 4);) {
				var a = U()[r + t * 4 >> 2];
				if (a == 0) break;
				if (++t, a >= 65536) {
					var i = a - 65536;
					n += String.fromCharCode(55296 | i >> 10, 56320 | i & 1023);
				} else n += String.fromCharCode(a);
			}
			return n;
		}, Kt = (r, e, t) => {
			if (t ??= 2147483647, t < 4) return 0;
			for (var n = e, a = n + t - 4, i = 0; i < r.length; ++i) {
				var l = r.charCodeAt(i);
				if (l >= 55296 && l <= 57343) {
					var s = r.charCodeAt(++i);
					l = 65536 + ((l & 1023) << 10) | s & 1023;
				}
				if (U()[e >> 2] = l, e += 4, e + 4 > a) break;
			}
			return U()[e >> 2] = 0, e - n;
		}, Xt = (r) => {
			for (var e = 0, t = 0; t < r.length; ++t) {
				var n = r.charCodeAt(t);
				n >= 55296 && n <= 57343 && ++t, e += 4;
			}
			return e;
		}, Yt = (r, e, t) => {
			t = A(t);
			var n, a, i, l;
			e === 2 ? (n = Nt, a = Gt, l = qt, i = (s) => Ur()[s >> 1]) : e === 4 && (n = zt, a = Kt, l = Xt, i = (s) => g()[s >> 2]), M(r, {
				name: t,
				fromWireType: (s) => {
					for (var f = g()[s >> 2], u, c = s + 4, _ = 0; _ <= f; ++_) {
						var h = s + 4 + _ * e;
						if (_ == f || i(h) == 0) {
							var C = h - c, N = n(c, C);
							u === void 0 ? u = N : (u += "\0", u += N), c = h + e;
						}
					}
					return I(s), u;
				},
				toWireType: (s, f) => {
					typeof f != "string" && k(`Cannot pass non-string to C++ string type ${t}`);
					var u = l(f), c = Sr(4 + u + e);
					return g()[c >> 2] = u / e, a(f, c + 4, u + e), s !== null && s.push(I, c), c;
				},
				argPackAdvance: O,
				readValueFromPointer: ir,
				destructorFunction(s) {
					I(s);
				}
			});
		}, Jt = (r, e, t, n, a, i) => {
			ar[r] = {
				name: A(e),
				rawConstructor: Y(t, n),
				rawDestructor: Y(a, i),
				fields: []
			};
		}, Qt = (r, e, t, n, a, i, l, s, f, u) => {
			ar[r].fields.push({
				fieldName: A(e),
				getterReturnType: t,
				getter: Y(n, a),
				getterContext: i,
				setterArgumentType: l,
				setter: Y(s, f),
				setterContext: u
			});
		}, Zt = (r, e) => {
			e = A(e), M(r, {
				isVoid: !0,
				name: e,
				argPackAdvance: 0,
				fromWireType: () => {},
				toWireType: (t, n) => {}
			});
		}, rn = () => {
			if (!nr()) try {
				p ? Mr(x) : br(x);
			} catch (r) {
				fe(r);
			}
		}, en = (r) => {
			if (!tr) try {
				r(), rn();
			} catch (e) {
				fe(e);
			}
		}, Cr = (r) => {
			if (typeof Atomics.waitAsync == "function") {
				Atomics.waitAsync(U(), r >> 2, r).value.then(sr);
				var e = r + 128;
				Atomics.store(U(), e >> 2, 1);
			}
		};
		o.__emscripten_thread_mailbox_await = Cr;
		var sr = () => {
			var r = lr();
			r && (Cr(r), en(Ie));
		};
		o.checkMailbox = sr;
		var tn = (r, e, t) => {
			if (r == e) setTimeout(sr);
			else if (p) postMessage({
				targetThread: r,
				cmd: "checkMailbox"
			});
			else {
				var n = v.pthreads[r];
				if (!n) return;
				n.postMessage({ cmd: "checkMailbox" });
			}
		}, Wr = [], nn = (r, e, t, n, a) => {
			Wr.length = n;
			for (var i = a >> 3, l = 0; l < n; l++) Wr[l] = rr()[i + l];
			var s = e ? ie[e] : Mn[r];
			v.currentProxiedOperationCallerThread = t;
			var f = s(...Wr);
			return v.currentProxiedOperationCallerThread = 0, f;
		}, an = (r) => {}, on = () => {
			throw 1 / 0;
		}, Rr = [], sn = (r, e, t, n) => (r = Rr[r], e = V.toValue(e), r(null, e, t, n)), ln = {}, fn = (r) => {
			var e = ln[r];
			return e === void 0 ? A(r) : e;
		}, $e = () => {
			if (typeof globalThis == "object") return globalThis;
			function r(e) {
				e.$$$embind_global$$$ = e;
				var t = typeof $$$embind_global$$$ == "object" && e.$$$embind_global$$$ == e;
				return t || delete e.$$$embind_global$$$, t;
			}
			if (typeof $$$embind_global$$$ == "object" || (typeof global == "object" && r(global) ? $$$embind_global$$$ = global : typeof self == "object" && r(self) && ($$$embind_global$$$ = self), typeof $$$embind_global$$$ == "object")) return $$$embind_global$$$;
			throw Error("unable to get global object.");
		}, un = (r) => r === 0 ? V.toHandle($e()) : (r = fn(r), V.toHandle($e()[r])), vn = (r) => {
			var e = Rr.length;
			return Rr.push(r), e;
		}, cn = (r, e) => {
			var t = B[r];
			return t === void 0 && k(`${e} has unknown type ${Ee(r)}`), t;
		}, dn = (r, e) => {
			for (var t = new Array(r), n = 0; n < r; ++n) t[n] = cn(g()[e + n * 4 >> 2], "parameter " + n);
			return t;
		}, _n = Reflect.construct, hn = (r, e, t) => {
			var n = [], a = r.toWireType(n, t);
			return n.length && (g()[e >> 2] = V.toHandle(n)), a;
		}, pn = (r, e, t) => {
			var n = dn(r, e), a = n.shift();
			r--;
			var i = new Array(r), l = (s, f, u, c) => {
				for (var _ = 0, h = 0; h < r; ++h) i[h] = n[h].readValueFromPointer(c + _), _ += n[h].argPackAdvance;
				return hn(a, u, t === 1 ? _n(f, i) : f.apply(s, i));
			};
			return vn($r(`methodCaller<(${n.map((s) => s.name).join(", ")}) => ${a.name}>`, l));
		}, mn = (r) => {
			Ar(V.toValue(r)), Er(r);
		}, gn = () => {
			pr("");
		}, Pr = [], yn = (r, e) => {
			Pr.length = 0;
			for (var t; t = w()[r++];) {
				var n = t != 105;
				n &= t != 112, e += n && e % 8 ? 4 : 0, Pr.push(t == 112 ? g()[e >> 2] : t == 105 ? U()[e >> 2] : rr()[e >> 3]), e += n ? 8 : 4;
			}
			return Pr;
		}, bn = (r, e, t) => {
			var n = yn(e, t);
			return ie[r](...n);
		}, wn = (r, e, t) => bn(r, e, t), Tn = () => {}, An = () => Date.now(), kn = () => {
			yr += 1;
		}, En = () => {
			throw kn(), "unwind";
		}, $n = () => performance.timeOrigin + performance.now(), Cn = () => navigator.hardwareConcurrency, Wn = () => 2147483648, Rn = (r) => {
			var e = (r - m.buffer.byteLength + 65535) / 65536;
			try {
				return m.grow(e), P(), 1;
			} catch {}
		}, Pn = (r) => {
			var e = w().length;
			if (r >>>= 0, r <= e) return !1;
			var t = Wn();
			if (r > t) return !1;
			for (var n = (l, s) => l + (s - l % s) % s, a = 1; a <= 4; a *= 2) {
				var i = e * (1 + .2 / a);
				if (i = Math.min(i, r + 100663296), Rn(Math.min(t, n(Math.max(r, i), 65536)))) return !0;
			}
			return !1;
		};
		function Ce(r) {
			return p ? S(6, 0, 1, r) : 52;
		}
		function We(r, e, t, n) {
			return p ? S(7, 0, 1, r, e, t, n) : 52;
		}
		function Re(r, e, t, n, a) {
			return p ? S(8, 0, 1, r, e, t, n, a) : (it(e, t), 70);
		}
		var Sn = [
			null,
			[],
			[]
		], Fn = (r, e) => {
			var t = Sn[r];
			e === 0 || e === 10 ? ((r === 1 ? qe : $)(de(t, 0)), t.length = 0) : t.push(e);
		};
		function Pe(r, e, t, n) {
			if (p) return S(9, 0, 1, r, e, t, n);
			for (var a = 0, i = 0; i < t; i++) {
				var l = g()[e >> 2], s = g()[e + 4 >> 2];
				e += 8;
				for (var f = 0; f < s; f++) Fn(r, w()[l + f]);
				a += s;
			}
			return g()[n >> 2] = a, 0;
		}
		v.init(), ye = o.InternalError = class extends Error {
			constructor(e) {
				super(e), this.name = "InternalError";
			}
		}, ht(), Ae = o.BindingError = class extends Error {
			constructor(e) {
				super(e), this.name = "BindingError";
			}
		}, yt(), ke = o.UnboundTypeError = Mt(Error, "UnboundTypeError");
		var Mn = [
			le,
			ue,
			_e,
			pe,
			me,
			ge,
			Ce,
			We,
			Re,
			Pe
		], In = {
			G: ut,
			N: vt,
			q: ct,
			K: he,
			t: pe,
			R: me,
			S: ge,
			y: dt,
			A: _t,
			$: mt,
			_: wt,
			u: At,
			x: jt,
			h: xt,
			d: Ht,
			v: Lt,
			l: Yt,
			C: Jt,
			m: Qt,
			w: Zt,
			I: tn,
			L: nn,
			M: Cr,
			U: an,
			F: on,
			Z: sn,
			O: Er,
			W: un,
			Y: pn,
			X: mn,
			e: gn,
			ba: wn,
			r: Tn,
			V: An,
			T: En,
			k: $n,
			aa: Cn,
			H: Pn,
			J: br,
			s: Ce,
			Q: We,
			z: Re,
			P: Pe,
			g: Zn,
			i: zn,
			j: qn,
			B: ea,
			D: Yn,
			E: Kn,
			f: Nn,
			c: Gn,
			n: ra,
			b: Xn,
			o: Qn,
			p: Jn,
			a: m || o.wasmMemory
		}, d = rt(), Se = (r) => (Se = d.da)(r), On = o.__embind_initialize_bindings = () => (On = o.__embind_initialize_bindings = d.ea)(), lr = o._pthread_self = () => (lr = o._pthread_self = d.fa)(), Sr = (r) => (Sr = d.ga)(r), I = (r) => (I = d.ha)(r), jn = o.__emscripten_tls_init = () => (jn = o.__emscripten_tls_init = d.ia)(), Fe = o.__emscripten_thread_init = (r, e, t, n, a, i) => (Fe = o.__emscripten_thread_init = d.ja)(r, e, t, n, a, i), Un = o.__emscripten_thread_crashed = () => (Un = o.__emscripten_thread_crashed = d.la)(), Me = (r, e, t, n, a) => (Me = d.ma)(r, e, t, n, a), Fr = (r) => (Fr = d.na)(r), Mr = o.__emscripten_thread_exit = (r) => (Mr = o.__emscripten_thread_exit = d.oa)(r), Ie = () => (Ie = d.pa)(), E = (r, e) => (E = d.qa)(r, e), Oe = (r, e) => (Oe = d.ra)(r, e), je = (r) => (je = d.sa)(r), Ue = (r) => (Ue = d.ta)(r), xe = () => (xe = d.ua)(), xn = o.dynCall_jiiiiiiiii = (r, e, t, n, a, i, l, s, f, u) => (xn = o.dynCall_jiiiiiiiii = d.va)(r, e, t, n, a, i, l, s, f, u), Hn = o.dynCall_jiji = (r, e, t, n, a) => (Hn = o.dynCall_jiji = d.wa)(r, e, t, n, a), Dn = o.dynCall_iiijii = (r, e, t, n, a, i, l) => (Dn = o.dynCall_iiijii = d.xa)(r, e, t, n, a, i, l), Bn = o.dynCall_jiiiiiiii = (r, e, t, n, a, i, l, s, f) => (Bn = o.dynCall_jiiiiiiii = d.ya)(r, e, t, n, a, i, l, s, f), Vn = o.dynCall_jiiiiii = (r, e, t, n, a, i, l) => (Vn = o.dynCall_jiiiiii = d.za)(r, e, t, n, a, i, l), Ln = o.dynCall_jiiiii = (r, e, t, n, a, i) => (Ln = o.dynCall_jiiiii = d.Aa)(r, e, t, n, a, i);
		function Nn(r, e) {
			var t = T();
			try {
				y(r)(e);
			} catch (n) {
				if (b(t), n !== n + 0) throw n;
				E(1, 0);
			}
		}
		function Gn(r, e, t) {
			var n = T();
			try {
				y(r)(e, t);
			} catch (a) {
				if (b(n), a !== a + 0) throw a;
				E(1, 0);
			}
		}
		function qn(r, e, t, n, a) {
			var i = T();
			try {
				return y(r)(e, t, n, a);
			} catch (l) {
				if (b(i), l !== l + 0) throw l;
				E(1, 0);
			}
		}
		function zn(r, e, t) {
			var n = T();
			try {
				return y(r)(e, t);
			} catch (a) {
				if (b(n), a !== a + 0) throw a;
				E(1, 0);
			}
		}
		function Kn(r, e, t, n, a, i, l, s, f, u, c, _) {
			var h = T();
			try {
				return y(r)(e, t, n, a, i, l, s, f, u, c, _);
			} catch (C) {
				if (b(h), C !== C + 0) throw C;
				E(1, 0);
			}
		}
		function Xn(r, e, t, n, a) {
			var i = T();
			try {
				y(r)(e, t, n, a);
			} catch (l) {
				if (b(i), l !== l + 0) throw l;
				E(1, 0);
			}
		}
		function Yn(r, e, t, n, a, i, l, s, f, u, c) {
			var _ = T();
			try {
				return y(r)(e, t, n, a, i, l, s, f, u, c);
			} catch (h) {
				if (b(_), h !== h + 0) throw h;
				E(1, 0);
			}
		}
		function Jn(r, e, t, n, a, i, l) {
			var s = T();
			try {
				y(r)(e, t, n, a, i, l);
			} catch (f) {
				if (b(s), f !== f + 0) throw f;
				E(1, 0);
			}
		}
		function Qn(r, e, t, n, a, i) {
			var l = T();
			try {
				y(r)(e, t, n, a, i);
			} catch (s) {
				if (b(l), s !== s + 0) throw s;
				E(1, 0);
			}
		}
		function Zn(r, e) {
			var t = T();
			try {
				return y(r)(e);
			} catch (n) {
				if (b(t), n !== n + 0) throw n;
				E(1, 0);
			}
		}
		function ra(r, e, t, n) {
			var a = T();
			try {
				y(r)(e, t, n);
			} catch (i) {
				if (b(a), i !== i + 0) throw i;
				E(1, 0);
			}
		}
		function ea(r, e, t, n, a, i, l, s, f, u) {
			var c = T();
			try {
				return y(r)(e, t, n, a, i, l, s, f, u);
			} catch (_) {
				if (b(c), _ !== _ + 0) throw _;
				E(1, 0);
			}
		}
		o.wasmMemory = m, o.keepRuntimeAlive = nr, o.ExitStatus = mr, o.PThread = v;
		var fr;
		K = function r() {
			fr || He(), fr || (K = r);
		};
		function He() {
			if (H > 0) return;
			if (p) {
				vr(o), Qr(), startWorker(o);
				return;
			}
			if (ze(), H > 0) return;
			function r() {
				fr || (fr = !0, o.calledRun = !0, !tr && (Qr(), vr(o), o.onRuntimeInitialized && o.onRuntimeInitialized(), Ke()));
			}
			o.setStatus ? (o.setStatus("Running..."), setTimeout(function() {
				setTimeout(function() {
					o.setStatus("");
				}, 1), r();
			}, 1)) : r();
		}
		if (o.preInit) for (typeof o.preInit == "function" && (o.preInit = [o.preInit]); o.preInit.length > 0;) o.preInit.pop()();
		return He(), Ve;
	});
})();
export { aa as default };
