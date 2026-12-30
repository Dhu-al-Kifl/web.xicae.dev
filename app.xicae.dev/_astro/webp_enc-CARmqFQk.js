var an = (() => {
	var ir = import.meta.url;
	return (function(a = {}) {
		var a = typeof a < "u" ? a : {}, or, M;
		a.ready = new Promise(function(r, e) {
			or = r, M = e;
		});
		const Or = globalThis.ServiceWorkerGlobalScope !== void 0 && typeof self < "u" && globalThis.caches && globalThis.caches.default !== void 0, Hr = typeof process == "object" && process.release && process.release.name === "node";
		(Or || Hr) && (globalThis.ImageData || (globalThis.ImageData = class {
			constructor(e, n, t) {
				this.data = e, this.width = n, this.height = t;
			}
		}), import.meta.url === void 0 && (import.meta.url = "https://localhost"), typeof self < "u" && self.location === void 0 && (self.location = { href: "" }));
		var ar = Object.assign({}, a), fr = typeof window == "object", B = typeof importScripts == "function";
		typeof process == "object" && typeof process.versions == "object" && process.versions.node;
		var T = "";
		function Vr(r) {
			return a.locateFile ? a.locateFile(r, T) : T + r;
		}
		var J;
		(fr || B) && (B ? T = self.location.href : typeof document < "u" && document.currentScript && (T = document.currentScript.src), ir && (T = ir), T.indexOf("blob:") !== 0 ? T = T.substr(0, T.replace(/[?#].*/, "").lastIndexOf("/") + 1) : T = "", B && (J = (r) => {
			var e = new XMLHttpRequest();
			return e.open("GET", r, !1), e.responseType = "arraybuffer", e.send(null), new Uint8Array(e.response);
		})), a.print || (() => {}).bind(console);
		var D = a.printErr || (() => {}).bind(console);
		Object.assign(a, ar), ar = null, a.arguments && a.arguments, a.thisProgram && a.thisProgram, a.quit && a.quit;
		var I;
		a.wasmBinary && (I = a.wasmBinary), a.noExitRuntime, typeof WebAssembly != "object" && x("no native wasm support detected");
		var N, ur = !1;
		function Mr(r, e, n) {
			for (var t = e + n, i = ""; !(e >= t);) {
				var o = r[e++];
				if (!o) return i;
				if (!(o & 128)) {
					i += String.fromCharCode(o);
					continue;
				}
				var u = r[e++] & 63;
				if ((o & 224) == 192) {
					i += String.fromCharCode((o & 31) << 6 | u);
					continue;
				}
				var f = r[e++] & 63;
				if ((o & 240) == 224 ? o = (o & 15) << 12 | u << 6 | f : o = (o & 7) << 18 | u << 12 | f << 6 | r[e++] & 63, o < 65536) i += String.fromCharCode(o);
				else {
					var s = o - 65536;
					i += String.fromCharCode(55296 | s >> 10, 56320 | s & 1023);
				}
			}
			return i;
		}
		function Br(r, e) {
			return r ? Mr(h, r, e) : "";
		}
		function Nr(r, e, n, t) {
			if (!(t > 0)) return 0;
			for (var i = n, o = n + t - 1, u = 0; u < r.length; ++u) {
				var f = r.charCodeAt(u);
				if (f >= 55296 && f <= 57343) {
					var s = r.charCodeAt(++u);
					f = 65536 + ((f & 1023) << 10) | s & 1023;
				}
				if (f <= 127) {
					if (n >= o) break;
					e[n++] = f;
				} else if (f <= 2047) {
					if (n + 1 >= o) break;
					e[n++] = 192 | f >> 6, e[n++] = 128 | f & 63;
				} else if (f <= 65535) {
					if (n + 2 >= o) break;
					e[n++] = 224 | f >> 12, e[n++] = 128 | f >> 6 & 63, e[n++] = 128 | f & 63;
				} else {
					if (n + 3 >= o) break;
					e[n++] = 240 | f >> 18, e[n++] = 128 | f >> 12 & 63, e[n++] = 128 | f >> 6 & 63, e[n++] = 128 | f & 63;
				}
			}
			return e[n] = 0, n - i;
		}
		function Lr(r, e, n) {
			return Nr(r, h, e, n);
		}
		function xr(r) {
			for (var e = 0, n = 0; n < r.length; ++n) {
				var t = r.charCodeAt(n);
				t <= 127 ? e++ : t <= 2047 ? e += 2 : t >= 55296 && t <= 57343 ? (e += 4, ++n) : e += 3;
			}
			return e;
		}
		var $, h, F, L, g, d, sr, cr;
		function lr() {
			var r = N.buffer;
			a.HEAP8 = $ = new Int8Array(r), a.HEAP16 = F = new Int16Array(r), a.HEAP32 = g = new Int32Array(r), a.HEAPU8 = h = new Uint8Array(r), a.HEAPU16 = L = new Uint16Array(r), a.HEAPU32 = d = new Uint32Array(r), a.HEAPF32 = sr = new Float32Array(r), a.HEAPF64 = cr = new Float64Array(r);
		}
		var vr, dr = [], pr = [], hr = [];
		function qr() {
			if (a.preRun) for (typeof a.preRun == "function" && (a.preRun = [a.preRun]); a.preRun.length;) zr(a.preRun.shift());
			Y(dr);
		}
		function Kr() {
			Y(pr);
		}
		function Zr() {
			if (a.postRun) for (typeof a.postRun == "function" && (a.postRun = [a.postRun]); a.postRun.length;) Xr(a.postRun.shift());
			Y(hr);
		}
		function zr(r) {
			dr.unshift(r);
		}
		function Gr(r) {
			pr.unshift(r);
		}
		function Xr(r) {
			hr.unshift(r);
		}
		var P = 0, Q = null, O = null;
		function Jr(r) {
			P++, a.monitorRunDependencies && a.monitorRunDependencies(P);
		}
		function Qr(r) {
			if (P--, a.monitorRunDependencies && a.monitorRunDependencies(P), P == 0 && (Q !== null && (clearInterval(Q), Q = null), O)) {
				var e = O;
				O = null, e();
			}
		}
		function x(r) {
			a.onAbort && a.onAbort(r), r = "Aborted(" + r + ")", D(r), ur = !0, r += ". Build with -sASSERTIONS for more info.";
			var e = new WebAssembly.RuntimeError(r);
			throw M(e), e;
		}
		var Yr = "data:application/octet-stream;base64,";
		function gr(r) {
			return r.startsWith(Yr);
		}
		var U;
		a.locateFile ? (U = "webp_enc.wasm", gr(U) || (U = Vr(U))) : U = new URL("/_astro/webp_enc-BpZvKflB.wasm", "" + import.meta.url).href;
		function _r(r) {
			try {
				if (r == U && I) return new Uint8Array(I);
				if (J) return J(r);
				throw "both async and sync fetching of the wasm failed";
			} catch (e) {
				x(e);
			}
		}
		function re(r) {
			return !I && (fr || B) && typeof fetch == "function" ? fetch(r, { credentials: "same-origin" }).then(function(e) {
				if (!e.ok) throw "failed to load wasm binary file at '" + r + "'";
				return e.arrayBuffer();
			}).catch(function() {
				return _r(r);
			}) : Promise.resolve().then(function() {
				return _r(r);
			});
		}
		function yr(r, e, n) {
			return re(r).then(function(t) {
				return WebAssembly.instantiate(t, e);
			}).then(function(t) {
				return t;
			}).then(n, function(t) {
				D("failed to asynchronously prepare wasm: " + t), x(t);
			});
		}
		function ee(r, e, n, t) {
			return !r && typeof WebAssembly.instantiateStreaming == "function" && !gr(e) && typeof fetch == "function" ? fetch(e, { credentials: "same-origin" }).then(function(i) {
				return WebAssembly.instantiateStreaming(i, n).then(t, function(o) {
					return D("wasm streaming compile failed: " + o), D("falling back to ArrayBuffer instantiation"), yr(e, n, t);
				});
			}) : yr(e, n, t);
		}
		function ne() {
			var r = { a: nn };
			function e(t, i) {
				var o = t.exports;
				return a.asm = o, N = a.asm.x, lr(), vr = a.asm.D, Gr(a.asm.y), Qr("wasm-instantiate"), o;
			}
			Jr("wasm-instantiate");
			function n(t) {
				e(t.instance);
			}
			if (a.instantiateWasm) try {
				return a.instantiateWasm(r, e);
			} catch (t) {
				D("Module.instantiateWasm callback failed with error: " + t), M(t);
			}
			return ee(I, U, r, n).catch(M), {};
		}
		function Y(r) {
			for (; r.length > 0;) r.shift()(a);
		}
		function te(r) {
			this.excPtr = r, this.ptr = r - 24, this.set_type = function(e) {
				d[this.ptr + 4 >> 2] = e;
			}, this.get_type = function() {
				return d[this.ptr + 4 >> 2];
			}, this.set_destructor = function(e) {
				d[this.ptr + 8 >> 2] = e;
			}, this.get_destructor = function() {
				return d[this.ptr + 8 >> 2];
			}, this.set_refcount = function(e) {
				g[this.ptr >> 2] = e;
			}, this.set_caught = function(e) {
				e = e ? 1 : 0, $[this.ptr + 12 >> 0] = e;
			}, this.get_caught = function() {
				return $[this.ptr + 12 >> 0] != 0;
			}, this.set_rethrown = function(e) {
				e = e ? 1 : 0, $[this.ptr + 13 >> 0] = e;
			}, this.get_rethrown = function() {
				return $[this.ptr + 13 >> 0] != 0;
			}, this.init = function(e, n) {
				this.set_adjusted_ptr(0), this.set_type(e), this.set_destructor(n), this.set_refcount(0), this.set_caught(!1), this.set_rethrown(!1);
			}, this.add_ref = function() {
				var e = g[this.ptr >> 2];
				g[this.ptr >> 2] = e + 1;
			}, this.release_ref = function() {
				var e = g[this.ptr >> 2];
				return g[this.ptr >> 2] = e - 1, e === 1;
			}, this.set_adjusted_ptr = function(e) {
				d[this.ptr + 16 >> 2] = e;
			}, this.get_adjusted_ptr = function() {
				return d[this.ptr + 16 >> 2];
			}, this.get_exception_ptr = function() {
				if (Dr(this.get_type())) return d[this.excPtr >> 2];
				var e = this.get_adjusted_ptr();
				return e !== 0 ? e : this.excPtr;
			};
		}
		var ie = 0;
		function oe(r, e, n) {
			throw new te(r).init(e, n), ie++, r;
		}
		var q = {};
		function mr(r) {
			for (; r.length;) {
				var e = r.pop();
				r.pop()(e);
			}
		}
		function K(r) {
			return this.fromWireType(g[r >> 2]);
		}
		var S = {}, W = {}, Z = {}, ae = 48, fe = 57;
		function ue(r) {
			if (r === void 0) return "_unknown";
			r = r.replace(/[^a-zA-Z0-9_]/g, "$");
			var e = r.charCodeAt(0);
			return e >= ae && e <= fe ? "_" + r : r;
		}
		function br(r, e) {
			return r = ue(r), { [r]: function() {
				return e.apply(this, arguments);
			} }[r];
		}
		function rr(r, e) {
			var n = br(e, function(t) {
				this.name = e, this.message = t;
				var i = new Error(t).stack;
				i !== void 0 && (this.stack = this.toString() + `
` + i.replace(/^Error(:[^\n]*)?\n/, ""));
			});
			return n.prototype = Object.create(r.prototype), n.prototype.constructor = n, n.prototype.toString = function() {
				return this.message === void 0 ? this.name : this.name + ": " + this.message;
			}, n;
		}
		var wr = void 0;
		function Tr(r) {
			throw new wr(r);
		}
		function Ar(r, e, n) {
			r.forEach(function(f) {
				Z[f] = e;
			});
			function t(f) {
				var s = n(f);
				s.length !== r.length && Tr("Mismatched type converter count");
				for (var c = 0; c < r.length; ++c) A(r[c], s[c]);
			}
			var i = new Array(e.length), o = [], u = 0;
			e.forEach((f, s) => {
				W.hasOwnProperty(f) ? i[s] = W[f] : (o.push(f), S.hasOwnProperty(f) || (S[f] = []), S[f].push(() => {
					i[s] = W[f], ++u, u === o.length && t(i);
				}));
			}), o.length === 0 && t(i);
		}
		function se(r) {
			var e = q[r];
			delete q[r];
			var n = e.rawConstructor, t = e.rawDestructor, i = e.fields, o = i.map((u) => u.getterReturnType).concat(i.map((u) => u.setterArgumentType));
			Ar([r], o, (u) => {
				var f = {};
				return i.forEach((s, c) => {
					var l = s.fieldName, v = u[c], y = s.getter, m = s.getterContext, E = u[c + i.length], k = s.setter, w = s.setterContext;
					f[l] = {
						read: (V) => v.fromWireType(y(m, V)),
						write: (V, tr) => {
							var R = [];
							k(w, V, E.toWireType(R, tr)), mr(R);
						}
					};
				}), [{
					name: e.name,
					fromWireType: function(s) {
						var c = {};
						for (var l in f) c[l] = f[l].read(s);
						return t(s), c;
					},
					toWireType: function(s, c) {
						for (var l in f) if (!(l in c)) throw new TypeError("Missing field:  \"" + l + "\"");
						var v = n();
						for (l in f) f[l].write(v, c[l]);
						return s !== null && s.push(t, v), v;
					},
					argPackAdvance: 8,
					readValueFromPointer: K,
					destructorFunction: t
				}];
			});
		}
		function ce(r, e, n, t, i) {}
		function z(r) {
			switch (r) {
				case 1: return 0;
				case 2: return 1;
				case 4: return 2;
				case 8: return 3;
				default: throw new TypeError("Unknown type size: " + r);
			}
		}
		function le() {
			for (var r = new Array(256), e = 0; e < 256; ++e) r[e] = String.fromCharCode(e);
			Er = r;
		}
		var Er = void 0;
		function p(r) {
			for (var e = "", n = r; h[n];) e += Er[h[n++]];
			return e;
		}
		var Cr = void 0;
		function _(r) {
			throw new Cr(r);
		}
		function A(r, e, n = {}) {
			if (!("argPackAdvance" in e)) throw new TypeError("registerType registeredInstance requires argPackAdvance");
			var t = e.name;
			if (r || _("type \"" + t + "\" must have a positive integer typeid pointer"), W.hasOwnProperty(r)) {
				if (n.ignoreDuplicateRegistrations) return;
				_("Cannot register type '" + t + "' twice");
			}
			if (W[r] = e, delete Z[r], S.hasOwnProperty(r)) {
				var i = S[r];
				delete S[r], i.forEach((o) => o());
			}
		}
		function ve(r, e, n, t, i) {
			var o = z(n);
			e = p(e), A(r, {
				name: e,
				fromWireType: function(u) {
					return !!u;
				},
				toWireType: function(u, f) {
					return f ? t : i;
				},
				argPackAdvance: 8,
				readValueFromPointer: function(u) {
					var f;
					if (n === 1) f = $;
					else if (n === 2) f = F;
					else if (n === 4) f = g;
					else throw new TypeError("Unknown boolean type size: " + e);
					return this.fromWireType(f[u >> o]);
				},
				destructorFunction: null
			});
		}
		var er = [], b = [
			{},
			{ value: void 0 },
			{ value: null },
			{ value: !0 },
			{ value: !1 }
		];
		function Rr(r) {
			r > 4 && --b[r].refcount === 0 && (b[r] = void 0, er.push(r));
		}
		function de() {
			for (var r = 0, e = 5; e < b.length; ++e) b[e] !== void 0 && ++r;
			return r;
		}
		function pe() {
			for (var r = 5; r < b.length; ++r) if (b[r] !== void 0) return b[r];
			return null;
		}
		function he() {
			a.count_emval_handles = de, a.get_first_emval = pe;
		}
		var j = {
			toValue: (r) => (r || _("Cannot use deleted val. handle = " + r), b[r].value),
			toHandle: (r) => {
				switch (r) {
					case void 0: return 1;
					case null: return 2;
					case !0: return 3;
					case !1: return 4;
					default:
						var e = er.length ? er.pop() : b.length;
						return b[e] = {
							refcount: 1,
							value: r
						}, e;
				}
			}
		};
		function ge(r, e) {
			e = p(e), A(r, {
				name: e,
				fromWireType: function(n) {
					var t = j.toValue(n);
					return Rr(n), t;
				},
				toWireType: function(n, t) {
					return j.toHandle(t);
				},
				argPackAdvance: 8,
				readValueFromPointer: K,
				destructorFunction: null
			});
		}
		function _e(r, e, n) {
			if (r[e].overloadTable === void 0) {
				var t = r[e];
				r[e] = function() {
					return r[e].overloadTable.hasOwnProperty(arguments.length) || _("Function '" + n + "' called with an invalid number of arguments (" + arguments.length + ") - expects one of (" + r[e].overloadTable + ")!"), r[e].overloadTable[arguments.length].apply(this, arguments);
				}, r[e].overloadTable = [], r[e].overloadTable[t.argCount] = t;
			}
		}
		function $r(r, e, n) {
			a.hasOwnProperty(r) ? ((n === void 0 || a[r].overloadTable !== void 0 && a[r].overloadTable[n] !== void 0) && _("Cannot register public name '" + r + "' twice"), _e(a, r, r), a.hasOwnProperty(n) && _("Cannot register multiple overloads of a function with the same number of arguments (" + n + ")!"), a[r].overloadTable[n] = e) : (a[r] = e, n !== void 0 && (a[r].numArguments = n));
		}
		function ye(r, e, n) {
			switch (e) {
				case 0: return function(t) {
					var i = n ? $ : h;
					return this.fromWireType(i[t]);
				};
				case 1: return function(t) {
					var i = n ? F : L;
					return this.fromWireType(i[t >> 1]);
				};
				case 2: return function(t) {
					var i = n ? g : d;
					return this.fromWireType(i[t >> 2]);
				};
				default: throw new TypeError("Unknown integer type: " + r);
			}
		}
		function me(r, e, n, t) {
			var i = z(n);
			e = p(e);
			function o() {}
			o.values = {}, A(r, {
				name: e,
				constructor: o,
				fromWireType: function(u) {
					return this.constructor.values[u];
				},
				toWireType: function(u, f) {
					return f.value;
				},
				argPackAdvance: 8,
				readValueFromPointer: ye(e, i, t),
				destructorFunction: null
			}), $r(e, o);
		}
		function Fr(r) {
			var e = jr(r), n = p(e);
			return C(e), n;
		}
		function Pr(r, e) {
			var n = W[r];
			return n === void 0 && _(e + " has unknown type " + Fr(r)), n;
		}
		function be(r, e, n) {
			var t = Pr(r, "enum");
			e = p(e);
			var i = t.constructor, o = Object.create(t.constructor.prototype, {
				value: { value: n },
				constructor: { value: br(t.name + "_" + e, function() {}) }
			});
			i.values[n] = o, i[e] = o;
		}
		function we(r, e) {
			switch (e) {
				case 2: return function(n) {
					return this.fromWireType(sr[n >> 2]);
				};
				case 3: return function(n) {
					return this.fromWireType(cr[n >> 3]);
				};
				default: throw new TypeError("Unknown float type: " + r);
			}
		}
		function Te(r, e, n) {
			var t = z(n);
			e = p(e), A(r, {
				name: e,
				fromWireType: function(i) {
					return i;
				},
				toWireType: function(i, o) {
					return o;
				},
				argPackAdvance: 8,
				readValueFromPointer: we(e, t),
				destructorFunction: null
			});
		}
		function Ae(r, e, n, t, i, o) {
			var u = e.length;
			u < 2 && _("argTypes array size mismatch! Must at least get return value and 'this' types!");
			for (var f = e[1] !== null && n !== null, s = !1, c = 1; c < e.length; ++c) if (e[c] !== null && e[c].destructorFunction === void 0) {
				s = !0;
				break;
			}
			var l = e[0].name !== "void", v = u - 2, y = new Array(v), m = [], E = [];
			return function() {
				arguments.length !== v && _("function " + r + " called with " + arguments.length + " arguments, expected " + v + " args!"), E.length = 0;
				var k;
				m.length = f ? 2 : 1, m[0] = i, f && (k = e[1].toWireType(E, this), m[1] = k);
				for (var w = 0; w < v; ++w) y[w] = e[w + 2].toWireType(E, arguments[w]), m.push(y[w]);
				function V(tr) {
					if (s) mr(E);
					else for (var R = f ? 1 : 2; R < e.length; R++) {
						var on = R === 1 ? k : y[R - 2];
						e[R].destructorFunction !== null && e[R].destructorFunction(on);
					}
					if (l) return e[0].fromWireType(tr);
				}
				return V(t.apply(null, m));
			};
		}
		function Ee(r, e) {
			for (var n = [], t = 0; t < r; t++) n.push(d[e + t * 4 >> 2]);
			return n;
		}
		function Ce(r, e, n) {
			a.hasOwnProperty(r) || Tr("Replacing nonexistant public symbol"), a[r].overloadTable !== void 0 && n !== void 0 ? a[r].overloadTable[n] = e : (a[r] = e, a[r].argCount = n);
		}
		function Re(r, e, n) {
			var t = a["dynCall_" + r];
			return n && n.length ? t.apply(null, [e].concat(n)) : t.call(null, e);
		}
		var G = [];
		function Ur(r) {
			var e = G[r];
			return e || (r >= G.length && (G.length = r + 1), G[r] = e = vr.get(r)), e;
		}
		function $e(r, e, n) {
			return r.includes("j") ? Re(r, e, n) : Ur(e).apply(null, n);
		}
		function Fe(r, e) {
			var n = [];
			return function() {
				return n.length = 0, Object.assign(n, arguments), $e(r, e, n);
			};
		}
		function H(r, e) {
			r = p(r);
			function n() {
				return r.includes("j") ? Fe(r, e) : Ur(e);
			}
			var t = n();
			return typeof t != "function" && _("unknown function pointer with signature " + r + ": " + e), t;
		}
		var Wr = void 0;
		function Pe(r, e) {
			var n = [], t = {};
			function i(o) {
				if (!t[o] && !W[o]) {
					if (Z[o]) {
						Z[o].forEach(i);
						return;
					}
					n.push(o), t[o] = !0;
				}
			}
			throw e.forEach(i), new Wr(r + ": " + n.map(Fr).join([", "]));
		}
		function Ue(r, e, n, t, i, o, u) {
			var f = Ee(e, n);
			r = p(r), i = H(t, i), $r(r, function() {
				Pe("Cannot call " + r + " due to unbound types", f);
			}, e - 1), Ar([], f, function(s) {
				var c = [s[0], null].concat(s.slice(1));
				return Ce(r, Ae(r, c, null, i, o, u), e - 1), [];
			});
		}
		function We(r, e, n) {
			switch (e) {
				case 0: return n ? function(i) {
					return $[i];
				} : function(i) {
					return h[i];
				};
				case 1: return n ? function(i) {
					return F[i >> 1];
				} : function(i) {
					return L[i >> 1];
				};
				case 2: return n ? function(i) {
					return g[i >> 2];
				} : function(i) {
					return d[i >> 2];
				};
				default: throw new TypeError("Unknown integer type: " + r);
			}
		}
		function ke(r, e, n, t, i) {
			e = p(e), i === -1 && (i = 0xffffffff);
			var o = z(n), u = (l) => l;
			if (t === 0) {
				var f = 32 - 8 * n;
				u = (l) => l << f >>> f;
			}
			var s = e.includes("unsigned"), c;
			s ? c = function(l, v) {
				return this.name, v >>> 0;
			} : c = function(l, v) {
				return this.name, v;
			}, A(r, {
				name: e,
				fromWireType: u,
				toWireType: c,
				argPackAdvance: 8,
				readValueFromPointer: We(e, o, t !== 0),
				destructorFunction: null
			});
		}
		function Se(r, e, n) {
			var t = [
				Int8Array,
				Uint8Array,
				Int16Array,
				Uint16Array,
				Int32Array,
				Uint32Array,
				Float32Array,
				Float64Array
			][e];
			function i(o) {
				o = o >> 2;
				var u = d, f = u[o], s = u[o + 1];
				return new t(u.buffer, s, f);
			}
			n = p(n), A(r, {
				name: n,
				fromWireType: i,
				argPackAdvance: 8,
				readValueFromPointer: i
			}, { ignoreDuplicateRegistrations: !0 });
		}
		function je(r, e) {
			e = p(e);
			var n = e === "std::string";
			A(r, {
				name: e,
				fromWireType: function(t) {
					var i = d[t >> 2], o = t + 4, u;
					if (n) for (var f = o, s = 0; s <= i; ++s) {
						var c = o + s;
						if (s == i || h[c] == 0) {
							var l = c - f, v = Br(f, l);
							u === void 0 ? u = v : (u += "\0", u += v), f = c + 1;
						}
					}
					else {
						for (var y = new Array(i), s = 0; s < i; ++s) y[s] = String.fromCharCode(h[o + s]);
						u = y.join("");
					}
					return C(t), u;
				},
				toWireType: function(t, i) {
					i instanceof ArrayBuffer && (i = new Uint8Array(i));
					var o, u = typeof i == "string";
					u || i instanceof Uint8Array || i instanceof Uint8ClampedArray || i instanceof Int8Array || _("Cannot pass non-string to std::string"), n && u ? o = xr(i) : o = i.length;
					var f = nr(4 + o + 1), s = f + 4;
					if (d[f >> 2] = o, n && u) Lr(i, s, o + 1);
					else if (u) for (var c = 0; c < o; ++c) {
						var l = i.charCodeAt(c);
						l > 255 && (C(s), _("String has UTF-16 code units that do not fit in 8 bits")), h[s + c] = l;
					}
					else for (var c = 0; c < o; ++c) h[s + c] = i[c];
					return t !== null && t.push(C, f), f;
				},
				argPackAdvance: 8,
				readValueFromPointer: K,
				destructorFunction: function(t) {
					C(t);
				}
			});
		}
		function De(r, e) {
			for (var n = "", t = 0; !(t >= e / 2); ++t) {
				var i = F[r + t * 2 >> 1];
				if (i == 0) break;
				n += String.fromCharCode(i);
			}
			return n;
		}
		function Ie(r, e, n) {
			if (n === void 0 && (n = 0x7fffffff), n < 2) return 0;
			n -= 2;
			for (var t = e, i = n < r.length * 2 ? n / 2 : r.length, o = 0; o < i; ++o) {
				var u = r.charCodeAt(o);
				F[e >> 1] = u, e += 2;
			}
			return F[e >> 1] = 0, e - t;
		}
		function Oe(r) {
			return r.length * 2;
		}
		function He(r, e) {
			for (var n = 0, t = ""; !(n >= e / 4);) {
				var i = g[r + n * 4 >> 2];
				if (i == 0) break;
				if (++n, i >= 65536) {
					var o = i - 65536;
					t += String.fromCharCode(55296 | o >> 10, 56320 | o & 1023);
				} else t += String.fromCharCode(i);
			}
			return t;
		}
		function Ve(r, e, n) {
			if (n === void 0 && (n = 0x7fffffff), n < 4) return 0;
			for (var t = e, i = t + n - 4, o = 0; o < r.length; ++o) {
				var u = r.charCodeAt(o);
				if (u >= 55296 && u <= 57343) {
					var f = r.charCodeAt(++o);
					u = 65536 + ((u & 1023) << 10) | f & 1023;
				}
				if (g[e >> 2] = u, e += 4, e + 4 > i) break;
			}
			return g[e >> 2] = 0, e - t;
		}
		function Me(r) {
			for (var e = 0, n = 0; n < r.length; ++n) {
				var t = r.charCodeAt(n);
				t >= 55296 && t <= 57343 && ++n, e += 4;
			}
			return e;
		}
		function Be(r, e, n) {
			n = p(n);
			var t, i, o, u, f;
			e === 2 ? (t = De, i = Ie, u = Oe, o = () => L, f = 1) : e === 4 && (t = He, i = Ve, u = Me, o = () => d, f = 2), A(r, {
				name: n,
				fromWireType: function(s) {
					for (var c = d[s >> 2], l = o(), v, y = s + 4, m = 0; m <= c; ++m) {
						var E = s + 4 + m * e;
						if (m == c || l[E >> f] == 0) {
							var k = E - y, w = t(y, k);
							v === void 0 ? v = w : (v += "\0", v += w), y = E + e;
						}
					}
					return C(s), v;
				},
				toWireType: function(s, c) {
					typeof c != "string" && _("Cannot pass non-string to C++ string type " + n);
					var l = u(c), v = nr(4 + l + e);
					return d[v >> 2] = l >> f, i(c, v + 4, l + e), s !== null && s.push(C, v), v;
				},
				argPackAdvance: 8,
				readValueFromPointer: K,
				destructorFunction: function(s) {
					C(s);
				}
			});
		}
		function Ne(r, e, n, t, i, o) {
			q[r] = {
				name: p(e),
				rawConstructor: H(n, t),
				rawDestructor: H(i, o),
				fields: []
			};
		}
		function Le(r, e, n, t, i, o, u, f, s, c) {
			q[r].fields.push({
				fieldName: p(e),
				getterReturnType: n,
				getter: H(t, i),
				getterContext: o,
				setterArgumentType: u,
				setter: H(f, s),
				setterContext: c
			});
		}
		function xe(r, e) {
			e = p(e), A(r, {
				isVoid: !0,
				name: e,
				argPackAdvance: 0,
				fromWireType: function() {},
				toWireType: function(n, t) {}
			});
		}
		var qe = {};
		function Ke(r) {
			var e = qe[r];
			return e === void 0 ? p(r) : e;
		}
		function kr() {
			if (typeof globalThis == "object") return globalThis;
			function r(e) {
				e.$$$embind_global$$$ = e;
				var n = typeof $$$embind_global$$$ == "object" && e.$$$embind_global$$$ == e;
				return n || delete e.$$$embind_global$$$, n;
			}
			if (typeof $$$embind_global$$$ == "object" || (typeof global == "object" && r(global) ? $$$embind_global$$$ = global : typeof self == "object" && r(self) && ($$$embind_global$$$ = self), typeof $$$embind_global$$$ == "object")) return $$$embind_global$$$;
			throw Error("unable to get global object.");
		}
		function Ze(r) {
			return r === 0 ? j.toHandle(kr()) : (r = Ke(r), j.toHandle(kr()[r]));
		}
		function ze(r) {
			r > 4 && (b[r].refcount += 1);
		}
		function Ge(r) {
			var e = new Array(r + 1);
			return function(n, t, i) {
				e[0] = n;
				for (var o = 0; o < r; ++o) {
					var u = Pr(d[t + o * 4 >> 2], "parameter " + o);
					e[o + 1] = u.readValueFromPointer(i), i += u.argPackAdvance;
				}
				var f = new (n.bind.apply(n, e))();
				return j.toHandle(f);
			};
		}
		var Sr = {};
		function Xe(r, e, n, t) {
			r = j.toValue(r);
			var i = Sr[e];
			return i || (i = Ge(e), Sr[e] = i), i(r, n, t);
		}
		function Je() {
			x("");
		}
		function Qe(r, e, n) {
			h.copyWithin(r, e, e + n);
		}
		function Ye() {
			return 0x80000000;
		}
		function rn(r) {
			var e = N.buffer;
			try {
				return N.grow(r - e.byteLength + 65535 >>> 16), lr(), 1;
			} catch {}
		}
		function en(r) {
			var e = h.length;
			r = r >>> 0;
			var n = Ye();
			if (r > n) return !1;
			let t = (u, f) => u + (f - u % f) % f;
			for (var i = 1; i <= 4; i *= 2) {
				var o = e * (1 + .2 / i);
				if (o = Math.min(o, r + 0x6000000), rn(Math.min(n, t(Math.max(r, o), 65536)))) return !0;
			}
			return !1;
		}
		wr = a.InternalError = rr(Error, "InternalError"), le(), Cr = a.BindingError = rr(Error, "BindingError"), he(), Wr = a.UnboundTypeError = rr(Error, "UnboundTypeError");
		var nn = {
			k: oe,
			m: se,
			o: ce,
			t: ve,
			s: ge,
			q: me,
			d: be,
			h: Te,
			f: Ue,
			c: ke,
			b: Se,
			i: je,
			e: Be,
			n: Ne,
			a: Le,
			u: xe,
			j: Rr,
			w: Ze,
			l: ze,
			v: Xe,
			g: Je,
			r: Qe,
			p: en
		};
		ne();
		var nr = function() {
			return (nr = a.asm.z).apply(null, arguments);
		}, C = function() {
			return (C = a.asm.A).apply(null, arguments);
		}, jr = a.___getTypeName = function() {
			return (jr = a.___getTypeName = a.asm.B).apply(null, arguments);
		}, tn = a.__embind_initialize_bindings = function() {
			return (tn = a.__embind_initialize_bindings = a.asm.C).apply(null, arguments);
		}, Dr = function() {
			return (Dr = a.asm.E).apply(null, arguments);
		}, X;
		O = function r() {
			X || Ir(), X || (O = r);
		};
		function Ir() {
			if (P > 0 || (qr(), P > 0)) return;
			function r() {
				X || (X = !0, a.calledRun = !0, !ur && (Kr(), or(a), a.onRuntimeInitialized && a.onRuntimeInitialized(), Zr()));
			}
			a.setStatus ? (a.setStatus("Running..."), setTimeout(function() {
				setTimeout(function() {
					a.setStatus("");
				}, 1), r();
			}, 1)) : r();
		}
		if (a.preInit) for (typeof a.preInit == "function" && (a.preInit = [a.preInit]); a.preInit.length > 0;) a.preInit.pop()();
		return Ir(), a.ready;
	});
})();
export { an as default };
