var un = (() => {
	var or = import.meta.url;
	return (function(a = {}) {
		var a = typeof a < "u" ? a : {}, ar, M;
		a.ready = new Promise(function(r, e) {
			ar = r, M = e;
		});
		const Hr = globalThis.ServiceWorkerGlobalScope !== void 0 && typeof self < "u" && globalThis.caches && globalThis.caches.default !== void 0, Vr = typeof process == "object" && process.release && process.release.name === "node";
		(Hr || Vr) && (globalThis.ImageData || (globalThis.ImageData = class {
			constructor(e, n, t) {
				this.data = e, this.width = n, this.height = t;
			}
		}), import.meta.url === void 0 && (import.meta.url = "https://localhost"), typeof self < "u" && self.location === void 0 && (self.location = { href: "" }));
		var ur = Object.assign({}, a), fr = typeof window == "object", B = typeof importScripts == "function";
		typeof process == "object" && typeof process.versions == "object" && process.versions.node;
		var T = "";
		function Mr(r) {
			return a.locateFile ? a.locateFile(r, T) : T + r;
		}
		var Q;
		(fr || B) && (B ? T = self.location.href : typeof document < "u" && document.currentScript && (T = document.currentScript.src), or && (T = or), T.indexOf("blob:") !== 0 ? T = T.substr(0, T.replace(/[?#].*/, "").lastIndexOf("/") + 1) : T = "", B && (Q = (r) => {
			var e = new XMLHttpRequest();
			return e.open("GET", r, !1), e.responseType = "arraybuffer", e.send(null), new Uint8Array(e.response);
		})), a.print || (() => {}).bind(console);
		var D = a.printErr || (() => {}).bind(console);
		Object.assign(a, ur), ur = null, a.arguments && a.arguments, a.thisProgram && a.thisProgram, a.quit && a.quit;
		var I;
		a.wasmBinary && (I = a.wasmBinary), a.noExitRuntime, typeof WebAssembly != "object" && q("no native wasm support detected");
		var N, sr = !1;
		function Br(r, e, n) {
			for (var t = e + n, i = ""; !(e >= t);) {
				var o = r[e++];
				if (!o) return i;
				if (!(o & 128)) {
					i += String.fromCharCode(o);
					continue;
				}
				var f = r[e++] & 63;
				if ((o & 224) == 192) {
					i += String.fromCharCode((o & 31) << 6 | f);
					continue;
				}
				var u = r[e++] & 63;
				if ((o & 240) == 224 ? o = (o & 15) << 12 | f << 6 | u : o = (o & 7) << 18 | f << 12 | u << 6 | r[e++] & 63, o < 65536) i += String.fromCharCode(o);
				else {
					var s = o - 65536;
					i += String.fromCharCode(55296 | s >> 10, 56320 | s & 1023);
				}
			}
			return i;
		}
		function Nr(r, e) {
			return r ? Br(h, r, e) : "";
		}
		function Lr(r, e, n, t) {
			if (!(t > 0)) return 0;
			for (var i = n, o = n + t - 1, f = 0; f < r.length; ++f) {
				var u = r.charCodeAt(f);
				if (u >= 55296 && u <= 57343) {
					var s = r.charCodeAt(++f);
					u = 65536 + ((u & 1023) << 10) | s & 1023;
				}
				if (u <= 127) {
					if (n >= o) break;
					e[n++] = u;
				} else if (u <= 2047) {
					if (n + 1 >= o) break;
					e[n++] = 192 | u >> 6, e[n++] = 128 | u & 63;
				} else if (u <= 65535) {
					if (n + 2 >= o) break;
					e[n++] = 224 | u >> 12, e[n++] = 128 | u >> 6 & 63, e[n++] = 128 | u & 63;
				} else {
					if (n + 3 >= o) break;
					e[n++] = 240 | u >> 18, e[n++] = 128 | u >> 12 & 63, e[n++] = 128 | u >> 6 & 63, e[n++] = 128 | u & 63;
				}
			}
			return e[n] = 0, n - i;
		}
		function qr(r, e, n) {
			return Lr(r, h, e, n);
		}
		function Kr(r) {
			for (var e = 0, n = 0; n < r.length; ++n) {
				var t = r.charCodeAt(n);
				t <= 127 ? e++ : t <= 2047 ? e += 2 : t >= 55296 && t <= 57343 ? (e += 4, ++n) : e += 3;
			}
			return e;
		}
		var R, h, $, L, g, d, cr, lr;
		function vr() {
			var r = N.buffer;
			a.HEAP8 = R = new Int8Array(r), a.HEAP16 = $ = new Int16Array(r), a.HEAP32 = g = new Int32Array(r), a.HEAPU8 = h = new Uint8Array(r), a.HEAPU16 = L = new Uint16Array(r), a.HEAPU32 = d = new Uint32Array(r), a.HEAPF32 = cr = new Float32Array(r), a.HEAPF64 = lr = new Float64Array(r);
		}
		var dr, pr = [], hr = [], gr = [];
		function Zr() {
			if (a.preRun) for (typeof a.preRun == "function" && (a.preRun = [a.preRun]); a.preRun.length;) Xr(a.preRun.shift());
			rr(pr);
		}
		function zr() {
			rr(hr);
		}
		function Gr() {
			if (a.postRun) for (typeof a.postRun == "function" && (a.postRun = [a.postRun]); a.postRun.length;) Jr(a.postRun.shift());
			rr(gr);
		}
		function Xr(r) {
			pr.unshift(r);
		}
		function xr(r) {
			hr.unshift(r);
		}
		function Jr(r) {
			gr.unshift(r);
		}
		var F = 0, Y = null, O = null;
		function Qr(r) {
			F++, a.monitorRunDependencies && a.monitorRunDependencies(F);
		}
		function Yr(r) {
			if (F--, a.monitorRunDependencies && a.monitorRunDependencies(F), F == 0 && (Y !== null && (clearInterval(Y), Y = null), O)) {
				var e = O;
				O = null, e();
			}
		}
		function q(r) {
			a.onAbort && a.onAbort(r), r = "Aborted(" + r + ")", D(r), sr = !0, r += ". Build with -sASSERTIONS for more info.";
			var e = new WebAssembly.RuntimeError(r);
			throw M(e), e;
		}
		var re = "data:application/octet-stream;base64,";
		function _r(r) {
			return r.startsWith(re);
		}
		var P;
		a.locateFile ? (P = "webp_enc.wasm", _r(P) || (P = Mr(P))) : P = new URL("/_astro/webp_enc-BpZvKflB.wasm", "" + import.meta.url).href;
		function yr(r) {
			try {
				if (r == P && I) return new Uint8Array(I);
				if (Q) return Q(r);
				throw "both async and sync fetching of the wasm failed";
			} catch (e) {
				q(e);
			}
		}
		function ee(r) {
			return !I && (fr || B) && typeof fetch == "function" ? fetch(r, { credentials: "same-origin" }).then(function(e) {
				if (!e.ok) throw "failed to load wasm binary file at '" + r + "'";
				return e.arrayBuffer();
			}).catch(function() {
				return yr(r);
			}) : Promise.resolve().then(function() {
				return yr(r);
			});
		}
		function mr(r, e, n) {
			return ee(r).then(function(t) {
				return WebAssembly.instantiate(t, e);
			}).then(function(t) {
				return t;
			}).then(n, function(t) {
				D("failed to asynchronously prepare wasm: " + t), q(t);
			});
		}
		function ne(r, e, n, t) {
			return !r && typeof WebAssembly.instantiateStreaming == "function" && !_r(e) && typeof fetch == "function" ? fetch(e, { credentials: "same-origin" }).then(function(i) {
				return WebAssembly.instantiateStreaming(i, n).then(t, function(o) {
					return D("wasm streaming compile failed: " + o), D("falling back to ArrayBuffer instantiation"), mr(e, n, t);
				});
			}) : mr(e, n, t);
		}
		function te() {
			var r = { a: tn };
			function e(t, i) {
				var o = t.exports;
				return a.asm = o, N = a.asm.x, vr(), dr = a.asm.D, xr(a.asm.y), Yr("wasm-instantiate"), o;
			}
			Qr("wasm-instantiate");
			function n(t) {
				e(t.instance);
			}
			if (a.instantiateWasm) try {
				return a.instantiateWasm(r, e);
			} catch (t) {
				D("Module.instantiateWasm callback failed with error: " + t), M(t);
			}
			return ne(I, P, r, n).catch(M), {};
		}
		function rr(r) {
			for (; r.length > 0;) r.shift()(a);
		}
		function ie(r) {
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
				e = e ? 1 : 0, R[this.ptr + 12 >> 0] = e;
			}, this.get_caught = function() {
				return R[this.ptr + 12 >> 0] != 0;
			}, this.set_rethrown = function(e) {
				e = e ? 1 : 0, R[this.ptr + 13 >> 0] = e;
			}, this.get_rethrown = function() {
				return R[this.ptr + 13 >> 0] != 0;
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
				if (Ir(this.get_type())) return d[this.excPtr >> 2];
				var e = this.get_adjusted_ptr();
				return e !== 0 ? e : this.excPtr;
			};
		}
		var oe = 0;
		function ae(r, e, n) {
			throw new ie(r).init(e, n), oe++, r;
		}
		var K = {};
		function br(r) {
			for (; r.length;) {
				var e = r.pop();
				r.pop()(e);
			}
		}
		function Z(r) {
			return this.fromWireType(g[r >> 2]);
		}
		var k = {}, U = {}, z = {}, ue = 48, fe = 57;
		function se(r) {
			if (r === void 0) return "_unknown";
			r = r.replace(/[^a-zA-Z0-9_]/g, "$");
			var e = r.charCodeAt(0);
			return e >= ue && e <= fe ? "_" + r : r;
		}
		function wr(r, e) {
			return r = se(r), { [r]: function() {
				return e.apply(this, arguments);
			} }[r];
		}
		function er(r, e) {
			var n = wr(e, function(t) {
				this.name = e, this.message = t;
				var i = new Error(t).stack;
				i !== void 0 && (this.stack = this.toString() + `
` + i.replace(/^Error(:[^\n]*)?\n/, ""));
			});
			return n.prototype = Object.create(r.prototype), n.prototype.constructor = n, n.prototype.toString = function() {
				return this.message === void 0 ? this.name : this.name + ": " + this.message;
			}, n;
		}
		var Tr = void 0;
		function Ar(r) {
			throw new Tr(r);
		}
		function Er(r, e, n) {
			r.forEach(function(u) {
				z[u] = e;
			});
			function t(u) {
				var s = n(u);
				s.length !== r.length && Ar("Mismatched type converter count");
				for (var c = 0; c < r.length; ++c) A(r[c], s[c]);
			}
			var i = new Array(e.length), o = [], f = 0;
			e.forEach((u, s) => {
				U.hasOwnProperty(u) ? i[s] = U[u] : (o.push(u), k.hasOwnProperty(u) || (k[u] = []), k[u].push(() => {
					i[s] = U[u], ++f, f === o.length && t(i);
				}));
			}), o.length === 0 && t(i);
		}
		function ce(r) {
			var e = K[r];
			delete K[r];
			var n = e.rawConstructor, t = e.rawDestructor, i = e.fields, o = i.map((f) => f.getterReturnType).concat(i.map((f) => f.setterArgumentType));
			Er([r], o, (f) => {
				var u = {};
				return i.forEach((s, c) => {
					var l = s.fieldName, v = f[c], y = s.getter, m = s.getterContext, E = f[c + i.length], W = s.setter, w = s.setterContext;
					u[l] = {
						read: (V) => v.fromWireType(y(m, V)),
						write: (V, ir) => {
							var J = [];
							W(w, V, E.toWireType(J, ir)), br(J);
						}
					};
				}), [{
					name: e.name,
					fromWireType: function(s) {
						var c = {};
						for (var l in u) c[l] = u[l].read(s);
						return t(s), c;
					},
					toWireType: function(s, c) {
						for (var l in u) if (!(l in c)) throw new TypeError("Missing field:  \"" + l + "\"");
						var v = n();
						for (l in u) u[l].write(v, c[l]);
						return s !== null && s.push(t, v), v;
					},
					argPackAdvance: 8,
					readValueFromPointer: Z,
					destructorFunction: t
				}];
			});
		}
		function le(r, e, n, t, i) {}
		function G(r) {
			switch (r) {
				case 1: return 0;
				case 2: return 1;
				case 4: return 2;
				case 8: return 3;
				default: throw new TypeError("Unknown type size: " + r);
			}
		}
		function ve() {
			for (var r = new Array(256), e = 0; e < 256; ++e) r[e] = String.fromCharCode(e);
			Cr = r;
		}
		var Cr = void 0;
		function p(r) {
			for (var e = "", n = r; h[n];) e += Cr[h[n++]];
			return e;
		}
		var Rr = void 0;
		function _(r) {
			throw new Rr(r);
		}
		function A(r, e, n = {}) {
			if (!("argPackAdvance" in e)) throw new TypeError("registerType registeredInstance requires argPackAdvance");
			var t = e.name;
			if (r || _("type \"" + t + "\" must have a positive integer typeid pointer"), U.hasOwnProperty(r)) {
				if (n.ignoreDuplicateRegistrations) return;
				_("Cannot register type '" + t + "' twice");
			}
			if (U[r] = e, delete z[r], k.hasOwnProperty(r)) {
				var i = k[r];
				delete k[r], i.forEach((o) => o());
			}
		}
		function de(r, e, n, t, i) {
			var o = G(n);
			e = p(e), A(r, {
				name: e,
				fromWireType: function(f) {
					return !!f;
				},
				toWireType: function(f, u) {
					return u ? t : i;
				},
				argPackAdvance: 8,
				readValueFromPointer: function(f) {
					var u;
					if (n === 1) u = R;
					else if (n === 2) u = $;
					else if (n === 4) u = g;
					else throw new TypeError("Unknown boolean type size: " + e);
					return this.fromWireType(u[f >> o]);
				},
				destructorFunction: null
			});
		}
		var nr = [], b = [
			{},
			{ value: void 0 },
			{ value: null },
			{ value: !0 },
			{ value: !1 }
		];
		function $r(r) {
			r > 4 && --b[r].refcount === 0 && (b[r] = void 0, nr.push(r));
		}
		function pe() {
			for (var r = 0, e = 5; e < b.length; ++e) b[e] !== void 0 && ++r;
			return r;
		}
		function he() {
			for (var r = 5; r < b.length; ++r) if (b[r] !== void 0) return b[r];
			return null;
		}
		function ge() {
			a.count_emval_handles = pe, a.get_first_emval = he;
		}
		var S = {
			toValue: (r) => (r || _("Cannot use deleted val. handle = " + r), b[r].value),
			toHandle: (r) => {
				switch (r) {
					case void 0: return 1;
					case null: return 2;
					case !0: return 3;
					case !1: return 4;
					default:
						var e = nr.length ? nr.pop() : b.length;
						return b[e] = {
							refcount: 1,
							value: r
						}, e;
				}
			}
		};
		function _e(r, e) {
			e = p(e), A(r, {
				name: e,
				fromWireType: function(n) {
					var t = S.toValue(n);
					return $r(n), t;
				},
				toWireType: function(n, t) {
					return S.toHandle(t);
				},
				argPackAdvance: 8,
				readValueFromPointer: Z,
				destructorFunction: null
			});
		}
		function ye(r, e, n) {
			if (r[e].overloadTable === void 0) {
				var t = r[e];
				r[e] = function() {
					return r[e].overloadTable.hasOwnProperty(arguments.length) || _("Function '" + n + "' called with an invalid number of arguments (" + arguments.length + ") - expects one of (" + r[e].overloadTable + ")!"), r[e].overloadTable[arguments.length].apply(this, arguments);
				}, r[e].overloadTable = [], r[e].overloadTable[t.argCount] = t;
			}
		}
		function Fr(r, e, n) {
			a.hasOwnProperty(r) ? ((n === void 0 || a[r].overloadTable !== void 0 && a[r].overloadTable[n] !== void 0) && _("Cannot register public name '" + r + "' twice"), ye(a, r, r), a.hasOwnProperty(n) && _("Cannot register multiple overloads of a function with the same number of arguments (" + n + ")!"), a[r].overloadTable[n] = e) : (a[r] = e, n !== void 0 && (a[r].numArguments = n));
		}
		function me(r, e, n) {
			switch (e) {
				case 0: return function(t) {
					var i = n ? R : h;
					return this.fromWireType(i[t]);
				};
				case 1: return function(t) {
					var i = n ? $ : L;
					return this.fromWireType(i[t >> 1]);
				};
				case 2: return function(t) {
					var i = n ? g : d;
					return this.fromWireType(i[t >> 2]);
				};
				default: throw new TypeError("Unknown integer type: " + r);
			}
		}
		function be(r, e, n, t) {
			var i = G(n);
			e = p(e);
			function o() {}
			o.values = {}, A(r, {
				name: e,
				constructor: o,
				fromWireType: function(f) {
					return this.constructor.values[f];
				},
				toWireType: function(f, u) {
					return u.value;
				},
				argPackAdvance: 8,
				readValueFromPointer: me(e, i, t),
				destructorFunction: null
			}), Fr(e, o);
		}
		function Pr(r) {
			var e = Dr(r), n = p(e);
			return C(e), n;
		}
		function Ur(r, e) {
			var n = U[r];
			return n === void 0 && _(e + " has unknown type " + Pr(r)), n;
		}
		function we(r, e, n) {
			var t = Ur(r, "enum");
			e = p(e);
			var i = t.constructor, o = Object.create(t.constructor.prototype, {
				value: { value: n },
				constructor: { value: wr(t.name + "_" + e, function() {}) }
			});
			i.values[n] = o, i[e] = o;
		}
		function Te(r, e) {
			switch (e) {
				case 2: return function(n) {
					return this.fromWireType(cr[n >> 2]);
				};
				case 3: return function(n) {
					return this.fromWireType(lr[n >> 3]);
				};
				default: throw new TypeError("Unknown float type: " + r);
			}
		}
		function Ae(r, e, n) {
			var t = G(n);
			e = p(e), A(r, {
				name: e,
				fromWireType: function(i) {
					return i;
				},
				toWireType: function(i, o) {
					return o;
				},
				argPackAdvance: 8,
				readValueFromPointer: Te(e, t),
				destructorFunction: null
			});
		}
		function Ee(r, e, n, t, i, o) {
			var f = e.length;
			f < 2 && _("argTypes array size mismatch! Must at least get return value and 'this' types!");
			for (var u = e[1] !== null && n !== null, s = !1, c = 1; c < e.length; ++c) if (e[c] !== null && e[c].destructorFunction === void 0) {
				s = !0;
				break;
			}
			var l = e[0].name !== "void", v = f - 2, y = new Array(v), m = [], E = [];
			return function() {
				arguments.length !== v && _("function " + r + " called with " + arguments.length + " arguments, expected " + v + " args!"), E.length = 0;
				var W;
				m.length = u ? 2 : 1, m[0] = i, u && (W = e[1].toWireType(E, this), m[1] = W);
				for (var w = 0; w < v; ++w) y[w] = e[w + 2].toWireType(E, arguments[w]), m.push(y[w]);
				var V = t.apply(null, m);
				function ir(J) {
					if (s) br(E);
					else for (var j = u ? 1 : 2; j < e.length; j++) {
						var an = j === 1 ? W : y[j - 2];
						e[j].destructorFunction !== null && e[j].destructorFunction(an);
					}
					if (l) return e[0].fromWireType(J);
				}
				return ir(V);
			};
		}
		function Ce(r, e) {
			for (var n = [], t = 0; t < r; t++) n.push(d[e + t * 4 >> 2]);
			return n;
		}
		function Re(r, e, n) {
			a.hasOwnProperty(r) || Ar("Replacing nonexistant public symbol"), a[r].overloadTable !== void 0 && n !== void 0 ? a[r].overloadTable[n] = e : (a[r] = e, a[r].argCount = n);
		}
		function $e(r, e, n) {
			var t = a["dynCall_" + r];
			return n && n.length ? t.apply(null, [e].concat(n)) : t.call(null, e);
		}
		var X = [];
		function Wr(r) {
			var e = X[r];
			return e || (r >= X.length && (X.length = r + 1), X[r] = e = dr.get(r)), e;
		}
		function Fe(r, e, n) {
			return r.includes("j") ? $e(r, e, n) : Wr(e).apply(null, n);
		}
		function Pe(r, e) {
			var n = [];
			return function() {
				return n.length = 0, Object.assign(n, arguments), Fe(r, e, n);
			};
		}
		function H(r, e) {
			r = p(r);
			function n() {
				return r.includes("j") ? Pe(r, e) : Wr(e);
			}
			var t = n();
			return typeof t != "function" && _("unknown function pointer with signature " + r + ": " + e), t;
		}
		var kr = void 0;
		function Ue(r, e) {
			var n = [], t = {};
			function i(o) {
				if (!t[o] && !U[o]) {
					if (z[o]) {
						z[o].forEach(i);
						return;
					}
					n.push(o), t[o] = !0;
				}
			}
			throw e.forEach(i), new kr(r + ": " + n.map(Pr).join([", "]));
		}
		function We(r, e, n, t, i, o, f) {
			var u = Ce(e, n);
			r = p(r), i = H(t, i), Fr(r, function() {
				Ue("Cannot call " + r + " due to unbound types", u);
			}, e - 1), Er([], u, function(s) {
				var c = [s[0], null].concat(s.slice(1));
				return Re(r, Ee(r, c, null, i, o, f), e - 1), [];
			});
		}
		function ke(r, e, n) {
			switch (e) {
				case 0: return n ? function(i) {
					return R[i];
				} : function(i) {
					return h[i];
				};
				case 1: return n ? function(i) {
					return $[i >> 1];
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
		function Se(r, e, n, t, i) {
			e = p(e), i === -1 && (i = 4294967295);
			var o = G(n), f = (l) => l;
			if (t === 0) {
				var u = 32 - 8 * n;
				f = (l) => l << u >>> u;
			}
			var s = e.includes("unsigned"), c;
			s ? c = function(l, v) {
				return this.name, v >>> 0;
			} : c = function(l, v) {
				return this.name, v;
			}, A(r, {
				name: e,
				fromWireType: f,
				toWireType: c,
				argPackAdvance: 8,
				readValueFromPointer: ke(e, o, t !== 0),
				destructorFunction: null
			});
		}
		function je(r, e, n) {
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
				var f = d, u = f[o], s = f[o + 1];
				return new t(f.buffer, s, u);
			}
			n = p(n), A(r, {
				name: n,
				fromWireType: i,
				argPackAdvance: 8,
				readValueFromPointer: i
			}, { ignoreDuplicateRegistrations: !0 });
		}
		function De(r, e) {
			e = p(e);
			var n = e === "std::string";
			A(r, {
				name: e,
				fromWireType: function(t) {
					var i = d[t >> 2], o = t + 4, f;
					if (n) for (var u = o, s = 0; s <= i; ++s) {
						var c = o + s;
						if (s == i || h[c] == 0) {
							var l = c - u, v = Nr(u, l);
							f === void 0 ? f = v : (f += "\0", f += v), u = c + 1;
						}
					}
					else {
						for (var y = new Array(i), s = 0; s < i; ++s) y[s] = String.fromCharCode(h[o + s]);
						f = y.join("");
					}
					return C(t), f;
				},
				toWireType: function(t, i) {
					i instanceof ArrayBuffer && (i = new Uint8Array(i));
					var o, f = typeof i == "string";
					f || i instanceof Uint8Array || i instanceof Uint8ClampedArray || i instanceof Int8Array || _("Cannot pass non-string to std::string"), n && f ? o = Kr(i) : o = i.length;
					var u = tr(4 + o + 1), s = u + 4;
					if (d[u >> 2] = o, n && f) qr(i, s, o + 1);
					else if (f) for (var c = 0; c < o; ++c) {
						var l = i.charCodeAt(c);
						l > 255 && (C(s), _("String has UTF-16 code units that do not fit in 8 bits")), h[s + c] = l;
					}
					else for (var c = 0; c < o; ++c) h[s + c] = i[c];
					return t !== null && t.push(C, u), u;
				},
				argPackAdvance: 8,
				readValueFromPointer: Z,
				destructorFunction: function(t) {
					C(t);
				}
			});
		}
		function Ie(r, e) {
			for (var n = "", t = 0; !(t >= e / 2); ++t) {
				var i = $[r + t * 2 >> 1];
				if (i == 0) break;
				n += String.fromCharCode(i);
			}
			return n;
		}
		function Oe(r, e, n) {
			if (n === void 0 && (n = 2147483647), n < 2) return 0;
			n -= 2;
			for (var t = e, i = n < r.length * 2 ? n / 2 : r.length, o = 0; o < i; ++o) {
				var f = r.charCodeAt(o);
				$[e >> 1] = f, e += 2;
			}
			return $[e >> 1] = 0, e - t;
		}
		function He(r) {
			return r.length * 2;
		}
		function Ve(r, e) {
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
		function Me(r, e, n) {
			if (n === void 0 && (n = 2147483647), n < 4) return 0;
			for (var t = e, i = t + n - 4, o = 0; o < r.length; ++o) {
				var f = r.charCodeAt(o);
				if (f >= 55296 && f <= 57343) {
					var u = r.charCodeAt(++o);
					f = 65536 + ((f & 1023) << 10) | u & 1023;
				}
				if (g[e >> 2] = f, e += 4, e + 4 > i) break;
			}
			return g[e >> 2] = 0, e - t;
		}
		function Be(r) {
			for (var e = 0, n = 0; n < r.length; ++n) {
				var t = r.charCodeAt(n);
				t >= 55296 && t <= 57343 && ++n, e += 4;
			}
			return e;
		}
		function Ne(r, e, n) {
			n = p(n);
			var t, i, o, f, u;
			e === 2 ? (t = Ie, i = Oe, f = He, o = () => L, u = 1) : e === 4 && (t = Ve, i = Me, f = Be, o = () => d, u = 2), A(r, {
				name: n,
				fromWireType: function(s) {
					for (var c = d[s >> 2], l = o(), v, y = s + 4, m = 0; m <= c; ++m) {
						var E = s + 4 + m * e;
						if (m == c || l[E >> u] == 0) {
							var W = E - y, w = t(y, W);
							v === void 0 ? v = w : (v += "\0", v += w), y = E + e;
						}
					}
					return C(s), v;
				},
				toWireType: function(s, c) {
					typeof c != "string" && _("Cannot pass non-string to C++ string type " + n);
					var l = f(c), v = tr(4 + l + e);
					return d[v >> 2] = l >> u, i(c, v + 4, l + e), s !== null && s.push(C, v), v;
				},
				argPackAdvance: 8,
				readValueFromPointer: Z,
				destructorFunction: function(s) {
					C(s);
				}
			});
		}
		function Le(r, e, n, t, i, o) {
			K[r] = {
				name: p(e),
				rawConstructor: H(n, t),
				rawDestructor: H(i, o),
				fields: []
			};
		}
		function qe(r, e, n, t, i, o, f, u, s, c) {
			K[r].fields.push({
				fieldName: p(e),
				getterReturnType: n,
				getter: H(t, i),
				getterContext: o,
				setterArgumentType: f,
				setter: H(u, s),
				setterContext: c
			});
		}
		function Ke(r, e) {
			e = p(e), A(r, {
				isVoid: !0,
				name: e,
				argPackAdvance: 0,
				fromWireType: function() {},
				toWireType: function(n, t) {}
			});
		}
		var Ze = {};
		function ze(r) {
			var e = Ze[r];
			return e === void 0 ? p(r) : e;
		}
		function Sr() {
			if (typeof globalThis == "object") return globalThis;
			function r(e) {
				e.$$$embind_global$$$ = e;
				var n = typeof $$$embind_global$$$ == "object" && e.$$$embind_global$$$ == e;
				return n || delete e.$$$embind_global$$$, n;
			}
			if (typeof $$$embind_global$$$ == "object" || (typeof global == "object" && r(global) ? $$$embind_global$$$ = global : typeof self == "object" && r(self) && ($$$embind_global$$$ = self), typeof $$$embind_global$$$ == "object")) return $$$embind_global$$$;
			throw Error("unable to get global object.");
		}
		function Ge(r) {
			return r === 0 ? S.toHandle(Sr()) : (r = ze(r), S.toHandle(Sr()[r]));
		}
		function Xe(r) {
			r > 4 && (b[r].refcount += 1);
		}
		function xe(r) {
			var e = new Array(r + 1);
			return function(n, t, i) {
				e[0] = n;
				for (var o = 0; o < r; ++o) {
					var f = Ur(d[t + o * 4 >> 2], "parameter " + o);
					e[o + 1] = f.readValueFromPointer(i), i += f.argPackAdvance;
				}
				var u = new (n.bind.apply(n, e))();
				return S.toHandle(u);
			};
		}
		var jr = {};
		function Je(r, e, n, t) {
			r = S.toValue(r);
			var i = jr[e];
			return i || (i = xe(e), jr[e] = i), i(r, n, t);
		}
		function Qe() {
			q("");
		}
		function Ye(r, e, n) {
			h.copyWithin(r, e, e + n);
		}
		function rn() {
			return 2147483648;
		}
		function en(r) {
			var e = N.buffer;
			try {
				return N.grow(r - e.byteLength + 65535 >>> 16), vr(), 1;
			} catch {}
		}
		function nn(r) {
			var e = h.length;
			r = r >>> 0;
			var n = rn();
			if (r > n) return !1;
			let t = (f, u) => f + (u - f % u) % u;
			for (var i = 1; i <= 4; i *= 2) {
				var o = e * (1 + .2 / i);
				if (o = Math.min(o, r + 100663296), en(Math.min(n, t(Math.max(r, o), 65536)))) return !0;
			}
			return !1;
		}
		Tr = a.InternalError = er(Error, "InternalError"), ve(), Rr = a.BindingError = er(Error, "BindingError"), ge(), kr = a.UnboundTypeError = er(Error, "UnboundTypeError");
		var tn = {
			k: ae,
			m: ce,
			o: le,
			t: de,
			s: _e,
			q: be,
			d: we,
			h: Ae,
			f: We,
			c: Se,
			b: je,
			i: De,
			e: Ne,
			n: Le,
			a: qe,
			u: Ke,
			j: $r,
			w: Ge,
			l: Xe,
			v: Je,
			g: Qe,
			r: Ye,
			p: nn
		};
		te();
		var tr = function() {
			return (tr = a.asm.z).apply(null, arguments);
		}, C = function() {
			return (C = a.asm.A).apply(null, arguments);
		}, Dr = a.___getTypeName = function() {
			return (Dr = a.___getTypeName = a.asm.B).apply(null, arguments);
		}, on = a.__embind_initialize_bindings = function() {
			return (on = a.__embind_initialize_bindings = a.asm.C).apply(null, arguments);
		}, Ir = function() {
			return (Ir = a.asm.E).apply(null, arguments);
		}, x;
		O = function r() {
			x || Or(), x || (O = r);
		};
		function Or() {
			if (F > 0 || (Zr(), F > 0)) return;
			function r() {
				x || (x = !0, a.calledRun = !0, !sr && (zr(), ar(a), a.onRuntimeInitialized && a.onRuntimeInitialized(), Gr()));
			}
			a.setStatus ? (a.setStatus("Running..."), setTimeout(function() {
				setTimeout(function() {
					a.setStatus("");
				}, 1), r();
			}, 1)) : r();
		}
		if (a.preInit) for (typeof a.preInit == "function" && (a.preInit = [a.preInit]); a.preInit.length > 0;) a.preInit.pop()();
		return Or(), a.ready;
	});
})();
export { un as default };
