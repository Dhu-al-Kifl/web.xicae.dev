var Gt = (() => {
	var hr = import.meta.url;
	return (function(Lr = {}) {
		var l = Lr, pr, G, qr = new Promise((r, e) => {
			pr = r, G = e;
		});
		const Gr = globalThis.ServiceWorkerGlobalScope !== void 0 && typeof self < "u" && globalThis.caches && globalThis.caches.default !== void 0, Jr = typeof process == "object" && process.release && process.release.name === "node";
		(Gr || Jr) && (globalThis.ImageData || (globalThis.ImageData = class {
			constructor(e, t, n) {
				this.data = e, this.width = t, this.height = n;
			}
		}), import.meta.url === void 0 && (import.meta.url = "https://localhost"), typeof self < "u" && self.location === void 0 && (self.location = { href: "" }));
		var _r = Object.assign({}, l), gr = typeof window == "object", J = typeof importScripts == "function";
		typeof process == "object" && typeof process.versions == "object" && process.versions.node;
		var $ = "";
		function Kr(r) {
			return l.locateFile ? l.locateFile(r, $) : $ + r;
		}
		var x;
		(gr || J) && (J ? $ = self.location.href : typeof document < "u" && document.currentScript && ($ = document.currentScript.src), hr && ($ = hr), $.startsWith("blob:") ? $ = "" : $ = $.substr(0, $.replace(/[?#].*/, "").lastIndexOf("/") + 1), J && (x = (r) => {
			var e = new XMLHttpRequest();
			return e.open("GET", r, !1), e.responseType = "arraybuffer", e.send(null), new Uint8Array(e.response);
		}));
		var Xr = l.print || (() => {}).bind(console), U = l.printErr || (() => {}).bind(console);
		Object.assign(l, _r), _r = null, l.arguments && l.arguments, l.thisProgram && l.thisProgram, l.quit && l.quit;
		var H;
		l.wasmBinary && (H = l.wasmBinary);
		var K, yr = !1, rr, _, M, er, I, h, mr, tr;
		function br() {
			var r = K.buffer;
			l.HEAP8 = rr = new Int8Array(r), l.HEAP16 = M = new Int16Array(r), l.HEAPU8 = _ = new Uint8Array(r), l.HEAPU16 = er = new Uint16Array(r), l.HEAP32 = I = new Int32Array(r), l.HEAPU32 = h = new Uint32Array(r), l.HEAPF32 = mr = new Float32Array(r), l.HEAPF64 = tr = new Float64Array(r);
		}
		var wr = [], Tr = [], Ar = [];
		function Yr() {
			if (l.preRun) for (typeof l.preRun == "function" && (l.preRun = [l.preRun]); l.preRun.length;) zr(l.preRun.shift());
			ir(wr);
		}
		function Qr() {
			ir(Tr);
		}
		function Zr() {
			if (l.postRun) for (typeof l.postRun == "function" && (l.postRun = [l.postRun]); l.postRun.length;) re(l.postRun.shift());
			ir(Ar);
		}
		function zr(r) {
			wr.unshift(r);
		}
		function xr(r) {
			Tr.unshift(r);
		}
		function re(r) {
			Ar.unshift(r);
		}
		var F = 0, nr = null, B = null;
		function ee(r) {
			F++, l.monitorRunDependencies?.(F);
		}
		function te(r) {
			if (F--, l.monitorRunDependencies?.(F), F == 0 && (nr !== null && (clearInterval(nr), nr = null), B)) {
				var e = B;
				B = null, e();
			}
		}
		function $r(r) {
			l.onAbort?.(r), r = "Aborted(" + r + ")", U(r), yr = !0, r += ". Build with -sASSERTIONS for more info.";
			var e = new WebAssembly.RuntimeError(r);
			throw G(e), e;
		}
		var ne = "data:application/octet-stream;base64,", Cr = (r) => r.startsWith(ne), S;
		l.locateFile ? (S = "avif_enc.wasm", Cr(S) || (S = Kr(S))) : S = new URL("/_astro/avif_enc-Co4TcJko.wasm", "" + import.meta.url).href;
		function Er(r) {
			if (r == S && H) return new Uint8Array(H);
			if (x) return x(r);
			throw "both async and sync fetching of the wasm failed";
		}
		function ie(r) {
			return !H && (gr || J) && typeof fetch == "function" ? fetch(r, { credentials: "same-origin" }).then((e) => {
				if (!e.ok) throw `failed to load wasm binary file at '${r}'`;
				return e.arrayBuffer();
			}).catch(() => Er(r)) : Promise.resolve().then(() => Er(r));
		}
		function Rr(r, e, t) {
			return ie(r).then((n) => WebAssembly.instantiate(n, e)).then(t, (n) => {
				U(`failed to asynchronously prepare wasm: ${n}`), $r(n);
			});
		}
		function ae(r, e, t, n) {
			return !r && typeof WebAssembly.instantiateStreaming == "function" && !Cr(e) && typeof fetch == "function" ? fetch(e, { credentials: "same-origin" }).then((i) => WebAssembly.instantiateStreaming(i, t).then(n, function(a) {
				return U(`wasm streaming compile failed: ${a}`), U("falling back to ArrayBuffer instantiation"), Rr(e, t, n);
			})) : Rr(e, t, n);
		}
		function oe() {
			var r = { a: Ct };
			function e(n, i) {
				return p = n.exports, K = p.P, br(), Ir = p.U, xr(p.Q), te("wasm-instantiate"), p;
			}
			ee("wasm-instantiate");
			function t(n) {
				e(n.instance);
			}
			if (l.instantiateWasm) try {
				return l.instantiateWasm(r, e);
			} catch (n) {
				U(`Module.instantiateWasm callback failed with error: ${n}`), G(n);
			}
			return ae(H, S, r, t).catch(G), {};
		}
		var se = { 617256: () => {
			throw new Error("Invalid bit depth. Supported values are 8, 10, or 12.");
		} }, ir = (r) => {
			for (; r.length > 0;) r.shift()(l);
		};
		l.noExitRuntime;
		var T = (r) => Mr(r), A = () => Br(), Pr = (r, e, t) => {
			for (var n = e + t, i = ""; !(e >= n);) {
				var a = r[e++];
				if (!a) return i;
				if (!(a & 128)) {
					i += String.fromCharCode(a);
					continue;
				}
				var s = r[e++] & 63;
				if ((a & 224) == 192) {
					i += String.fromCharCode((a & 31) << 6 | s);
					continue;
				}
				var o = r[e++] & 63;
				if ((a & 240) == 224 ? a = (a & 15) << 12 | s << 6 | o : a = (a & 7) << 18 | s << 12 | o << 6 | r[e++] & 63, a < 65536) i += String.fromCharCode(a);
				else {
					var v = a - 65536;
					i += String.fromCharCode(55296 | v >> 10, 56320 | v & 1023);
				}
			}
			return i;
		}, kr = (r, e) => r ? Pr(_, r, e) : "", ar = {
			varargs: void 0,
			getStr(r) {
				return kr(r);
			}
		};
		function le(r, e, t) {
			return ar.varargs = t, 0;
		}
		function ve(r, e, t) {
			return ar.varargs = t, 0;
		}
		function fe(r, e, t, n) {
			ar.varargs = n;
		}
		var X = {}, or = (r) => {
			for (; r.length;) {
				var e = r.pop();
				r.pop()(e);
			}
		};
		function Y(r) {
			return this.fromWireType(h[r >> 2]);
		}
		var O = {}, W = {}, Q = {}, Fr, Sr = (r) => {
			throw new Fr(r);
		}, Wr = (r, e, t) => {
			r.forEach(function(o) {
				Q[o] = e;
			});
			function n(o) {
				var v = t(o);
				v.length !== r.length && Sr("Mismatched type converter count");
				for (var f = 0; f < r.length; ++f) E(r[f], v[f]);
			}
			var i = new Array(e.length), a = [], s = 0;
			e.forEach((o, v) => {
				W.hasOwnProperty(o) ? i[v] = W[o] : (a.push(o), O.hasOwnProperty(o) || (O[o] = []), O[o].push(() => {
					i[v] = W[o], ++s, s === a.length && n(i);
				}));
			}), a.length === 0 && n(i);
		}, ce = (r) => {
			var e = X[r];
			delete X[r];
			var t = e.rawConstructor, n = e.rawDestructor, i = e.fields, a = i.map((s) => s.getterReturnType).concat(i.map((s) => s.setterArgumentType));
			Wr([r], a, (s) => {
				var o = {};
				return i.forEach((v, f) => {
					var c = v.fieldName, u = s[f], d = v.getter, w = v.getterContext, D = s[f + i.length], L = v.setter, q = v.setterContext;
					o[c] = {
						read: (C) => u.fromWireType(d(w, C)),
						write: (C, dr) => {
							var z = [];
							L(q, C, D.toWireType(z, dr)), or(z);
						}
					};
				}), [{
					name: e.name,
					fromWireType: (v) => {
						var f = {};
						for (var c in o) f[c] = o[c].read(v);
						return n(v), f;
					},
					toWireType: (v, f) => {
						for (var c in o) if (!(c in f)) throw new TypeError(`Missing field: "${c}"`);
						var u = t();
						for (c in o) o[c].write(u, f[c]);
						return v !== null && v.push(n, u), u;
					},
					argPackAdvance: P,
					readValueFromPointer: Y,
					destructorFunction: n
				}];
			});
		}, ue = (r, e, t, n, i) => {}, de = () => {
			for (var r = new Array(256), e = 0; e < 256; ++e) r[e] = String.fromCharCode(e);
			jr = r;
		}, jr, g = (r) => {
			for (var e = "", t = r; _[t];) e += jr[_[t++]];
			return e;
		}, Ur, y = (r) => {
			throw new Ur(r);
		};
		function he(r, e, t = {}) {
			var n = e.name;
			if (r || y(`type "${n}" must have a positive integer typeid pointer`), W.hasOwnProperty(r)) {
				if (t.ignoreDuplicateRegistrations) return;
				y(`Cannot register type '${n}' twice`);
			}
			if (W[r] = e, delete Q[r], O.hasOwnProperty(r)) {
				var i = O[r];
				delete O[r], i.forEach((a) => a());
			}
		}
		function E(r, e, t = {}) {
			if (!("argPackAdvance" in e)) throw new TypeError("registerType registeredInstance requires argPackAdvance");
			return he(r, e, t);
		}
		var P = 8, pe = (r, e, t, n) => {
			e = g(e), E(r, {
				name: e,
				fromWireType: function(i) {
					return !!i;
				},
				toWireType: function(i, a) {
					return a ? t : n;
				},
				argPackAdvance: P,
				readValueFromPointer: function(i) {
					return this.fromWireType(_[i]);
				},
				destructorFunction: null
			});
		}, sr = [], k = [], lr = (r) => {
			r > 9 && --k[r + 1] === 0 && (k[r] = void 0, sr.push(r));
		}, _e = () => k.length / 2 - 5 - sr.length, ge = () => {
			k.push(0, 1, void 0, 1, null, 1, !0, 1, !1, 1), l.count_emval_handles = _e;
		}, j = {
			toValue: (r) => (r || y("Cannot use deleted val. handle = " + r), k[r]),
			toHandle: (r) => {
				switch (r) {
					case void 0: return 2;
					case null: return 4;
					case !0: return 6;
					case !1: return 8;
					default: {
						const e = sr.pop() || k.length;
						return k[e] = r, k[e + 1] = 1, e;
					}
				}
			}
		}, ye = {
			name: "emscripten::val",
			fromWireType: (r) => {
				var e = j.toValue(r);
				return lr(r), e;
			},
			toWireType: (r, e) => j.toHandle(e),
			argPackAdvance: P,
			readValueFromPointer: Y,
			destructorFunction: null
		}, me = (r) => E(r, ye), be = (r, e) => {
			switch (e) {
				case 4: return function(t) {
					return this.fromWireType(mr[t >> 2]);
				};
				case 8: return function(t) {
					return this.fromWireType(tr[t >> 3]);
				};
				default: throw new TypeError(`invalid float width (${e}): ${r}`);
			}
		}, we = (r, e, t) => {
			e = g(e), E(r, {
				name: e,
				fromWireType: (n) => n,
				toWireType: (n, i) => i,
				argPackAdvance: P,
				readValueFromPointer: be(e, t),
				destructorFunction: null
			});
		}, vr = (r, e) => Object.defineProperty(e, "name", { value: r });
		function Te(r) {
			for (var e = 1; e < r.length; ++e) if (r[e] !== null && r[e].destructorFunction === void 0) return !0;
			return !1;
		}
		function Ae(r, e, t, n, i, a) {
			var s = e.length;
			s < 2 && y("argTypes array size mismatch! Must at least get return value and 'this' types!");
			var o = e[1] !== null && t !== null, v = Te(e), f = e[0].name !== "void", c = s - 2, u = new Array(c), d = [], w = [], D = function(...L) {
				L.length !== c && y(`function ${r} called with ${L.length} arguments, expected ${c}`), w.length = 0;
				var q;
				d.length = o ? 2 : 1, d[0] = i, o && (q = e[1].toWireType(w, this), d[1] = q);
				for (var C = 0; C < c; ++C) u[C] = e[C + 2].toWireType(w, L[C]), d.push(u[C]);
				var dr = n(...d);
				function z(Lt) {
					if (v) or(w);
					else for (var V = o ? 1 : 2; V < e.length; V++) {
						var qt = V === 1 ? q : u[V - 2];
						e[V].destructorFunction !== null && e[V].destructorFunction(qt);
					}
					if (f) return e[0].fromWireType(Lt);
				}
				return z(dr);
			};
			return vr(r, D);
		}
		var $e = (r, e, t) => {
			if (r[e].overloadTable === void 0) {
				var n = r[e];
				r[e] = function(...i) {
					return r[e].overloadTable.hasOwnProperty(i.length) || y(`Function '${t}' called with an invalid number of arguments (${i.length}) - expects one of (${r[e].overloadTable})!`), r[e].overloadTable[i.length].apply(this, i);
				}, r[e].overloadTable = [], r[e].overloadTable[n.argCount] = n;
			}
		}, Ce = (r, e, t) => {
			l.hasOwnProperty(r) ? ((t === void 0 || l[r].overloadTable !== void 0 && l[r].overloadTable[t] !== void 0) && y(`Cannot register public name '${r}' twice`), $e(l, r, r), l.hasOwnProperty(t) && y(`Cannot register multiple overloads of a function with the same number of arguments (${t})!`), l[r].overloadTable[t] = e) : (l[r] = e, t !== void 0 && (l[r].numArguments = t));
		}, Ee = (r, e) => {
			for (var t = [], n = 0; n < r; n++) t.push(h[e + n * 4 >> 2]);
			return t;
		}, Re = (r, e, t) => {
			l.hasOwnProperty(r) || Sr("Replacing nonexistent public symbol"), l[r].overloadTable !== void 0 && t !== void 0 ? l[r].overloadTable[t] = e : (l[r] = e, l[r].argCount = t);
		}, Pe = (r, e, t) => {
			r = r.replace(/p/g, "i");
			var n = l["dynCall_" + r];
			return n(e, ...t);
		}, Ir, m = (r) => Ir.get(r), ke = (r, e, t = []) => r.includes("j") ? Pe(r, e, t) : m(e)(...t), Fe = (r, e) => (...t) => ke(r, e, t), N = (r, e) => {
			r = g(r);
			function t() {
				return r.includes("j") ? Fe(r, e) : m(e);
			}
			var n = t();
			return typeof n != "function" && y(`unknown function pointer with signature ${r}: ${e}`), n;
		}, Se = (r, e) => {
			var t = vr(e, function(n) {
				this.name = e, this.message = n;
				var i = new Error(n).stack;
				i !== void 0 && (this.stack = this.toString() + `
` + i.replace(/^Error(:[^\n]*)?\n/, ""));
			});
			return t.prototype = Object.create(r.prototype), t.prototype.constructor = t, t.prototype.toString = function() {
				return this.message === void 0 ? this.name : `${this.name}: ${this.message}`;
			}, t;
		}, Or, Dr = (r) => {
			var e = Hr(r), t = g(e);
			return R(e), t;
		}, We = (r, e) => {
			var t = [], n = {};
			function i(a) {
				if (!n[a] && !W[a]) {
					if (Q[a]) {
						Q[a].forEach(i);
						return;
					}
					t.push(a), n[a] = !0;
				}
			}
			throw e.forEach(i), new Or(`${r}: ` + t.map(Dr).join([", "]));
		}, je = (r) => {
			r = r.trim();
			const e = r.indexOf("(");
			return e !== -1 ? r.substr(0, e) : r;
		}, Ue = (r, e, t, n, i, a, s) => {
			var o = Ee(e, t);
			r = g(r), r = je(r), i = N(n, i), Ce(r, function() {
				We(`Cannot call ${r} due to unbound types`, o);
			}, e - 1), Wr([], o, (v) => {
				var f = [v[0], null].concat(v.slice(1));
				return Re(r, Ae(r, f, null, i, a, s), e - 1), [];
			});
		}, Ie = (r, e, t) => {
			switch (e) {
				case 1: return t ? (n) => rr[n] : (n) => _[n];
				case 2: return t ? (n) => M[n >> 1] : (n) => er[n >> 1];
				case 4: return t ? (n) => I[n >> 2] : (n) => h[n >> 2];
				default: throw new TypeError(`invalid integer width (${e}): ${r}`);
			}
		}, Oe = (r, e, t, n, i) => {
			e = g(e), i === -1 && (i = 4294967295);
			var a = (f) => f;
			if (n === 0) {
				var s = 32 - 8 * t;
				a = (f) => f << s >>> s;
			}
			var o = e.includes("unsigned"), v;
			o ? v = function(f, c) {
				return this.name, c >>> 0;
			} : v = function(f, c) {
				return this.name, c;
			}, E(r, {
				name: e,
				fromWireType: a,
				toWireType: v,
				argPackAdvance: P,
				readValueFromPointer: Ie(e, t, n !== 0),
				destructorFunction: null
			});
		}, De = (r, e, t) => {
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
			function i(a) {
				var s = h[a >> 2], o = h[a + 4 >> 2];
				return new n(rr.buffer, o, s);
			}
			t = g(t), E(r, {
				name: t,
				fromWireType: i,
				argPackAdvance: P,
				readValueFromPointer: i
			}, { ignoreDuplicateRegistrations: !0 });
		}, Ve = (r, e, t, n) => {
			if (!(n > 0)) return 0;
			for (var i = t, a = t + n - 1, s = 0; s < r.length; ++s) {
				var o = r.charCodeAt(s);
				if (o >= 55296 && o <= 57343) {
					var v = r.charCodeAt(++s);
					o = 65536 + ((o & 1023) << 10) | v & 1023;
				}
				if (o <= 127) {
					if (t >= a) break;
					e[t++] = o;
				} else if (o <= 2047) {
					if (t + 1 >= a) break;
					e[t++] = 192 | o >> 6, e[t++] = 128 | o & 63;
				} else if (o <= 65535) {
					if (t + 2 >= a) break;
					e[t++] = 224 | o >> 12, e[t++] = 128 | o >> 6 & 63, e[t++] = 128 | o & 63;
				} else {
					if (t + 3 >= a) break;
					e[t++] = 240 | o >> 18, e[t++] = 128 | o >> 12 & 63, e[t++] = 128 | o >> 6 & 63, e[t++] = 128 | o & 63;
				}
			}
			return e[t] = 0, t - i;
		}, He = (r, e, t) => Ve(r, _, e, t), Me = (r) => {
			for (var e = 0, t = 0; t < r.length; ++t) {
				var n = r.charCodeAt(t);
				n <= 127 ? e++ : n <= 2047 ? e += 2 : n >= 55296 && n <= 57343 ? (e += 4, ++t) : e += 3;
			}
			return e;
		}, Be = (r, e) => {
			e = g(e);
			var t = e === "std::string";
			E(r, {
				name: e,
				fromWireType(n) {
					var i = h[n >> 2], a = n + 4, s;
					if (t) for (var o = a, v = 0; v <= i; ++v) {
						var f = a + v;
						if (v == i || _[f] == 0) {
							var c = f - o, u = kr(o, c);
							s === void 0 ? s = u : (s += "\0", s += u), o = f + 1;
						}
					}
					else {
						for (var d = new Array(i), v = 0; v < i; ++v) d[v] = String.fromCharCode(_[a + v]);
						s = d.join("");
					}
					return R(n), s;
				},
				toWireType(n, i) {
					i instanceof ArrayBuffer && (i = new Uint8Array(i));
					var a, s = typeof i == "string";
					s || i instanceof Uint8Array || i instanceof Uint8ClampedArray || i instanceof Int8Array || y("Cannot pass non-string to std::string"), t && s ? a = Me(i) : a = i.length;
					var o = ur(4 + a + 1), v = o + 4;
					if (h[o >> 2] = a, t && s) He(i, v, a + 1);
					else if (s) for (var f = 0; f < a; ++f) {
						var c = i.charCodeAt(f);
						c > 255 && (R(v), y("String has UTF-16 code units that do not fit in 8 bits")), _[v + f] = c;
					}
					else for (var f = 0; f < a; ++f) _[v + f] = i[f];
					return n !== null && n.push(R, o), o;
				},
				argPackAdvance: P,
				readValueFromPointer: Y,
				destructorFunction(n) {
					R(n);
				}
			});
		}, Ne = (r, e) => {
			for (var t = "", n = 0; !(n >= e / 2); ++n) {
				var i = M[r + n * 2 >> 1];
				if (i == 0) break;
				t += String.fromCharCode(i);
			}
			return t;
		}, Le = (r, e, t) => {
			if (t ??= 2147483647, t < 2) return 0;
			t -= 2;
			for (var n = e, i = t < r.length * 2 ? t / 2 : r.length, a = 0; a < i; ++a) {
				var s = r.charCodeAt(a);
				M[e >> 1] = s, e += 2;
			}
			return M[e >> 1] = 0, e - n;
		}, qe = (r) => r.length * 2, Ge = (r, e) => {
			for (var t = 0, n = ""; !(t >= e / 4);) {
				var i = I[r + t * 4 >> 2];
				if (i == 0) break;
				if (++t, i >= 65536) {
					var a = i - 65536;
					n += String.fromCharCode(55296 | a >> 10, 56320 | a & 1023);
				} else n += String.fromCharCode(i);
			}
			return n;
		}, Je = (r, e, t) => {
			if (t ??= 2147483647, t < 4) return 0;
			for (var n = e, i = n + t - 4, a = 0; a < r.length; ++a) {
				var s = r.charCodeAt(a);
				if (s >= 55296 && s <= 57343) {
					var o = r.charCodeAt(++a);
					s = 65536 + ((s & 1023) << 10) | o & 1023;
				}
				if (I[e >> 2] = s, e += 4, e + 4 > i) break;
			}
			return I[e >> 2] = 0, e - n;
		}, Ke = (r) => {
			for (var e = 0, t = 0; t < r.length; ++t) {
				var n = r.charCodeAt(t);
				n >= 55296 && n <= 57343 && ++t, e += 4;
			}
			return e;
		}, Xe = (r, e, t) => {
			t = g(t);
			var n, i, a, s;
			e === 2 ? (n = Ne, i = Le, s = qe, a = (o) => er[o >> 1]) : e === 4 && (n = Ge, i = Je, s = Ke, a = (o) => h[o >> 2]), E(r, {
				name: t,
				fromWireType: (o) => {
					for (var v = h[o >> 2], f, c = o + 4, u = 0; u <= v; ++u) {
						var d = o + 4 + u * e;
						if (u == v || a(d) == 0) {
							var w = d - c, D = n(c, w);
							f === void 0 ? f = D : (f += "\0", f += D), c = d + e;
						}
					}
					return R(o), f;
				},
				toWireType: (o, v) => {
					typeof v != "string" && y(`Cannot pass non-string to C++ string type ${t}`);
					var f = s(v), c = ur(4 + f + e);
					return h[c >> 2] = f / e, i(v, c + 4, f + e), o !== null && o.push(R, c), c;
				},
				argPackAdvance: P,
				readValueFromPointer: Y,
				destructorFunction(o) {
					R(o);
				}
			});
		}, Ye = (r, e, t, n, i, a) => {
			X[r] = {
				name: g(e),
				rawConstructor: N(t, n),
				rawDestructor: N(i, a),
				fields: []
			};
		}, Qe = (r, e, t, n, i, a, s, o, v, f) => {
			X[r].fields.push({
				fieldName: g(e),
				getterReturnType: t,
				getter: N(n, i),
				getterContext: a,
				setterArgumentType: s,
				setter: N(o, v),
				setterContext: f
			});
		}, Ze = (r, e) => {
			e = g(e), E(r, {
				isVoid: !0,
				name: e,
				argPackAdvance: 0,
				fromWireType: () => {},
				toWireType: (t, n) => {}
			});
		}, ze = () => {
			throw 1 / 0;
		}, fr = [], xe = (r, e, t, n) => (r = fr[r], e = j.toValue(e), r(null, e, t, n)), rt = {}, et = (r) => {
			var e = rt[r];
			return e === void 0 ? g(r) : e;
		}, Vr = () => {
			if (typeof globalThis == "object") return globalThis;
			function r(e) {
				e.$$$embind_global$$$ = e;
				var t = typeof $$$embind_global$$$ == "object" && e.$$$embind_global$$$ == e;
				return t || delete e.$$$embind_global$$$, t;
			}
			if (typeof $$$embind_global$$$ == "object" || (typeof global == "object" && r(global) ? $$$embind_global$$$ = global : typeof self == "object" && r(self) && ($$$embind_global$$$ = self), typeof $$$embind_global$$$ == "object")) return $$$embind_global$$$;
			throw Error("unable to get global object.");
		}, tt = (r) => r === 0 ? j.toHandle(Vr()) : (r = et(r), j.toHandle(Vr()[r])), nt = (r) => {
			var e = fr.length;
			return fr.push(r), e;
		}, it = (r, e) => {
			var t = W[r];
			return t === void 0 && y(`${e} has unknown type ${Dr(r)}`), t;
		}, at = (r, e) => {
			for (var t = new Array(r), n = 0; n < r; ++n) t[n] = it(h[e + n * 4 >> 2], "parameter " + n);
			return t;
		}, ot = Reflect.construct, st = (r, e, t) => {
			var n = [], i = r.toWireType(n, t);
			return n.length && (h[e >> 2] = j.toHandle(n)), i;
		}, lt = (r, e, t) => {
			var n = at(r, e), i = n.shift();
			r--;
			var a = new Array(r), s = (o, v, f, c) => {
				for (var u = 0, d = 0; d < r; ++d) a[d] = n[d].readValueFromPointer(c + u), u += n[d].argPackAdvance;
				return st(i, f, t === 1 ? ot(v, a) : v.apply(o, a));
			};
			return nt(vr(`methodCaller<(${n.map((o) => o.name).join(", ")}) => ${i.name}>`, s));
		}, vt = (r) => {
			or(j.toValue(r)), lr(r);
		}, ft = () => {
			$r("");
		}, cr = [], ct = (r, e) => {
			cr.length = 0;
			for (var t; t = _[r++];) {
				var n = t != 105;
				n &= t != 112, e += n && e % 8 ? 4 : 0, cr.push(t == 112 ? h[e >> 2] : t == 105 ? I[e >> 2] : tr[e >> 3]), e += n ? 8 : 4;
			}
			return cr;
		}, ut = (r, e, t) => {
			var n = ct(e, t);
			return se[r](...n);
		}, dt = (r, e, t) => ut(r, e, t), ht = () => Date.now(), pt = () => 2147483648, _t = (r) => {
			var e = (r - K.buffer.byteLength + 65535) / 65536;
			try {
				return K.grow(e), br(), 1;
			} catch {}
		}, gt = (r) => {
			var e = _.length;
			r >>>= 0;
			var t = pt();
			if (r > t) return !1;
			for (var n = (s, o) => s + (o - s % o) % o, i = 1; i <= 4; i *= 2) {
				var a = e * (1 + .2 / i);
				if (a = Math.min(a, r + 100663296), _t(Math.min(t, n(Math.max(r, a), 65536)))) return !0;
			}
			return !1;
		}, yt = (r) => 52, mt = (r, e, t, n) => 52, bt = (r, e) => e + 2097152 >>> 0 < 4194305 - !!r ? (r >>> 0) + e * 4294967296 : NaN;
		function wt(r, e, t, n, i) {
			return bt(e, t), 70;
		}
		var Tt = [
			null,
			[],
			[]
		], At = (r, e) => {
			var t = Tt[r];
			e === 0 || e === 10 ? ((r === 1 ? Xr : U)(Pr(t, 0)), t.length = 0) : t.push(e);
		}, $t = (r, e, t, n) => {
			for (var i = 0, a = 0; a < t; a++) {
				var s = h[e >> 2], o = h[e + 4 >> 2];
				e += 8;
				for (var v = 0; v < o; v++) At(r, _[s + v]);
				i += o;
			}
			return h[n >> 2] = i, 0;
		};
		Fr = l.InternalError = class extends Error {
			constructor(e) {
				super(e), this.name = "InternalError";
			}
		}, de(), Ur = l.BindingError = class extends Error {
			constructor(e) {
				super(e), this.name = "BindingError";
			}
		}, ge(), Or = l.UnboundTypeError = Se(Error, "UnboundTypeError");
		var Ct = {
			p: le,
			F: ve,
			G: fe,
			u: ce,
			w: ue,
			r: pe,
			M: me,
			q: we,
			t: Ue,
			f: Oe,
			b: De,
			j: Be,
			i: Xe,
			A: Ye,
			k: Qe,
			s: Ze,
			B: ze,
			L: xe,
			H: lr,
			N: tt,
			K: lt,
			J: vt,
			c: ft,
			O: dt,
			I: ht,
			C: gt,
			o: yt,
			E: mt,
			v: wt,
			D: $t,
			e: It,
			g: Ut,
			x: Nt,
			y: Vt,
			z: Ot,
			h: Wt,
			d: jt,
			l: Bt,
			a: Dt,
			m: Mt,
			n: Ht
		}, p = oe(), Hr = (r) => (Hr = p.R)(r), ur = (r) => (ur = p.S)(r), R = (r) => (R = p.T)(r), b = (r, e) => (b = p.V)(r, e), Mr = (r) => (Mr = p.W)(r), Br = () => (Br = p.X)(), Et = l.dynCall_jiiiiiiiii = (r, e, t, n, i, a, s, o, v, f) => (Et = l.dynCall_jiiiiiiiii = p.Y)(r, e, t, n, i, a, s, o, v, f), Rt = l.dynCall_jiji = (r, e, t, n, i) => (Rt = l.dynCall_jiji = p.Z)(r, e, t, n, i), Pt = l.dynCall_iiijii = (r, e, t, n, i, a, s) => (Pt = l.dynCall_iiijii = p._)(r, e, t, n, i, a, s), kt = l.dynCall_jiiiiiiii = (r, e, t, n, i, a, s, o, v) => (kt = l.dynCall_jiiiiiiii = p.$)(r, e, t, n, i, a, s, o, v), Ft = l.dynCall_jiiiiii = (r, e, t, n, i, a, s) => (Ft = l.dynCall_jiiiiii = p.aa)(r, e, t, n, i, a, s), St = l.dynCall_jiiiii = (r, e, t, n, i, a) => (St = l.dynCall_jiiiii = p.ba)(r, e, t, n, i, a);
		function Wt(r, e) {
			var t = A();
			try {
				m(r)(e);
			} catch (n) {
				if (T(t), n !== n + 0) throw n;
				b(1, 0);
			}
		}
		function jt(r, e, t) {
			var n = A();
			try {
				m(r)(e, t);
			} catch (i) {
				if (T(n), i !== i + 0) throw i;
				b(1, 0);
			}
		}
		function Ut(r, e, t, n, i) {
			var a = A();
			try {
				return m(r)(e, t, n, i);
			} catch (s) {
				if (T(a), s !== s + 0) throw s;
				b(1, 0);
			}
		}
		function It(r, e, t) {
			var n = A();
			try {
				return m(r)(e, t);
			} catch (i) {
				if (T(n), i !== i + 0) throw i;
				b(1, 0);
			}
		}
		function Ot(r, e, t, n, i, a, s, o, v, f, c, u) {
			var d = A();
			try {
				return m(r)(e, t, n, i, a, s, o, v, f, c, u);
			} catch (w) {
				if (T(d), w !== w + 0) throw w;
				b(1, 0);
			}
		}
		function Dt(r, e, t, n, i) {
			var a = A();
			try {
				m(r)(e, t, n, i);
			} catch (s) {
				if (T(a), s !== s + 0) throw s;
				b(1, 0);
			}
		}
		function Vt(r, e, t, n, i, a, s, o, v, f, c) {
			var u = A();
			try {
				return m(r)(e, t, n, i, a, s, o, v, f, c);
			} catch (d) {
				if (T(u), d !== d + 0) throw d;
				b(1, 0);
			}
		}
		function Ht(r, e, t, n, i, a, s) {
			var o = A();
			try {
				m(r)(e, t, n, i, a, s);
			} catch (v) {
				if (T(o), v !== v + 0) throw v;
				b(1, 0);
			}
		}
		function Mt(r, e, t, n, i, a) {
			var s = A();
			try {
				m(r)(e, t, n, i, a);
			} catch (o) {
				if (T(s), o !== o + 0) throw o;
				b(1, 0);
			}
		}
		function Bt(r, e, t, n) {
			var i = A();
			try {
				m(r)(e, t, n);
			} catch (a) {
				if (T(i), a !== a + 0) throw a;
				b(1, 0);
			}
		}
		function Nt(r, e, t, n, i, a, s, o, v, f) {
			var c = A();
			try {
				return m(r)(e, t, n, i, a, s, o, v, f);
			} catch (u) {
				if (T(c), u !== u + 0) throw u;
				b(1, 0);
			}
		}
		var Z;
		B = function r() {
			Z || Nr(), Z || (B = r);
		};
		function Nr() {
			if (F > 0 || (Yr(), F > 0)) return;
			function r() {
				Z || (Z = !0, l.calledRun = !0, !yr && (Qr(), pr(l), l.onRuntimeInitialized && l.onRuntimeInitialized(), Zr()));
			}
			l.setStatus ? (l.setStatus("Running..."), setTimeout(function() {
				setTimeout(function() {
					l.setStatus("");
				}, 1), r();
			}, 1)) : r();
		}
		if (l.preInit) for (typeof l.preInit == "function" && (l.preInit = [l.preInit]); l.preInit.length > 0;) l.preInit.pop()();
		return Nr(), qr;
	});
})();
export { Gt as default };
