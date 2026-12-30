var It = (() => {
	var m = import.meta.url;
	return (function(C = {}) {
		var s = C, y, j, tr = new Promise((r, e) => {
			y = r, j = e;
		});
		const G = globalThis.ServiceWorkerGlobalScope !== void 0 && typeof self < "u" && globalThis.caches && globalThis.caches.default !== void 0, zr = typeof process == "object" && process.release && process.release.name === "node";
		(G || zr) && (globalThis.ImageData || (globalThis.ImageData = class {
			constructor(e, t, n) {
				this.data = e, this.width = t, this.height = n;
			}
		}), import.meta.url === void 0 && (import.meta.url = "https://localhost"), typeof self < "u" && self.location === void 0 && (self.location = { href: "" }));
		var _r = Object.assign({}, s), mr = "./this.program", yr = (r, e) => {
			throw e;
		}, br = typeof window == "object", J = typeof importScripts == "function";
		typeof process == "object" && typeof process.versions == "object" && process.versions.node;
		var b = "";
		function Gr(r) {
			return s.locateFile ? s.locateFile(r, b) : b + r;
		}
		var nr;
		(br || J) && (J ? b = self.location.href : typeof document < "u" && document.currentScript && (b = document.currentScript.src), m && (b = m), b.startsWith("blob:") ? b = "" : b = b.substr(0, b.replace(/[?#].*/, "").lastIndexOf("/") + 1), J && (nr = (r) => {
			var e = new XMLHttpRequest();
			return e.open("GET", r, !1), e.responseType = "arraybuffer", e.send(null), new Uint8Array(e.response);
		}));
		var Jr = s.print || (() => {}).bind(console), I = s.printErr || (() => {}).bind(console);
		Object.assign(s, _r), _r = null, s.arguments && s.arguments, s.thisProgram && (mr = s.thisProgram), s.quit && (yr = s.quit);
		var M;
		s.wasmBinary && (M = s.wasmBinary);
		var K, ar = !1, T, h, V, ir, x, c, wr, $r;
		function Tr() {
			var r = K.buffer;
			s.HEAP8 = T = new Int8Array(r), s.HEAP16 = V = new Int16Array(r), s.HEAPU8 = h = new Uint8Array(r), s.HEAPU16 = ir = new Uint16Array(r), s.HEAP32 = x = new Int32Array(r), s.HEAPU32 = c = new Uint32Array(r), s.HEAPF32 = wr = new Float32Array(r), s.HEAPF64 = $r = new Float64Array(r);
		}
		var Ar = [], Er = [], Cr = [];
		function Kr() {
			if (s.preRun) for (typeof s.preRun == "function" && (s.preRun = [s.preRun]); s.preRun.length;) Yr(s.preRun.shift());
			sr(Ar);
		}
		function Xr() {
			sr(Er);
		}
		function Qr() {
			if (s.postRun) for (typeof s.postRun == "function" && (s.postRun = [s.postRun]); s.postRun.length;) re(s.postRun.shift());
			sr(Cr);
		}
		function Yr(r) {
			Ar.unshift(r);
		}
		function Zr(r) {
			Er.unshift(r);
		}
		function re(r) {
			Cr.unshift(r);
		}
		var W = 0, or = null, B = null;
		function ee(r) {
			W++, s.monitorRunDependencies?.(W);
		}
		function te(r) {
			if (W--, s.monitorRunDependencies?.(W), W == 0 && (or !== null && (clearInterval(or), or = null), B)) {
				var e = B;
				B = null, e();
			}
		}
		function Rr(r) {
			s.onAbort?.(r), r = "Aborted(" + r + ")", I(r), ar = !0, r += ". Build with -sASSERTIONS for more info.";
			var e = new WebAssembly.RuntimeError(r);
			throw j(e), e;
		}
		var ne = "data:application/octet-stream;base64,", Pr = (r) => r.startsWith(ne), S;
		s.locateFile ? (S = "mozjpeg_enc.wasm", Pr(S) || (S = Gr(S))) : S = new URL("/_astro/mozjpeg_enc-DO-zoExo.wasm", "" + import.meta.url).href;
		function Fr(r) {
			if (r == S && M) return new Uint8Array(M);
			if (nr) return nr(r);
			throw "both async and sync fetching of the wasm failed";
		}
		function ae(r) {
			return !M && (br || J) && typeof fetch == "function" ? fetch(r, { credentials: "same-origin" }).then((e) => {
				if (!e.ok) throw `failed to load wasm binary file at '${r}'`;
				return e.arrayBuffer();
			}).catch(() => Fr(r)) : Promise.resolve().then(() => Fr(r));
		}
		function Wr(r, e, t) {
			return ae(r).then((n) => WebAssembly.instantiate(n, e)).then(t, (n) => {
				I(`failed to asynchronously prepare wasm: ${n}`), Rr(n);
			});
		}
		function ie(r, e, t, n) {
			return !r && typeof WebAssembly.instantiateStreaming == "function" && !Pr(e) && typeof fetch == "function" ? fetch(e, { credentials: "same-origin" }).then((a) => WebAssembly.instantiateStreaming(a, t).then(n, function(i) {
				return I(`wasm streaming compile failed: ${i}`), I("falling back to ArrayBuffer instantiation"), Wr(e, t, n);
			})) : Wr(e, t, n);
		}
		function oe() {
			var r = { a: St };
			function e(n, a) {
				return w = n.exports, K = w.C, Tr(), Dr = w.H, Zr(w.D), te("wasm-instantiate"), w;
			}
			ee("wasm-instantiate");
			function t(n) {
				e(n.instance);
			}
			if (s.instantiateWasm) try {
				return s.instantiateWasm(r, e);
			} catch (n) {
				I(`Module.instantiateWasm callback failed with error: ${n}`), j(n);
			}
			return ie(M, S, r, t).catch(j), {};
		}
		function se(r) {
			this.name = "ExitStatus", this.message = `Program terminated with exit(${r})`, this.status = r;
		}
		var sr = (r) => {
			for (; r.length > 0;) r.shift()(s);
		}, le = s.noExitRuntime || !0;
		class fe {
			constructor(e) {
				this.excPtr = e, this.ptr = e - 24;
			}
			set_type(e) {
				c[this.ptr + 4 >> 2] = e;
			}
			get_type() {
				return c[this.ptr + 4 >> 2];
			}
			set_destructor(e) {
				c[this.ptr + 8 >> 2] = e;
			}
			get_destructor() {
				return c[this.ptr + 8 >> 2];
			}
			set_caught(e) {
				e = e ? 1 : 0, T[this.ptr + 12] = e;
			}
			get_caught() {
				return T[this.ptr + 12] != 0;
			}
			set_rethrown(e) {
				e = e ? 1 : 0, T[this.ptr + 13] = e;
			}
			get_rethrown() {
				return T[this.ptr + 13] != 0;
			}
			init(e, t) {
				this.set_adjusted_ptr(0), this.set_type(e), this.set_destructor(t);
			}
			set_adjusted_ptr(e) {
				c[this.ptr + 16 >> 2] = e;
			}
			get_adjusted_ptr() {
				return c[this.ptr + 16 >> 2];
			}
			get_exception_ptr() {
				if (qr(this.get_type())) return c[this.excPtr >> 2];
				var e = this.get_adjusted_ptr();
				return e !== 0 ? e : this.excPtr;
			}
		}
		var Sr = 0, ve = 0, ue = (r, e, t) => {
			throw new fe(r).init(e, t), Sr = r, ve++, Sr;
		}, X = {}, lr = (r) => {
			for (; r.length;) {
				var e = r.pop();
				r.pop()(e);
			}
		};
		function Q(r) {
			return this.fromWireType(c[r >> 2]);
		}
		var O = {}, k = {}, Y = {}, kr, Ur = (r) => {
			throw new kr(r);
		}, jr = (r, e, t) => {
			r.forEach(function(o) {
				Y[o] = e;
			});
			function n(o) {
				var l = t(o);
				l.length !== r.length && Ur("Mismatched type converter count");
				for (var v = 0; v < r.length; ++v) A(r[v], l[v]);
			}
			var a = new Array(e.length), i = [], f = 0;
			e.forEach((o, l) => {
				k.hasOwnProperty(o) ? a[l] = k[o] : (i.push(o), O.hasOwnProperty(o) || (O[o] = []), O[o].push(() => {
					a[l] = k[o], ++f, f === i.length && n(a);
				}));
			}), i.length === 0 && n(a);
		}, ce = (r) => {
			var e = X[r];
			delete X[r];
			var t = e.rawConstructor, n = e.rawDestructor, a = e.fields, i = a.map((f) => f.getterReturnType).concat(a.map((f) => f.setterArgumentType));
			jr([r], i, (f) => {
				var o = {};
				return a.forEach((l, v) => {
					var u = l.fieldName, d = f[v], p = l.getter, F = l.getterContext, D = f[v + a.length], L = l.setter, z = l.setterContext;
					o[u] = {
						read: ($) => d.fromWireType(p(F, $)),
						write: ($, hr) => {
							var er = [];
							L(z, $, D.toWireType(er, hr)), lr(er);
						}
					};
				}), [{
					name: e.name,
					fromWireType: (l) => {
						var v = {};
						for (var u in o) v[u] = o[u].read(l);
						return n(l), v;
					},
					toWireType: (l, v) => {
						for (var u in o) if (!(u in v)) throw new TypeError(`Missing field: "${u}"`);
						var d = t();
						for (u in o) o[u].write(d, v[u]);
						return l !== null && l.push(n, d), d;
					},
					argPackAdvance: R,
					readValueFromPointer: Q,
					destructorFunction: n
				}];
			});
		}, de = (r, e, t, n, a) => {}, pe = () => {
			for (var r = new Array(256), e = 0; e < 256; ++e) r[e] = String.fromCharCode(e);
			Ir = r;
		}, Ir, g = (r) => {
			for (var e = "", t = r; h[t];) e += Ir[h[t++]];
			return e;
		}, Or, _ = (r) => {
			throw new Or(r);
		};
		function he(r, e, t = {}) {
			var n = e.name;
			if (r || _(`type "${n}" must have a positive integer typeid pointer`), k.hasOwnProperty(r)) {
				if (t.ignoreDuplicateRegistrations) return;
				_(`Cannot register type '${n}' twice`);
			}
			if (k[r] = e, delete Y[r], O.hasOwnProperty(r)) {
				var a = O[r];
				delete O[r], a.forEach((i) => i());
			}
		}
		function A(r, e, t = {}) {
			if (!("argPackAdvance" in e)) throw new TypeError("registerType registeredInstance requires argPackAdvance");
			return he(r, e, t);
		}
		var R = 8, ge = (r, e, t, n) => {
			e = g(e), A(r, {
				name: e,
				fromWireType: function(a) {
					return !!a;
				},
				toWireType: function(a, i) {
					return i ? t : n;
				},
				argPackAdvance: R,
				readValueFromPointer: function(a) {
					return this.fromWireType(h[a]);
				},
				destructorFunction: null
			});
		}, fr = [], P = [], vr = (r) => {
			r > 9 && --P[r + 1] === 0 && (P[r] = void 0, fr.push(r));
		}, _e = () => P.length / 2 - 5 - fr.length, me = () => {
			P.push(0, 1, void 0, 1, null, 1, !0, 1, !1, 1), s.count_emval_handles = _e;
		}, U = {
			toValue: (r) => (r || _("Cannot use deleted val. handle = " + r), P[r]),
			toHandle: (r) => {
				switch (r) {
					case void 0: return 2;
					case null: return 4;
					case !0: return 6;
					case !1: return 8;
					default: {
						const e = fr.pop() || P.length;
						return P[e] = r, P[e + 1] = 1, e;
					}
				}
			}
		}, ye = {
			name: "emscripten::val",
			fromWireType: (r) => {
				var e = U.toValue(r);
				return vr(r), e;
			},
			toWireType: (r, e) => U.toHandle(e),
			argPackAdvance: R,
			readValueFromPointer: Q,
			destructorFunction: null
		}, be = (r) => A(r, ye), we = (r, e) => {
			switch (e) {
				case 4: return function(t) {
					return this.fromWireType(wr[t >> 2]);
				};
				case 8: return function(t) {
					return this.fromWireType($r[t >> 3]);
				};
				default: throw new TypeError(`invalid float width (${e}): ${r}`);
			}
		}, $e = (r, e, t) => {
			e = g(e), A(r, {
				name: e,
				fromWireType: (n) => n,
				toWireType: (n, a) => a,
				argPackAdvance: R,
				readValueFromPointer: we(e, t),
				destructorFunction: null
			});
		}, ur = (r, e) => Object.defineProperty(e, "name", { value: r });
		function Te(r) {
			for (var e = 1; e < r.length; ++e) if (r[e] !== null && r[e].destructorFunction === void 0) return !0;
			return !1;
		}
		function Ae(r, e, t, n, a, i) {
			var f = e.length;
			f < 2 && _("argTypes array size mismatch! Must at least get return value and 'this' types!");
			var o = e[1] !== null && t !== null, l = Te(e), v = e[0].name !== "void", u = f - 2, d = new Array(u), p = [], F = [], D = function(...L) {
				L.length !== u && _(`function ${r} called with ${L.length} arguments, expected ${u}`), F.length = 0;
				var z;
				p.length = o ? 2 : 1, p[0] = a, o && (z = e[1].toWireType(F, this), p[1] = z);
				for (var $ = 0; $ < u; ++$) d[$] = e[$ + 2].toWireType(F, L[$]), p.push(d[$]);
				var hr = n(...p);
				function er(Ut) {
					if (l) lr(F);
					else for (var H = o ? 1 : 2; H < e.length; H++) {
						var jt = H === 1 ? z : d[H - 2];
						e[H].destructorFunction !== null && e[H].destructorFunction(jt);
					}
					if (v) return e[0].fromWireType(Ut);
				}
				return er(hr);
			};
			return ur(r, D);
		}
		var Ee = (r, e, t) => {
			if (r[e].overloadTable === void 0) {
				var n = r[e];
				r[e] = function(...a) {
					return r[e].overloadTable.hasOwnProperty(a.length) || _(`Function '${t}' called with an invalid number of arguments (${a.length}) - expects one of (${r[e].overloadTable})!`), r[e].overloadTable[a.length].apply(this, a);
				}, r[e].overloadTable = [], r[e].overloadTable[n.argCount] = n;
			}
		}, Ce = (r, e, t) => {
			s.hasOwnProperty(r) ? ((t === void 0 || s[r].overloadTable !== void 0 && s[r].overloadTable[t] !== void 0) && _(`Cannot register public name '${r}' twice`), Ee(s, r, r), s.hasOwnProperty(t) && _(`Cannot register multiple overloads of a function with the same number of arguments (${t})!`), s[r].overloadTable[t] = e) : (s[r] = e, t !== void 0 && (s[r].numArguments = t));
		}, Re = (r, e) => {
			for (var t = [], n = 0; n < r; n++) t.push(c[e + n * 4 >> 2]);
			return t;
		}, Pe = (r, e, t) => {
			s.hasOwnProperty(r) || Ur("Replacing nonexistent public symbol"), s[r].overloadTable !== void 0 && t !== void 0 ? s[r].overloadTable[t] = e : (s[r] = e, s[r].argCount = t);
		}, Fe = (r, e, t) => {
			r = r.replace(/p/g, "i");
			var n = s["dynCall_" + r];
			return n(e, ...t);
		}, Z = [], Dr, Hr = (r) => {
			var e = Z[r];
			return e || (r >= Z.length && (Z.length = r + 1), Z[r] = e = Dr.get(r)), e;
		}, We = (r, e, t = []) => r.includes("j") ? Fe(r, e, t) : Hr(e)(...t), Se = (r, e) => (...t) => We(r, e, t), N = (r, e) => {
			r = g(r);
			function t() {
				return r.includes("j") ? Se(r, e) : Hr(e);
			}
			var n = t();
			return typeof n != "function" && _(`unknown function pointer with signature ${r}: ${e}`), n;
		}, ke = (r, e) => {
			var t = ur(e, function(n) {
				this.name = e, this.message = n;
				var a = new Error(n).stack;
				a !== void 0 && (this.stack = this.toString() + `
` + a.replace(/^Error(:[^\n]*)?\n/, ""));
			});
			return t.prototype = Object.create(r.prototype), t.prototype.constructor = t, t.prototype.toString = function() {
				return this.message === void 0 ? this.name : `${this.name}: ${this.message}`;
			}, t;
		}, Mr, Vr = (r) => {
			var e = Nr(r), t = g(e);
			return E(e), t;
		}, Ue = (r, e) => {
			var t = [], n = {};
			function a(i) {
				if (!n[i] && !k[i]) {
					if (Y[i]) {
						Y[i].forEach(a);
						return;
					}
					t.push(i), n[i] = !0;
				}
			}
			throw e.forEach(a), new Mr(`${r}: ` + t.map(Vr).join([", "]));
		}, je = (r) => {
			r = r.trim();
			const e = r.indexOf("(");
			return e !== -1 ? r.substr(0, e) : r;
		}, Ie = (r, e, t, n, a, i, f) => {
			var o = Re(e, t);
			r = g(r), r = je(r), a = N(n, a), Ce(r, function() {
				Ue(`Cannot call ${r} due to unbound types`, o);
			}, e - 1), jr([], o, (l) => {
				var v = [l[0], null].concat(l.slice(1));
				return Pe(r, Ae(r, v, null, a, i, f), e - 1), [];
			});
		}, Oe = (r, e, t) => {
			switch (e) {
				case 1: return t ? (n) => T[n] : (n) => h[n];
				case 2: return t ? (n) => V[n >> 1] : (n) => ir[n >> 1];
				case 4: return t ? (n) => x[n >> 2] : (n) => c[n >> 2];
				default: throw new TypeError(`invalid integer width (${e}): ${r}`);
			}
		}, De = (r, e, t, n, a) => {
			e = g(e), a === -1 && (a = 4294967295);
			var i = (v) => v;
			if (n === 0) {
				var f = 32 - 8 * t;
				i = (v) => v << f >>> f;
			}
			var o = e.includes("unsigned"), l;
			o ? l = function(v, u) {
				return this.name, u >>> 0;
			} : l = function(v, u) {
				return this.name, u;
			}, A(r, {
				name: e,
				fromWireType: i,
				toWireType: l,
				argPackAdvance: R,
				readValueFromPointer: Oe(e, t, n !== 0),
				destructorFunction: null
			});
		}, He = (r, e, t) => {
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
				var f = c[i >> 2], o = c[i + 4 >> 2];
				return new n(T.buffer, o, f);
			}
			t = g(t), A(r, {
				name: t,
				fromWireType: a,
				argPackAdvance: R,
				readValueFromPointer: a
			}, { ignoreDuplicateRegistrations: !0 });
		}, Me = (r, e, t, n) => {
			if (!(n > 0)) return 0;
			for (var a = t, i = t + n - 1, f = 0; f < r.length; ++f) {
				var o = r.charCodeAt(f);
				if (o >= 55296 && o <= 57343) {
					var l = r.charCodeAt(++f);
					o = 65536 + ((o & 1023) << 10) | l & 1023;
				}
				if (o <= 127) {
					if (t >= i) break;
					e[t++] = o;
				} else if (o <= 2047) {
					if (t + 1 >= i) break;
					e[t++] = 192 | o >> 6, e[t++] = 128 | o & 63;
				} else if (o <= 65535) {
					if (t + 2 >= i) break;
					e[t++] = 224 | o >> 12, e[t++] = 128 | o >> 6 & 63, e[t++] = 128 | o & 63;
				} else {
					if (t + 3 >= i) break;
					e[t++] = 240 | o >> 18, e[t++] = 128 | o >> 12 & 63, e[t++] = 128 | o >> 6 & 63, e[t++] = 128 | o & 63;
				}
			}
			return e[t] = 0, t - a;
		}, Ve = (r, e, t) => Me(r, h, e, t), xe = (r) => {
			for (var e = 0, t = 0; t < r.length; ++t) {
				var n = r.charCodeAt(t);
				n <= 127 ? e++ : n <= 2047 ? e += 2 : n >= 55296 && n <= 57343 ? (e += 4, ++t) : e += 3;
			}
			return e;
		}, xr = (r, e, t) => {
			for (var n = e + t, a = ""; !(e >= n);) {
				var i = r[e++];
				if (!i) return a;
				if (!(i & 128)) {
					a += String.fromCharCode(i);
					continue;
				}
				var f = r[e++] & 63;
				if ((i & 224) == 192) {
					a += String.fromCharCode((i & 31) << 6 | f);
					continue;
				}
				var o = r[e++] & 63;
				if ((i & 240) == 224 ? i = (i & 15) << 12 | f << 6 | o : i = (i & 7) << 18 | f << 12 | o << 6 | r[e++] & 63, i < 65536) a += String.fromCharCode(i);
				else {
					var l = i - 65536;
					a += String.fromCharCode(55296 | l >> 10, 56320 | l & 1023);
				}
			}
			return a;
		}, Be = (r, e) => r ? xr(h, r, e) : "", Ne = (r, e) => {
			e = g(e);
			var t = e === "std::string";
			A(r, {
				name: e,
				fromWireType(n) {
					var a = c[n >> 2], i = n + 4, f;
					if (t) for (var o = i, l = 0; l <= a; ++l) {
						var v = i + l;
						if (l == a || h[v] == 0) {
							var u = v - o, d = Be(o, u);
							f === void 0 ? f = d : (f += "\0", f += d), o = v + 1;
						}
					}
					else {
						for (var p = new Array(a), l = 0; l < a; ++l) p[l] = String.fromCharCode(h[i + l]);
						f = p.join("");
					}
					return E(n), f;
				},
				toWireType(n, a) {
					a instanceof ArrayBuffer && (a = new Uint8Array(a));
					var i, f = typeof a == "string";
					f || a instanceof Uint8Array || a instanceof Uint8ClampedArray || a instanceof Int8Array || _("Cannot pass non-string to std::string"), t && f ? i = xe(a) : i = a.length;
					var o = pr(4 + i + 1), l = o + 4;
					if (c[o >> 2] = i, t && f) Ve(a, l, i + 1);
					else if (f) for (var v = 0; v < i; ++v) {
						var u = a.charCodeAt(v);
						u > 255 && (E(l), _("String has UTF-16 code units that do not fit in 8 bits")), h[l + v] = u;
					}
					else for (var v = 0; v < i; ++v) h[l + v] = a[v];
					return n !== null && n.push(E, o), o;
				},
				argPackAdvance: R,
				readValueFromPointer: Q,
				destructorFunction(n) {
					E(n);
				}
			});
		}, qe = (r, e) => {
			for (var t = "", n = 0; !(n >= e / 2); ++n) {
				var a = V[r + n * 2 >> 1];
				if (a == 0) break;
				t += String.fromCharCode(a);
			}
			return t;
		}, Le = (r, e, t) => {
			if (t ??= 2147483647, t < 2) return 0;
			t -= 2;
			for (var n = e, a = t < r.length * 2 ? t / 2 : r.length, i = 0; i < a; ++i) {
				var f = r.charCodeAt(i);
				V[e >> 1] = f, e += 2;
			}
			return V[e >> 1] = 0, e - n;
		}, ze = (r) => r.length * 2, Ge = (r, e) => {
			for (var t = 0, n = ""; !(t >= e / 4);) {
				var a = x[r + t * 4 >> 2];
				if (a == 0) break;
				if (++t, a >= 65536) {
					var i = a - 65536;
					n += String.fromCharCode(55296 | i >> 10, 56320 | i & 1023);
				} else n += String.fromCharCode(a);
			}
			return n;
		}, Je = (r, e, t) => {
			if (t ??= 2147483647, t < 4) return 0;
			for (var n = e, a = n + t - 4, i = 0; i < r.length; ++i) {
				var f = r.charCodeAt(i);
				if (f >= 55296 && f <= 57343) {
					var o = r.charCodeAt(++i);
					f = 65536 + ((f & 1023) << 10) | o & 1023;
				}
				if (x[e >> 2] = f, e += 4, e + 4 > a) break;
			}
			return x[e >> 2] = 0, e - n;
		}, Ke = (r) => {
			for (var e = 0, t = 0; t < r.length; ++t) {
				var n = r.charCodeAt(t);
				n >= 55296 && n <= 57343 && ++t, e += 4;
			}
			return e;
		}, Xe = (r, e, t) => {
			t = g(t);
			var n, a, i, f;
			e === 2 ? (n = qe, a = Le, f = ze, i = (o) => ir[o >> 1]) : e === 4 && (n = Ge, a = Je, f = Ke, i = (o) => c[o >> 2]), A(r, {
				name: t,
				fromWireType: (o) => {
					for (var l = c[o >> 2], v, u = o + 4, d = 0; d <= l; ++d) {
						var p = o + 4 + d * e;
						if (d == l || i(p) == 0) {
							var F = p - u, D = n(u, F);
							v === void 0 ? v = D : (v += "\0", v += D), u = p + e;
						}
					}
					return E(o), v;
				},
				toWireType: (o, l) => {
					typeof l != "string" && _(`Cannot pass non-string to C++ string type ${t}`);
					var v = f(l), u = pr(4 + v + e);
					return c[u >> 2] = v / e, a(l, u + 4, v + e), o !== null && o.push(E, u), u;
				},
				argPackAdvance: R,
				readValueFromPointer: Q,
				destructorFunction(o) {
					E(o);
				}
			});
		}, Qe = (r, e, t, n, a, i) => {
			X[r] = {
				name: g(e),
				rawConstructor: N(t, n),
				rawDestructor: N(a, i),
				fields: []
			};
		}, Ye = (r, e, t, n, a, i, f, o, l, v) => {
			X[r].fields.push({
				fieldName: g(e),
				getterReturnType: t,
				getter: N(n, a),
				getterContext: i,
				setterArgumentType: f,
				setter: N(o, l),
				setterContext: v
			});
		}, Ze = (r, e) => {
			e = g(e), A(r, {
				isVoid: !0,
				name: e,
				argPackAdvance: 0,
				fromWireType: () => {},
				toWireType: (t, n) => {}
			});
		}, rt = (r, e, t) => h.copyWithin(r, e, e + t), cr = [], et = (r, e, t, n) => (r = cr[r], e = U.toValue(e), r(null, e, t, n)), tt = {}, nt = (r) => {
			var e = tt[r];
			return e === void 0 ? g(r) : e;
		}, Br = () => {
			if (typeof globalThis == "object") return globalThis;
			function r(e) {
				e.$$$embind_global$$$ = e;
				var t = typeof $$$embind_global$$$ == "object" && e.$$$embind_global$$$ == e;
				return t || delete e.$$$embind_global$$$, t;
			}
			if (typeof $$$embind_global$$$ == "object" || (typeof global == "object" && r(global) ? $$$embind_global$$$ = global : typeof self == "object" && r(self) && ($$$embind_global$$$ = self), typeof $$$embind_global$$$ == "object")) return $$$embind_global$$$;
			throw Error("unable to get global object.");
		}, at = (r) => r === 0 ? U.toHandle(Br()) : (r = nt(r), U.toHandle(Br()[r])), it = (r) => {
			var e = cr.length;
			return cr.push(r), e;
		}, ot = (r, e) => {
			var t = k[r];
			return t === void 0 && _(`${e} has unknown type ${Vr(r)}`), t;
		}, st = (r, e) => {
			for (var t = new Array(r), n = 0; n < r; ++n) t[n] = ot(c[e + n * 4 >> 2], "parameter " + n);
			return t;
		}, lt = Reflect.construct, ft = (r, e, t) => {
			var n = [], a = r.toWireType(n, t);
			return n.length && (c[e >> 2] = U.toHandle(n)), a;
		}, vt = (r, e, t) => {
			var n = st(r, e), a = n.shift();
			r--;
			var i = new Array(r), f = (o, l, v, u) => {
				for (var d = 0, p = 0; p < r; ++p) i[p] = n[p].readValueFromPointer(u + d), d += n[p].argPackAdvance;
				return ft(a, v, t === 1 ? lt(l, i) : l.apply(o, i));
			};
			return it(ur(`methodCaller<(${n.map((o) => o.name).join(", ")}) => ${a.name}>`, f));
		}, ut = (r) => {
			lr(U.toValue(r)), vr(r);
		}, ct = () => {
			Rr("");
		}, dt = () => 2147483648, pt = (r) => {
			var e = (r - K.buffer.byteLength + 65535) / 65536;
			try {
				return K.grow(e), Tr(), 1;
			} catch {}
		}, ht = (r) => {
			var e = h.length;
			r >>>= 0;
			var t = dt();
			if (r > t) return !1;
			for (var n = (f, o) => f + (o - f % o) % o, a = 1; a <= 4; a *= 2) {
				var i = e * (1 + .2 / a);
				if (i = Math.min(i, r + 100663296), pt(Math.min(t, n(Math.max(r, i), 65536)))) return !0;
			}
			return !1;
		}, dr = {}, gt = () => mr || "./this.program", q = () => {
			if (!q.strings) {
				var r = {
					USER: "web_user",
					LOGNAME: "web_user",
					PATH: "/",
					PWD: "/",
					HOME: "/home/web_user",
					LANG: (typeof navigator == "object" && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8",
					_: gt()
				};
				for (var e in dr) dr[e] === void 0 ? delete r[e] : r[e] = dr[e];
				var t = [];
				for (var e in r) t.push(`${e}=${r[e]}`);
				q.strings = t;
			}
			return q.strings;
		}, _t = (r, e) => {
			for (var t = 0; t < r.length; ++t) T[e++] = r.charCodeAt(t);
			T[e] = 0;
		}, mt = (r, e) => {
			var t = 0;
			return q().forEach((n, a) => {
				var i = e + t;
				c[r + a * 4 >> 2] = i, _t(n, i), t += n.length + 1;
			}), 0;
		}, yt = (r, e) => {
			var t = q();
			c[r >> 2] = t.length;
			var n = 0;
			return t.forEach((a) => n += a.length + 1), c[e >> 2] = n, 0;
		}, bt = 0, wt = () => le || bt > 0, $t = (r) => {
			wt() || (s.onExit?.(r), ar = !0), yr(r, new se(r));
		}, Tt = (r, e) => {
			$t(r);
		}, At = Tt, Et = (r) => 52, Ct = (r, e) => e + 2097152 >>> 0 < 4194305 - !!r ? (r >>> 0) + e * 4294967296 : NaN;
		function Rt(r, e, t, n, a) {
			return Ct(e, t), 70;
		}
		var Pt = [
			null,
			[],
			[]
		], Ft = (r, e) => {
			var t = Pt[r];
			e === 0 || e === 10 ? ((r === 1 ? Jr : I)(xr(t, 0)), t.length = 0) : t.push(e);
		}, Wt = (r, e, t, n) => {
			for (var a = 0, i = 0; i < t; i++) {
				var f = c[e >> 2], o = c[e + 4 >> 2];
				e += 8;
				for (var l = 0; l < o; l++) Ft(r, h[f + l]);
				a += o;
			}
			return c[n >> 2] = a, 0;
		};
		kr = s.InternalError = class extends Error {
			constructor(e) {
				super(e), this.name = "InternalError";
			}
		}, pe(), Or = s.BindingError = class extends Error {
			constructor(e) {
				super(e), this.name = "BindingError";
			}
		}, me(), Mr = s.UnboundTypeError = ke(Error, "UnboundTypeError");
		var St = {
			j: ue,
			k: ce,
			n: de,
			h: ge,
			z: be,
			f: $e,
			e: Ie,
			c: De,
			a: He,
			g: Ne,
			d: Xe,
			l: Qe,
			b: Ye,
			i: Ze,
			s: rt,
			y: et,
			u: vr,
			A: at,
			x: vt,
			w: ut,
			o: ct,
			p: ht,
			q: mt,
			r: yt,
			B: At,
			t: Et,
			m: Rt,
			v: Wt
		}, w = oe(), Nr = (r) => (Nr = w.E)(r), pr = (r) => (pr = w.F)(r), E = (r) => (E = w.G)(r), qr = (r) => (qr = w.I)(r), kt = s.dynCall_jiji = (r, e, t, n, a) => (kt = s.dynCall_jiji = w.J)(r, e, t, n, a), rr;
		B = function r() {
			rr || Lr(), rr || (B = r);
		};
		function Lr() {
			if (W > 0 || (Kr(), W > 0)) return;
			function r() {
				rr || (rr = !0, s.calledRun = !0, !ar && (Xr(), y(s), s.onRuntimeInitialized && s.onRuntimeInitialized(), Qr()));
			}
			s.setStatus ? (s.setStatus("Running..."), setTimeout(function() {
				setTimeout(function() {
					s.setStatus("");
				}, 1), r();
			}, 1)) : r();
		}
		if (s.preInit) for (typeof s.preInit == "function" && (s.preInit = [s.preInit]); s.preInit.length > 0;) s.preInit.pop()();
		return Lr(), tr;
	});
})();
const Ot = {
	quality: 75,
	baseline: !1,
	arithmetic: !1,
	progressive: !0,
	optimize_coding: !0,
	smoothing: 0,
	color_space: 3,
	quant_table: 3,
	trellis_multipass: !1,
	trellis_opt_zero: !1,
	trellis_opt_table: !1,
	trellis_loops: 1,
	auto_subsample: !0,
	chroma_subsample: 2,
	separate_chroma_quality: !1,
	chroma_quality: 75
};
function Dt(m, C, s = {}) {
	let y;
	return C && (y = (j, tr) => {
		const G = new WebAssembly.Instance(C, j);
		return tr(G), G.exports;
	}), m({
		noInitialRun: !0,
		instantiateWasm: y,
		...s
	});
}
let gr;
async function Ht(m, C) {
	let s = m, y = C;
	arguments.length === 1 && !(m instanceof WebAssembly.Module) && (s = void 0, y = m), gr = Dt(It, s, y);
}
async function Bt(m, C = {}) {
	gr || Ht();
	const s = await gr, y = {
		...Ot,
		...C
	};
	return s.encode(m.data, m.width, m.height, y).buffer;
}
export { Bt as default };
