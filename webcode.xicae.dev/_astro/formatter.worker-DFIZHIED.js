(function() {
	var st = Object.create, q = Object.defineProperty, _t = Object.getOwnPropertyDescriptor, nt = Object.getOwnPropertyNames, at = Object.getPrototypeOf, V = Object.prototype.hasOwnProperty, C = (T, v) => () => (v || (T((v = { exports: {} }).exports, v, v.exports), T = null), v.exports), rt = (T, v, f, h) => {
		if (v && typeof v == "object" || typeof v == "function") for (var _ = nt(v), e = 0, i = _.length, a; e < i; e++) a = _[e], !V.call(T, a) && a !== f && q(T, a, {
			get: ((d) => v[d]).bind(null, a),
			enumerable: !(h = _t(v, a)) || h.enumerable
		});
		return T;
	}, ut = (T, v, f) => (f = T != null ? st(at(T)) : {}, rt(v || !T || !T.__esModule || !V.call(T, "default") ? q(f, "default", {
		value: T,
		enumerable: !0
	}) : f, T)), K = C((T, v) => {
		function f(e) {
			this.__parent = e, this.__character_count = 0, this.__indent_count = -1, this.__alignment_count = 0, this.__wrap_point_index = 0, this.__wrap_point_character_count = 0, this.__wrap_point_indent_count = -1, this.__wrap_point_alignment_count = 0, this.__items = [];
		}
		f.prototype.clone_empty = function() {
			var e = new f(this.__parent);
			return e.set_indent(this.__indent_count, this.__alignment_count), e;
		}, f.prototype.item = function(e) {
			return e < 0 ? this.__items[this.__items.length + e] : this.__items[e];
		}, f.prototype.has_match = function(e) {
			for (var i = this.__items.length - 1; i >= 0; i--) if (this.__items[i].match(e)) return !0;
			return !1;
		}, f.prototype.set_indent = function(e, i) {
			this.is_empty() && (this.__indent_count = e || 0, this.__alignment_count = i || 0, this.__character_count = this.__parent.get_indent_size(this.__indent_count, this.__alignment_count));
		}, f.prototype._set_wrap_point = function() {
			this.__parent.wrap_line_length && (this.__wrap_point_index = this.__items.length, this.__wrap_point_character_count = this.__character_count, this.__wrap_point_indent_count = this.__parent.next_line.__indent_count, this.__wrap_point_alignment_count = this.__parent.next_line.__alignment_count);
		}, f.prototype._should_wrap = function() {
			return this.__wrap_point_index && this.__character_count > this.__parent.wrap_line_length && this.__wrap_point_character_count > this.__parent.next_line.__character_count;
		}, f.prototype._allow_wrap = function() {
			if (this._should_wrap()) {
				this.__parent.add_new_line();
				var e = this.__parent.current_line;
				return e.set_indent(this.__wrap_point_indent_count, this.__wrap_point_alignment_count), e.__items = this.__items.slice(this.__wrap_point_index), this.__items = this.__items.slice(0, this.__wrap_point_index), e.__character_count += this.__character_count - this.__wrap_point_character_count, this.__character_count = this.__wrap_point_character_count, e.__items[0] === " " && (e.__items.splice(0, 1), e.__character_count -= 1), !0;
			}
			return !1;
		}, f.prototype.is_empty = function() {
			return this.__items.length === 0;
		}, f.prototype.last = function() {
			return this.is_empty() ? null : this.__items[this.__items.length - 1];
		}, f.prototype.push = function(e) {
			this.__items.push(e);
			var i = e.lastIndexOf(`
`);
			i !== -1 ? this.__character_count = e.length - i : this.__character_count += e.length;
		}, f.prototype.pop = function() {
			var e = null;
			return this.is_empty() || (e = this.__items.pop(), this.__character_count -= e.length), e;
		}, f.prototype._remove_indent = function() {
			this.__indent_count > 0 && (this.__indent_count -= 1, this.__character_count -= this.__parent.indent_size);
		}, f.prototype._remove_wrap_indent = function() {
			this.__wrap_point_indent_count > 0 && (this.__wrap_point_indent_count -= 1);
		}, f.prototype.trim = function() {
			for (; this.last() === " ";) this.__items.pop(), this.__character_count -= 1;
		}, f.prototype.toString = function() {
			var e = "";
			return this.is_empty() ? this.__parent.indent_empty_lines && (e = this.__parent.get_indent_string(this.__indent_count)) : (e = this.__parent.get_indent_string(this.__indent_count, this.__alignment_count), e += this.__items.join("")), e;
		};
		function h(e, i) {
			this.__cache = [""], this.__indent_size = e.indent_size, this.__indent_string = e.indent_char, e.indent_with_tabs || (this.__indent_string = new Array(e.indent_size + 1).join(e.indent_char)), i = i || "", e.indent_level > 0 && (i = new Array(e.indent_level + 1).join(this.__indent_string)), this.__base_string = i, this.__base_string_length = i.length;
		}
		h.prototype.get_indent_size = function(e, i) {
			var a = this.__base_string_length;
			return i = i || 0, e < 0 && (a = 0), a += e * this.__indent_size, a += i, a;
		}, h.prototype.get_indent_string = function(e, i) {
			var a = this.__base_string;
			return i = i || 0, e < 0 && (e = 0, a = ""), i += e * this.__indent_size, this.__ensure_cache(i), a += this.__cache[i], a;
		}, h.prototype.__ensure_cache = function(e) {
			for (; e >= this.__cache.length;) this.__add_column();
		}, h.prototype.__add_column = function() {
			var e = this.__cache.length, i = 0, a = "";
			this.__indent_size && e >= this.__indent_size && (i = Math.floor(e / this.__indent_size), e -= i * this.__indent_size, a = new Array(i + 1).join(this.__indent_string)), e && (a += new Array(e + 1).join(" ")), this.__cache.push(a);
		};
		function _(e, i) {
			this.__indent_cache = new h(e, i), this.raw = !1, this._end_with_newline = e.end_with_newline, this.indent_size = e.indent_size, this.wrap_line_length = e.wrap_line_length, this.indent_empty_lines = e.indent_empty_lines, this.__lines = [], this.previous_line = null, this.current_line = null, this.next_line = new f(this), this.space_before_token = !1, this.non_breaking_space = !1, this.previous_token_wrapped = !1, this.__add_outputline();
		}
		_.prototype.__add_outputline = function() {
			this.previous_line = this.current_line, this.current_line = this.next_line.clone_empty(), this.__lines.push(this.current_line);
		}, _.prototype.get_line_number = function() {
			return this.__lines.length;
		}, _.prototype.get_indent_string = function(e, i) {
			return this.__indent_cache.get_indent_string(e, i);
		}, _.prototype.get_indent_size = function(e, i) {
			return this.__indent_cache.get_indent_size(e, i);
		}, _.prototype.is_empty = function() {
			return !this.previous_line && this.current_line.is_empty();
		}, _.prototype.add_new_line = function(e) {
			return this.is_empty() || !e && this.just_added_newline() ? !1 : (this.raw || this.__add_outputline(), !0);
		}, _.prototype.get_code = function(e) {
			this.trim(!0);
			var i = this.current_line.pop();
			i && (i[i.length - 1] === `
` && (i = i.replace(/\n+$/g, "")), this.current_line.push(i)), this._end_with_newline && this.__add_outputline();
			var a = this.__lines.join(`
`);
			return e !== `
` && (a = a.replace(/[\n]/g, e)), a;
		}, _.prototype.set_wrap_point = function() {
			this.current_line._set_wrap_point();
		}, _.prototype.set_indent = function(e, i) {
			return e = e || 0, i = i || 0, this.next_line.set_indent(e, i), this.__lines.length > 1 ? (this.current_line.set_indent(e, i), !0) : (this.current_line.set_indent(), !1);
		}, _.prototype.add_raw_token = function(e) {
			for (var i = 0; i < e.newlines; i++) this.__add_outputline();
			this.current_line.set_indent(-1), this.current_line.push(e.whitespace_before), this.current_line.push(e.text), this.space_before_token = !1, this.non_breaking_space = !1, this.previous_token_wrapped = !1;
		}, _.prototype.add_token = function(e) {
			this.__add_space_before_token(), this.current_line.push(e), this.space_before_token = !1, this.non_breaking_space = !1, this.previous_token_wrapped = this.current_line._allow_wrap();
		}, _.prototype.__add_space_before_token = function() {
			this.space_before_token && !this.just_added_newline() && (this.non_breaking_space || this.set_wrap_point(), this.current_line.push(" "));
		}, _.prototype.remove_indent = function(e) {
			for (var i = this.__lines.length; e < i;) this.__lines[e]._remove_indent(), e++;
			this.current_line._remove_wrap_indent();
		}, _.prototype.trim = function(e) {
			for (e = e === void 0 ? !1 : e, this.current_line.trim(); e && this.__lines.length > 1 && this.current_line.is_empty();) this.__lines.pop(), this.current_line = this.__lines[this.__lines.length - 1], this.current_line.trim();
			this.previous_line = this.__lines.length > 1 ? this.__lines[this.__lines.length - 2] : null;
		}, _.prototype.just_added_newline = function() {
			return this.current_line.is_empty();
		}, _.prototype.just_added_blankline = function() {
			return this.is_empty() || this.current_line.is_empty() && this.previous_line.is_empty();
		}, _.prototype.ensure_empty_line_above = function(e, i) {
			for (var a = this.__lines.length - 2; a >= 0;) {
				var d = this.__lines[a];
				if (d.is_empty()) break;
				if (d.item(0).indexOf(e) !== 0 && d.item(-1) !== i) {
					this.__lines.splice(a + 1, 0, new f(this)), this.previous_line = this.__lines[this.__lines.length - 2];
					break;
				}
				a--;
			}
		}, v.exports.Output = _;
	}), $ = C((T, v) => {
		function f(h, _, e, i) {
			this.type = h, this.text = _, this.comments_before = null, this.newlines = e || 0, this.whitespace_before = i || "", this.parent = null, this.next = null, this.previous = null, this.opened = null, this.closed = null, this.directives = null;
		}
		v.exports.Token = f;
	}), Q = C((T) => {
		var v = "\\x23\\x24\\x40\\x41-\\x5a\\x5f\\x61-\\x7a", f = "\\x24\\x30-\\x39\\x41-\\x5a\\x5f\\x61-\\x7a", h = "\\xaa\\xb5\\xba\\xc0-\\xd6\\xd8-\\xf6\\xf8-\\u02c1\\u02c6-\\u02d1\\u02e0-\\u02e4\\u02ec\\u02ee\\u0370-\\u0374\\u0376\\u0377\\u037a-\\u037d\\u0386\\u0388-\\u038a\\u038c\\u038e-\\u03a1\\u03a3-\\u03f5\\u03f7-\\u0481\\u048a-\\u0527\\u0531-\\u0556\\u0559\\u0561-\\u0587\\u05d0-\\u05ea\\u05f0-\\u05f2\\u0620-\\u064a\\u066e\\u066f\\u0671-\\u06d3\\u06d5\\u06e5\\u06e6\\u06ee\\u06ef\\u06fa-\\u06fc\\u06ff\\u0710\\u0712-\\u072f\\u074d-\\u07a5\\u07b1\\u07ca-\\u07ea\\u07f4\\u07f5\\u07fa\\u0800-\\u0815\\u081a\\u0824\\u0828\\u0840-\\u0858\\u08a0\\u08a2-\\u08ac\\u0904-\\u0939\\u093d\\u0950\\u0958-\\u0961\\u0971-\\u0977\\u0979-\\u097f\\u0985-\\u098c\\u098f\\u0990\\u0993-\\u09a8\\u09aa-\\u09b0\\u09b2\\u09b6-\\u09b9\\u09bd\\u09ce\\u09dc\\u09dd\\u09df-\\u09e1\\u09f0\\u09f1\\u0a05-\\u0a0a\\u0a0f\\u0a10\\u0a13-\\u0a28\\u0a2a-\\u0a30\\u0a32\\u0a33\\u0a35\\u0a36\\u0a38\\u0a39\\u0a59-\\u0a5c\\u0a5e\\u0a72-\\u0a74\\u0a85-\\u0a8d\\u0a8f-\\u0a91\\u0a93-\\u0aa8\\u0aaa-\\u0ab0\\u0ab2\\u0ab3\\u0ab5-\\u0ab9\\u0abd\\u0ad0\\u0ae0\\u0ae1\\u0b05-\\u0b0c\\u0b0f\\u0b10\\u0b13-\\u0b28\\u0b2a-\\u0b30\\u0b32\\u0b33\\u0b35-\\u0b39\\u0b3d\\u0b5c\\u0b5d\\u0b5f-\\u0b61\\u0b71\\u0b83\\u0b85-\\u0b8a\\u0b8e-\\u0b90\\u0b92-\\u0b95\\u0b99\\u0b9a\\u0b9c\\u0b9e\\u0b9f\\u0ba3\\u0ba4\\u0ba8-\\u0baa\\u0bae-\\u0bb9\\u0bd0\\u0c05-\\u0c0c\\u0c0e-\\u0c10\\u0c12-\\u0c28\\u0c2a-\\u0c33\\u0c35-\\u0c39\\u0c3d\\u0c58\\u0c59\\u0c60\\u0c61\\u0c85-\\u0c8c\\u0c8e-\\u0c90\\u0c92-\\u0ca8\\u0caa-\\u0cb3\\u0cb5-\\u0cb9\\u0cbd\\u0cde\\u0ce0\\u0ce1\\u0cf1\\u0cf2\\u0d05-\\u0d0c\\u0d0e-\\u0d10\\u0d12-\\u0d3a\\u0d3d\\u0d4e\\u0d60\\u0d61\\u0d7a-\\u0d7f\\u0d85-\\u0d96\\u0d9a-\\u0db1\\u0db3-\\u0dbb\\u0dbd\\u0dc0-\\u0dc6\\u0e01-\\u0e30\\u0e32\\u0e33\\u0e40-\\u0e46\\u0e81\\u0e82\\u0e84\\u0e87\\u0e88\\u0e8a\\u0e8d\\u0e94-\\u0e97\\u0e99-\\u0e9f\\u0ea1-\\u0ea3\\u0ea5\\u0ea7\\u0eaa\\u0eab\\u0ead-\\u0eb0\\u0eb2\\u0eb3\\u0ebd\\u0ec0-\\u0ec4\\u0ec6\\u0edc-\\u0edf\\u0f00\\u0f40-\\u0f47\\u0f49-\\u0f6c\\u0f88-\\u0f8c\\u1000-\\u102a\\u103f\\u1050-\\u1055\\u105a-\\u105d\\u1061\\u1065\\u1066\\u106e-\\u1070\\u1075-\\u1081\\u108e\\u10a0-\\u10c5\\u10c7\\u10cd\\u10d0-\\u10fa\\u10fc-\\u1248\\u124a-\\u124d\\u1250-\\u1256\\u1258\\u125a-\\u125d\\u1260-\\u1288\\u128a-\\u128d\\u1290-\\u12b0\\u12b2-\\u12b5\\u12b8-\\u12be\\u12c0\\u12c2-\\u12c5\\u12c8-\\u12d6\\u12d8-\\u1310\\u1312-\\u1315\\u1318-\\u135a\\u1380-\\u138f\\u13a0-\\u13f4\\u1401-\\u166c\\u166f-\\u167f\\u1681-\\u169a\\u16a0-\\u16ea\\u16ee-\\u16f0\\u1700-\\u170c\\u170e-\\u1711\\u1720-\\u1731\\u1740-\\u1751\\u1760-\\u176c\\u176e-\\u1770\\u1780-\\u17b3\\u17d7\\u17dc\\u1820-\\u1877\\u1880-\\u18a8\\u18aa\\u18b0-\\u18f5\\u1900-\\u191c\\u1950-\\u196d\\u1970-\\u1974\\u1980-\\u19ab\\u19c1-\\u19c7\\u1a00-\\u1a16\\u1a20-\\u1a54\\u1aa7\\u1b05-\\u1b33\\u1b45-\\u1b4b\\u1b83-\\u1ba0\\u1bae\\u1baf\\u1bba-\\u1be5\\u1c00-\\u1c23\\u1c4d-\\u1c4f\\u1c5a-\\u1c7d\\u1ce9-\\u1cec\\u1cee-\\u1cf1\\u1cf5\\u1cf6\\u1d00-\\u1dbf\\u1e00-\\u1f15\\u1f18-\\u1f1d\\u1f20-\\u1f45\\u1f48-\\u1f4d\\u1f50-\\u1f57\\u1f59\\u1f5b\\u1f5d\\u1f5f-\\u1f7d\\u1f80-\\u1fb4\\u1fb6-\\u1fbc\\u1fbe\\u1fc2-\\u1fc4\\u1fc6-\\u1fcc\\u1fd0-\\u1fd3\\u1fd6-\\u1fdb\\u1fe0-\\u1fec\\u1ff2-\\u1ff4\\u1ff6-\\u1ffc\\u2071\\u207f\\u2090-\\u209c\\u2102\\u2107\\u210a-\\u2113\\u2115\\u2119-\\u211d\\u2124\\u2126\\u2128\\u212a-\\u212d\\u212f-\\u2139\\u213c-\\u213f\\u2145-\\u2149\\u214e\\u2160-\\u2188\\u2c00-\\u2c2e\\u2c30-\\u2c5e\\u2c60-\\u2ce4\\u2ceb-\\u2cee\\u2cf2\\u2cf3\\u2d00-\\u2d25\\u2d27\\u2d2d\\u2d30-\\u2d67\\u2d6f\\u2d80-\\u2d96\\u2da0-\\u2da6\\u2da8-\\u2dae\\u2db0-\\u2db6\\u2db8-\\u2dbe\\u2dc0-\\u2dc6\\u2dc8-\\u2dce\\u2dd0-\\u2dd6\\u2dd8-\\u2dde\\u2e2f\\u3005-\\u3007\\u3021-\\u3029\\u3031-\\u3035\\u3038-\\u303c\\u3041-\\u3096\\u309d-\\u309f\\u30a1-\\u30fa\\u30fc-\\u30ff\\u3105-\\u312d\\u3131-\\u318e\\u31a0-\\u31ba\\u31f0-\\u31ff\\u3400-\\u4db5\\u4e00-\\u9fcc\\ua000-\\ua48c\\ua4d0-\\ua4fd\\ua500-\\ua60c\\ua610-\\ua61f\\ua62a\\ua62b\\ua640-\\ua66e\\ua67f-\\ua697\\ua6a0-\\ua6ef\\ua717-\\ua71f\\ua722-\\ua788\\ua78b-\\ua78e\\ua790-\\ua793\\ua7a0-\\ua7aa\\ua7f8-\\ua801\\ua803-\\ua805\\ua807-\\ua80a\\ua80c-\\ua822\\ua840-\\ua873\\ua882-\\ua8b3\\ua8f2-\\ua8f7\\ua8fb\\ua90a-\\ua925\\ua930-\\ua946\\ua960-\\ua97c\\ua984-\\ua9b2\\ua9cf\\uaa00-\\uaa28\\uaa40-\\uaa42\\uaa44-\\uaa4b\\uaa60-\\uaa76\\uaa7a\\uaa80-\\uaaaf\\uaab1\\uaab5\\uaab6\\uaab9-\\uaabd\\uaac0\\uaac2\\uaadb-\\uaadd\\uaae0-\\uaaea\\uaaf2-\\uaaf4\\uab01-\\uab06\\uab09-\\uab0e\\uab11-\\uab16\\uab20-\\uab26\\uab28-\\uab2e\\uabc0-\\uabe2\\uac00-\\ud7a3\\ud7b0-\\ud7c6\\ud7cb-\\ud7fb\\uf900-\\ufa6d\\ufa70-\\ufad9\\ufb00-\\ufb06\\ufb13-\\ufb17\\ufb1d\\ufb1f-\\ufb28\\ufb2a-\\ufb36\\ufb38-\\ufb3c\\ufb3e\\ufb40\\ufb41\\ufb43\\ufb44\\ufb46-\\ufbb1\\ufbd3-\\ufd3d\\ufd50-\\ufd8f\\ufd92-\\ufdc7\\ufdf0-\\ufdfb\\ufe70-\\ufe74\\ufe76-\\ufefc\\uff21-\\uff3a\\uff41-\\uff5a\\uff66-\\uffbe\\uffc2-\\uffc7\\uffca-\\uffcf\\uffd2-\\uffd7\\uffda-\\uffdc", _ = "\\u0300-\\u036f\\u0483-\\u0487\\u0591-\\u05bd\\u05bf\\u05c1\\u05c2\\u05c4\\u05c5\\u05c7\\u0610-\\u061a\\u0620-\\u0649\\u0672-\\u06d3\\u06e7-\\u06e8\\u06fb-\\u06fc\\u0730-\\u074a\\u0800-\\u0814\\u081b-\\u0823\\u0825-\\u0827\\u0829-\\u082d\\u0840-\\u0857\\u08e4-\\u08fe\\u0900-\\u0903\\u093a-\\u093c\\u093e-\\u094f\\u0951-\\u0957\\u0962-\\u0963\\u0966-\\u096f\\u0981-\\u0983\\u09bc\\u09be-\\u09c4\\u09c7\\u09c8\\u09d7\\u09df-\\u09e0\\u0a01-\\u0a03\\u0a3c\\u0a3e-\\u0a42\\u0a47\\u0a48\\u0a4b-\\u0a4d\\u0a51\\u0a66-\\u0a71\\u0a75\\u0a81-\\u0a83\\u0abc\\u0abe-\\u0ac5\\u0ac7-\\u0ac9\\u0acb-\\u0acd\\u0ae2-\\u0ae3\\u0ae6-\\u0aef\\u0b01-\\u0b03\\u0b3c\\u0b3e-\\u0b44\\u0b47\\u0b48\\u0b4b-\\u0b4d\\u0b56\\u0b57\\u0b5f-\\u0b60\\u0b66-\\u0b6f\\u0b82\\u0bbe-\\u0bc2\\u0bc6-\\u0bc8\\u0bca-\\u0bcd\\u0bd7\\u0be6-\\u0bef\\u0c01-\\u0c03\\u0c46-\\u0c48\\u0c4a-\\u0c4d\\u0c55\\u0c56\\u0c62-\\u0c63\\u0c66-\\u0c6f\\u0c82\\u0c83\\u0cbc\\u0cbe-\\u0cc4\\u0cc6-\\u0cc8\\u0cca-\\u0ccd\\u0cd5\\u0cd6\\u0ce2-\\u0ce3\\u0ce6-\\u0cef\\u0d02\\u0d03\\u0d46-\\u0d48\\u0d57\\u0d62-\\u0d63\\u0d66-\\u0d6f\\u0d82\\u0d83\\u0dca\\u0dcf-\\u0dd4\\u0dd6\\u0dd8-\\u0ddf\\u0df2\\u0df3\\u0e34-\\u0e3a\\u0e40-\\u0e45\\u0e50-\\u0e59\\u0eb4-\\u0eb9\\u0ec8-\\u0ecd\\u0ed0-\\u0ed9\\u0f18\\u0f19\\u0f20-\\u0f29\\u0f35\\u0f37\\u0f39\\u0f41-\\u0f47\\u0f71-\\u0f84\\u0f86-\\u0f87\\u0f8d-\\u0f97\\u0f99-\\u0fbc\\u0fc6\\u1000-\\u1029\\u1040-\\u1049\\u1067-\\u106d\\u1071-\\u1074\\u1082-\\u108d\\u108f-\\u109d\\u135d-\\u135f\\u170e-\\u1710\\u1720-\\u1730\\u1740-\\u1750\\u1772\\u1773\\u1780-\\u17b2\\u17dd\\u17e0-\\u17e9\\u180b-\\u180d\\u1810-\\u1819\\u1920-\\u192b\\u1930-\\u193b\\u1951-\\u196d\\u19b0-\\u19c0\\u19c8-\\u19c9\\u19d0-\\u19d9\\u1a00-\\u1a15\\u1a20-\\u1a53\\u1a60-\\u1a7c\\u1a7f-\\u1a89\\u1a90-\\u1a99\\u1b46-\\u1b4b\\u1b50-\\u1b59\\u1b6b-\\u1b73\\u1bb0-\\u1bb9\\u1be6-\\u1bf3\\u1c00-\\u1c22\\u1c40-\\u1c49\\u1c5b-\\u1c7d\\u1cd0-\\u1cd2\\u1d00-\\u1dbe\\u1e01-\\u1f15\\u200c\\u200d\\u203f\\u2040\\u2054\\u20d0-\\u20dc\\u20e1\\u20e5-\\u20f0\\u2d81-\\u2d96\\u2de0-\\u2dff\\u3021-\\u3028\\u3099\\u309a\\ua640-\\ua66d\\ua674-\\ua67d\\ua69f\\ua6f0-\\ua6f1\\ua7f8-\\ua800\\ua806\\ua80b\\ua823-\\ua827\\ua880-\\ua881\\ua8b4-\\ua8c4\\ua8d0-\\ua8d9\\ua8f3-\\ua8f7\\ua900-\\ua909\\ua926-\\ua92d\\ua930-\\ua945\\ua980-\\ua983\\ua9b3-\\ua9c0\\uaa00-\\uaa27\\uaa40-\\uaa41\\uaa4c-\\uaa4d\\uaa50-\\uaa59\\uaa7b\\uaae0-\\uaae9\\uaaf2-\\uaaf3\\uabc0-\\uabe1\\uabec\\uabed\\uabf0-\\uabf9\\ufb20-\\ufb28\\ufe00-\\ufe0f\\ufe20-\\ufe26\\ufe33\\ufe34\\ufe4d-\\ufe4f\\uff10-\\uff19\\uff3f", e = "\\\\u[0-9a-fA-F]{4}|\\\\u\\{[0-9a-fA-F]+\\}", i = "(?:" + e + "|[" + v + h + "])", a = "(?:" + e + "|[" + f + h + _ + "])*";
		T.identifier = new RegExp(i + a, "g"), T.identifierStart = new RegExp(i), T.identifierMatch = new RegExp("(?:" + e + "|[" + f + h + _ + "])+"), T.newline = /[\n\r\u2028\u2029]/, T.lineBreak = new RegExp(`\r
|` + T.newline.source), T.allLineBreaks = new RegExp(T.lineBreak.source, "g");
	}), U = C((T, v) => {
		function f(e, i) {
			this.raw_options = h(e, i), this.disabled = this._get_boolean("disabled"), this.eol = this._get_characters("eol", "auto"), this.end_with_newline = this._get_boolean("end_with_newline"), this.indent_size = this._get_number("indent_size", 4), this.indent_char = this._get_characters("indent_char", " "), this.indent_level = this._get_number("indent_level"), this.preserve_newlines = this._get_boolean("preserve_newlines", !0), this.max_preserve_newlines = this._get_number("max_preserve_newlines", 32786), this.preserve_newlines || (this.max_preserve_newlines = 0), this.indent_with_tabs = this._get_boolean("indent_with_tabs", this.indent_char === "	"), this.indent_with_tabs && (this.indent_char = "	", this.indent_size === 1 && (this.indent_size = 4)), this.wrap_line_length = this._get_number("wrap_line_length", this._get_number("max_char")), this.indent_empty_lines = this._get_boolean("indent_empty_lines"), this.templating = this._get_selection_list("templating", [
				"auto",
				"none",
				"angular",
				"django",
				"erb",
				"handlebars",
				"php",
				"smarty"
			], ["auto"]);
		}
		f.prototype._get_array = function(e, i) {
			var a = this.raw_options[e], d = i || [];
			return typeof a == "object" ? a !== null && typeof a.concat == "function" && (d = a.concat()) : typeof a == "string" && (d = a.split(/[^a-zA-Z0-9_\/\-]+/)), d;
		}, f.prototype._get_boolean = function(e, i) {
			var a = this.raw_options[e];
			return a === void 0 ? !!i : !!a;
		}, f.prototype._get_characters = function(e, i) {
			var a = this.raw_options[e], d = i || "";
			return typeof a == "string" && (d = a.replace(/\\r/, "\r").replace(/\\n/, `
`).replace(/\\t/, "	")), d;
		}, f.prototype._get_number = function(e, i) {
			var a = this.raw_options[e];
			i = parseInt(i, 10), isNaN(i) && (i = 0);
			var d = parseInt(a, 10);
			return isNaN(d) && (d = i), d;
		}, f.prototype._get_selection = function(e, i, a) {
			var d = this._get_selection_list(e, i, a);
			if (d.length !== 1) throw new Error("Invalid Option Value: The option '" + e + `' can only be one of the following values:
` + i + `
You passed in: '` + this.raw_options[e] + "'");
			return d[0];
		}, f.prototype._get_selection_list = function(e, i, a) {
			if (!i || i.length === 0) throw new Error("Selection list cannot be empty.");
			if (a = a || [i[0]], !this._is_valid_selection(a, i)) throw new Error("Invalid Default Value!");
			var d = this._get_array(e, a);
			if (!this._is_valid_selection(d, i)) throw new Error("Invalid Option Value: The option '" + e + `' can contain only the following values:
` + i + `
You passed in: '` + this.raw_options[e] + "'");
			return d;
		}, f.prototype._is_valid_selection = function(e, i) {
			return e.length && i.length && !e.some(function(a) {
				return i.indexOf(a) === -1;
			});
		};
		function h(e, i) {
			var a = {};
			e = _(e);
			var d;
			for (d in e) d !== i && (a[d] = e[d]);
			if (i && e[i]) for (d in e[i]) a[d] = e[i][d];
			return a;
		}
		function _(e) {
			var i = {}, a;
			for (a in e) {
				var d = a.replace(/-/g, "_");
				i[d] = e[a];
			}
			return i;
		}
		v.exports.Options = f, v.exports.normalizeOpts = _, v.exports.mergeOpts = h;
	}), Y = C((T, v) => {
		var f = U().Options, h = [
			"before-newline",
			"after-newline",
			"preserve-newline"
		];
		function _(e) {
			f.call(this, e, "js");
			var i = this.raw_options.brace_style || null;
			i === "expand-strict" ? this.raw_options.brace_style = "expand" : i === "collapse-preserve-inline" ? this.raw_options.brace_style = "collapse,preserve-inline" : this.raw_options.braces_on_own_line !== void 0 && (this.raw_options.brace_style = this.raw_options.braces_on_own_line ? "expand" : "collapse");
			var a = this._get_selection_list("brace_style", [
				"collapse",
				"expand",
				"end-expand",
				"none",
				"preserve-inline"
			]);
			this.brace_preserve_inline = !1, this.brace_style = "collapse";
			for (var d = 0; d < a.length; d++) a[d] === "preserve-inline" ? this.brace_preserve_inline = !0 : this.brace_style = a[d];
			this.unindent_chained_methods = this._get_boolean("unindent_chained_methods"), this.break_chained_methods = this._get_boolean("break_chained_methods"), this.space_in_paren = this._get_boolean("space_in_paren"), this.space_in_empty_paren = this._get_boolean("space_in_empty_paren"), this.jslint_happy = this._get_boolean("jslint_happy"), this.space_after_anon_function = this._get_boolean("space_after_anon_function"), this.space_after_named_function = this._get_boolean("space_after_named_function"), this.keep_array_indentation = this._get_boolean("keep_array_indentation"), this.space_before_conditional = this._get_boolean("space_before_conditional", !0), this.unescape_strings = this._get_boolean("unescape_strings"), this.e4x = this._get_boolean("e4x"), this.comma_first = this._get_boolean("comma_first"), this.operator_position = this._get_selection("operator_position", h), this.test_output_raw = this._get_boolean("test_output_raw"), this.jslint_happy && (this.space_after_anon_function = !0);
		}
		_.prototype = new f(), v.exports.Options = _;
	}), z = C((T, v) => {
		var f = RegExp.prototype.hasOwnProperty("sticky");
		function h(_) {
			this.__input = _ || "", this.__input_length = this.__input.length, this.__position = 0;
		}
		h.prototype.restart = function() {
			this.__position = 0;
		}, h.prototype.back = function() {
			this.__position > 0 && (this.__position -= 1);
		}, h.prototype.hasNext = function() {
			return this.__position < this.__input_length;
		}, h.prototype.next = function() {
			var _ = null;
			return this.hasNext() && (_ = this.__input.charAt(this.__position), this.__position += 1), _;
		}, h.prototype.peek = function(_) {
			var e = null;
			return _ = _ || 0, _ += this.__position, _ >= 0 && _ < this.__input_length && (e = this.__input.charAt(_)), e;
		}, h.prototype.__match = function(_, e) {
			_.lastIndex = e;
			var i = _.exec(this.__input);
			return i && !(f && _.sticky) && i.index !== e && (i = null), i;
		}, h.prototype.test = function(_, e) {
			return e = e || 0, e += this.__position, e >= 0 && e < this.__input_length ? !!this.__match(_, e) : !1;
		}, h.prototype.testChar = function(_, e) {
			var i = this.peek(e);
			return _.lastIndex = 0, i !== null && _.test(i);
		}, h.prototype.match = function(_) {
			var e = this.__match(_, this.__position);
			return e ? this.__position += e[0].length : e = null, e;
		}, h.prototype.read = function(_, e, i) {
			var a = "", d;
			return _ && (d = this.match(_), d && (a += d[0])), e && (d || !_) && (a += this.readUntil(e, i)), a;
		}, h.prototype.readUntil = function(_, e) {
			var i = "", a = this.__position;
			_.lastIndex = this.__position;
			var d = _.exec(this.__input);
			return d ? (a = d.index, e && (a += d[0].length)) : a = this.__input_length, i = this.__input.substring(this.__position, a), this.__position = a, i;
		}, h.prototype.readUntilAfter = function(_) {
			return this.readUntil(_, !0);
		}, h.prototype.get_regexp = function(_, e) {
			var i = null, a = "g";
			return e && f && (a = "y"), typeof _ == "string" && _ !== "" ? i = new RegExp(_, a) : _ && (i = new RegExp(_.source, a)), i;
		}, h.prototype.get_literal_regexp = function(_) {
			return RegExp(_.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"));
		}, h.prototype.peekUntilAfter = function(_) {
			var e = this.__position, i = this.readUntilAfter(_);
			return this.__position = e, i;
		}, h.prototype.lookBack = function(_) {
			var e = this.__position - 1;
			return e >= _.length && this.__input.substring(e - _.length, e).toLowerCase() === _;
		}, v.exports.InputScanner = h;
	}), ot = C((T, v) => {
		function f(h) {
			this.__tokens = [], this.__tokens_length = this.__tokens.length, this.__position = 0, this.__parent_token = h;
		}
		f.prototype.restart = function() {
			this.__position = 0;
		}, f.prototype.isEmpty = function() {
			return this.__tokens_length === 0;
		}, f.prototype.hasNext = function() {
			return this.__position < this.__tokens_length;
		}, f.prototype.next = function() {
			var h = null;
			return this.hasNext() && (h = this.__tokens[this.__position], this.__position += 1), h;
		}, f.prototype.peek = function(h) {
			var _ = null;
			return h = h || 0, h += this.__position, h >= 0 && h < this.__tokens_length && (_ = this.__tokens[h]), _;
		}, f.prototype.add = function(h) {
			this.__parent_token && (h.parent = this.__parent_token), this.__tokens.push(h), this.__tokens_length += 1;
		}, v.exports.TokenStream = f;
	}), j = C((T, v) => {
		function f(h, _) {
			this._input = h, this._starting_pattern = null, this._match_pattern = null, this._until_pattern = null, this._until_after = !1, _ && (this._starting_pattern = this._input.get_regexp(_._starting_pattern, !0), this._match_pattern = this._input.get_regexp(_._match_pattern, !0), this._until_pattern = this._input.get_regexp(_._until_pattern), this._until_after = _._until_after);
		}
		f.prototype.read = function() {
			var h = this._input.read(this._starting_pattern);
			return (!this._starting_pattern || h) && (h += this._input.read(this._match_pattern, this._until_pattern, this._until_after)), h;
		}, f.prototype.read_match = function() {
			return this._input.match(this._match_pattern);
		}, f.prototype.until_after = function(h) {
			var _ = this._create();
			return _._until_after = !0, _._until_pattern = this._input.get_regexp(h), _._update(), _;
		}, f.prototype.until = function(h) {
			var _ = this._create();
			return _._until_after = !1, _._until_pattern = this._input.get_regexp(h), _._update(), _;
		}, f.prototype.starting_with = function(h) {
			var _ = this._create();
			return _._starting_pattern = this._input.get_regexp(h, !0), _._update(), _;
		}, f.prototype.matching = function(h) {
			var _ = this._create();
			return _._match_pattern = this._input.get_regexp(h, !0), _._update(), _;
		}, f.prototype._create = function() {
			return new f(this._input, this);
		}, f.prototype._update = function() {}, v.exports.Pattern = f;
	}), lt = C((T, v) => {
		var f = j().Pattern;
		function h(_, e) {
			f.call(this, _, e), e ? this._line_regexp = this._input.get_regexp(e._line_regexp) : this.__set_whitespace_patterns("", ""), this.newline_count = 0, this.whitespace_before_token = "";
		}
		h.prototype = new f(), h.prototype.__set_whitespace_patterns = function(_, e) {
			_ += "\\t ", e += "\\n\\r", this._match_pattern = this._input.get_regexp("[" + _ + e + "]+", !0), this._newline_regexp = this._input.get_regexp("\\r\\n|[" + e + "]");
		}, h.prototype.read = function() {
			this.newline_count = 0, this.whitespace_before_token = "";
			var _ = this._input.read(this._match_pattern);
			if (_ === " ") this.whitespace_before_token = " ";
			else if (_) {
				var e = this.__split(this._newline_regexp, _);
				this.newline_count = e.length - 1, this.whitespace_before_token = e[this.newline_count];
			}
			return _;
		}, h.prototype.matching = function(_, e) {
			var i = this._create();
			return i.__set_whitespace_patterns(_, e), i._update(), i;
		}, h.prototype._create = function() {
			return new h(this._input, this);
		}, h.prototype.__split = function(_, e) {
			_.lastIndex = 0;
			for (var i = 0, a = [], d = _.exec(e); d;) a.push(e.substring(i, d.index)), i = d.index + d[0].length, d = _.exec(e);
			return i < e.length ? a.push(e.substring(i, e.length)) : a.push(""), a;
		}, v.exports.WhitespacePattern = h;
	}), B = C((T, v) => {
		var f = z().InputScanner, h = $().Token, _ = ot().TokenStream, e = lt().WhitespacePattern, i = {
			START: "TK_START",
			RAW: "TK_RAW",
			EOF: "TK_EOF"
		}, a = function(d, r) {
			this._input = new f(d), this._options = r || {}, this.__tokens = null, this._patterns = {}, this._patterns.whitespace = new e(this._input);
		};
		a.prototype.tokenize = function() {
			this._input.restart(), this.__tokens = new _(), this._reset();
			for (var d, r = new h(i.START, ""), u = null, O = [], m = new _(); r.type !== i.EOF;) {
				for (d = this._get_next_token(r, u); this._is_comment(d);) m.add(d), d = this._get_next_token(r, u);
				m.isEmpty() || (d.comments_before = m, m = new _()), d.parent = u, this._is_opening(d) ? (O.push(u), u = d) : u && this._is_closing(d, u) && (d.opened = u, u.closed = d, u = O.pop(), d.parent = u), d.previous = r, r.next = d, this.__tokens.add(d), r = d;
			}
			return this.__tokens;
		}, a.prototype._is_first_token = function() {
			return this.__tokens.isEmpty();
		}, a.prototype._reset = function() {}, a.prototype._get_next_token = function(d, r) {
			this._readWhitespace();
			var u = this._input.read(/.+/g);
			return u ? this._create_token(i.RAW, u) : this._create_token(i.EOF, "");
		}, a.prototype._is_comment = function(d) {
			return !1;
		}, a.prototype._is_opening = function(d) {
			return !1;
		}, a.prototype._is_closing = function(d, r) {
			return !1;
		}, a.prototype._create_token = function(d, r) {
			return new h(d, r, this._patterns.whitespace.newline_count, this._patterns.whitespace.whitespace_before_token);
		}, a.prototype._readWhitespace = function() {
			return this._patterns.whitespace.read();
		}, v.exports.Tokenizer = a, v.exports.TOKEN = i;
	}), F = C((T, v) => {
		function f(h, _) {
			h = typeof h == "string" ? h : h.source, _ = typeof _ == "string" ? _ : _.source, this.__directives_block_pattern = new RegExp(h + / beautify( \w+[:]\w+)+ /.source + _, "g"), this.__directive_pattern = / (\w+)[:](\w+)/g, this.__directives_end_ignore_pattern = new RegExp(h + /\sbeautify\signore:end\s/.source + _, "g");
		}
		f.prototype.get_directives = function(h) {
			if (!h.match(this.__directives_block_pattern)) return null;
			var _ = {};
			this.__directive_pattern.lastIndex = 0;
			for (var e = this.__directive_pattern.exec(h); e;) _[e[1]] = e[2], e = this.__directive_pattern.exec(h);
			return _;
		}, f.prototype.readIgnored = function(h) {
			return h.readUntilAfter(this.__directives_end_ignore_pattern);
		}, v.exports.Directives = f;
	}), J = C((T, v) => {
		var f = j().Pattern, h = {
			django: !1,
			erb: !1,
			handlebars: !1,
			php: !1,
			smarty: !1,
			angular: !1
		};
		function _(e, i) {
			f.call(this, e, i), this.__template_pattern = null, this._disabled = Object.assign({}, h), this._excluded = Object.assign({}, h), i && (this.__template_pattern = this._input.get_regexp(i.__template_pattern), this._excluded = Object.assign(this._excluded, i._excluded), this._disabled = Object.assign(this._disabled, i._disabled));
			var a = new f(e);
			this.__patterns = {
				handlebars_comment: a.starting_with(/{{!--/).until_after(/--}}/),
				handlebars_unescaped: a.starting_with(/{{{/).until_after(/}}}/),
				handlebars: a.starting_with(/{{/).until_after(/}}/),
				php: a.starting_with(/<\?(?:[= ]|php)/).until_after(/\?>/),
				erb: a.starting_with(/<%[^%]/).until_after(/[^%]%>/),
				django: a.starting_with(/{%/).until_after(/%}/),
				django_value: a.starting_with(/{{/).until_after(/}}/),
				django_comment: a.starting_with(/{#/).until_after(/#}/),
				smarty: a.starting_with(/{(?=[^}{\s\n])/).until_after(/[^\s\n]}/),
				smarty_comment: a.starting_with(/{\*/).until_after(/\*}/),
				smarty_literal: a.starting_with(/{literal}/).until_after(/{\/literal}/)
			};
		}
		_.prototype = new f(), _.prototype._create = function() {
			return new _(this._input, this);
		}, _.prototype._update = function() {
			this.__set_templated_pattern();
		}, _.prototype.disable = function(e) {
			var i = this._create();
			return i._disabled[e] = !0, i._update(), i;
		}, _.prototype.read_options = function(e) {
			var i = this._create();
			for (var a in h) i._disabled[a] = e.templating.indexOf(a) === -1;
			return i._update(), i;
		}, _.prototype.exclude = function(e) {
			var i = this._create();
			return i._excluded[e] = !0, i._update(), i;
		}, _.prototype.read = function() {
			var e = "";
			this._match_pattern ? e = this._input.read(this._starting_pattern) : e = this._input.read(this._starting_pattern, this.__template_pattern);
			for (var i = this._read_template(); i;) this._match_pattern ? i += this._input.read(this._match_pattern) : i += this._input.readUntil(this.__template_pattern), e += i, i = this._read_template();
			return this._until_after && (e += this._input.readUntilAfter(this._until_pattern)), e;
		}, _.prototype.__set_templated_pattern = function() {
			var e = [];
			this._disabled.php || e.push(this.__patterns.php._starting_pattern.source), this._disabled.handlebars || e.push(this.__patterns.handlebars._starting_pattern.source), this._disabled.angular || e.push(this.__patterns.handlebars._starting_pattern.source), this._disabled.erb || e.push(this.__patterns.erb._starting_pattern.source), this._disabled.django || (e.push(this.__patterns.django._starting_pattern.source), e.push(this.__patterns.django_value._starting_pattern.source), e.push(this.__patterns.django_comment._starting_pattern.source)), this._disabled.smarty || e.push(this.__patterns.smarty._starting_pattern.source), this._until_pattern && e.push(this._until_pattern.source), this.__template_pattern = this._input.get_regexp("(?:" + e.join("|") + ")");
		}, _.prototype._read_template = function() {
			var e = "", i = this._input.peek();
			if (i === "<") {
				var a = this._input.peek(1);
				!this._disabled.php && !this._excluded.php && a === "?" && (e = e || this.__patterns.php.read()), !this._disabled.erb && !this._excluded.erb && a === "%" && (e = e || this.__patterns.erb.read());
			} else i === "{" && (!this._disabled.handlebars && !this._excluded.handlebars && (e = e || this.__patterns.handlebars_comment.read(), e = e || this.__patterns.handlebars_unescaped.read(), e = e || this.__patterns.handlebars.read()), this._disabled.django || (!this._excluded.django && !this._excluded.handlebars && (e = e || this.__patterns.django_value.read()), this._excluded.django || (e = e || this.__patterns.django_comment.read(), e = e || this.__patterns.django.read())), this._disabled.smarty || this._disabled.django && this._disabled.handlebars && (e = e || this.__patterns.smarty_comment.read(), e = e || this.__patterns.smarty_literal.read(), e = e || this.__patterns.smarty.read()));
			return e;
		}, v.exports.TemplatablePattern = _;
	}), W = C((T, v) => {
		var f = z().InputScanner, h = B().Tokenizer, _ = B().TOKEN, e = F().Directives, i = Q(), a = j().Pattern, d = J().TemplatablePattern;
		function r(c, p) {
			return p.indexOf(c) !== -1;
		}
		var u = {
			START_EXPR: "TK_START_EXPR",
			END_EXPR: "TK_END_EXPR",
			START_BLOCK: "TK_START_BLOCK",
			END_BLOCK: "TK_END_BLOCK",
			WORD: "TK_WORD",
			RESERVED: "TK_RESERVED",
			SEMICOLON: "TK_SEMICOLON",
			STRING: "TK_STRING",
			EQUALS: "TK_EQUALS",
			OPERATOR: "TK_OPERATOR",
			COMMA: "TK_COMMA",
			BLOCK_COMMENT: "TK_BLOCK_COMMENT",
			COMMENT: "TK_COMMENT",
			DOT: "TK_DOT",
			UNKNOWN: "TK_UNKNOWN",
			START: _.START,
			RAW: _.RAW,
			EOF: _.EOF
		}, O = new e(/\/\*/, /\*\//), m = /0[xX][0123456789abcdefABCDEF_]*n?|0[oO][01234567_]*n?|0[bB][01_]*n?|\d[\d_]*n|(?:\.\d[\d_]*|\d[\d_]*\.?[\d_]*)(?:[eE][+-]?[\d_]+)?/, b = /[0-9]/, y = /[^\d\.]/, A = ">>> === !== &&= ??= ||= << && >= ** != == <= >> || ?? |> < / - + > : & % ? ^ | *".split(" "), S = ">>>= ... >>= <<= === >>> !== **= &&= ??= ||= => ^= :: /= << <= == && -= >= >> != -- += ** || ?? ++ %= &= *= |= |> = ! ? > < : / ^ - + * & % ~ |";
		S = S.replace(/[-[\]{}()*+?.,\\^$|#]/g, "\\$&"), S = "\\?\\.(?!\\d) " + S, S = S.replace(/ /g, "|");
		var P = new RegExp(S), s = "continue,try,throw,return,var,let,const,if,switch,case,default,for,while,break,function,import,export".split(","), n = s.concat([
			"do",
			"in",
			"of",
			"else",
			"get",
			"set",
			"new",
			"catch",
			"finally",
			"typeof",
			"yield",
			"async",
			"await",
			"from",
			"as",
			"class",
			"extends"
		]), l = new RegExp("^(?:" + n.join("|") + ")$"), R, x = function(c, p) {
			h.call(this, c, p), this._patterns.whitespace = this._patterns.whitespace.matching(/\u00A0\u1680\u180e\u2000-\u200a\u202f\u205f\u3000\ufeff/.source, /\u2028\u2029/.source);
			var g = new a(this._input), t = new d(this._input).read_options(this._options);
			this.__patterns = {
				template: t,
				identifier: t.starting_with(i.identifier).matching(i.identifierMatch),
				number: g.matching(m),
				punct: g.matching(P),
				comment: g.starting_with(/\/\//).until(/[\n\r\u2028\u2029]/),
				block_comment: g.starting_with(/\/\*/).until_after(/\*\//),
				html_comment_start: g.matching(/<!--/),
				html_comment_end: g.matching(/-->/),
				include: g.starting_with(/#include/).until_after(i.lineBreak),
				shebang: g.starting_with(/#!/).until_after(i.lineBreak),
				xml: g.matching(/[\s\S]*?<(\/?)([-a-zA-Z:0-9_.]+|{[^}]+?}|!\[CDATA\[[^\]]*?\]\]|)(\s*{[^}]+?}|\s+[-a-zA-Z:0-9_.]+|\s+[-a-zA-Z:0-9_.]+\s*=\s*('[^']*'|"[^"]*"|{([^{}]|{[^}]+?})+?}))*\s*(\/?)\s*>/),
				single_quote: t.until(/['\\\n\r\u2028\u2029]/),
				double_quote: t.until(/["\\\n\r\u2028\u2029]/),
				template_text: t.until(/[`\\$]/),
				template_expression: t.until(/[`}\\]/)
			};
		};
		x.prototype = new h(), x.prototype._is_comment = function(c) {
			return c.type === u.COMMENT || c.type === u.BLOCK_COMMENT || c.type === u.UNKNOWN;
		}, x.prototype._is_opening = function(c) {
			return c.type === u.START_BLOCK || c.type === u.START_EXPR;
		}, x.prototype._is_closing = function(c, p) {
			return (c.type === u.END_BLOCK || c.type === u.END_EXPR) && p && (c.text === "]" && p.text === "[" || c.text === ")" && p.text === "(" || c.text === "}" && p.text === "{");
		}, x.prototype._reset = function() {
			R = !1;
		}, x.prototype._get_next_token = function(c, p) {
			var g = null;
			this._readWhitespace();
			var t = this._input.peek();
			return t === null ? this._create_token(u.EOF, "") : (g = g || this._read_non_javascript(t), g = g || this._read_string(t), g = g || this._read_pair(t, this._input.peek(1)), g = g || this._read_word(c), g = g || this._read_singles(t), g = g || this._read_comment(t), g = g || this._read_regexp(t, c), g = g || this._read_xml(t, c), g = g || this._read_punctuation(), g = g || this._create_token(u.UNKNOWN, this._input.next()), g);
		}, x.prototype._read_word = function(c) {
			var p = this.__patterns.identifier.read();
			if (p !== "") return p = p.replace(i.allLineBreaks, `
`), !(c.type === u.DOT || c.type === u.RESERVED && (c.text === "set" || c.text === "get")) && l.test(p) ? (p === "in" || p === "of") && (c.type === u.WORD || c.type === u.STRING) ? this._create_token(u.OPERATOR, p) : this._create_token(u.RESERVED, p) : this._create_token(u.WORD, p);
			if (p = this.__patterns.number.read(), p !== "") return this._create_token(u.WORD, p);
		}, x.prototype._read_singles = function(c) {
			var p = null;
			return c === "(" || c === "[" ? p = this._create_token(u.START_EXPR, c) : c === ")" || c === "]" ? p = this._create_token(u.END_EXPR, c) : c === "{" ? p = this._create_token(u.START_BLOCK, c) : c === "}" ? p = this._create_token(u.END_BLOCK, c) : c === ";" ? p = this._create_token(u.SEMICOLON, c) : c === "." && y.test(this._input.peek(1)) ? p = this._create_token(u.DOT, c) : c === "," && (p = this._create_token(u.COMMA, c)), p && this._input.next(), p;
		}, x.prototype._read_pair = function(c, p) {
			var g = null;
			return c === "#" && p === "{" && (g = this._create_token(u.START_BLOCK, c + p)), g && (this._input.next(), this._input.next()), g;
		}, x.prototype._read_punctuation = function() {
			var c = this.__patterns.punct.read();
			if (c !== "") return c === "=" ? this._create_token(u.EQUALS, c) : c === "?." ? this._create_token(u.DOT, c) : this._create_token(u.OPERATOR, c);
		}, x.prototype._read_non_javascript = function(c) {
			var p = "";
			if (c === "#") {
				if (this._is_first_token() && (p = this.__patterns.shebang.read(), p)) return this._create_token(u.UNKNOWN, p.trim() + `
`);
				if (p = this.__patterns.include.read(), p) return this._create_token(u.UNKNOWN, p.trim() + `
`);
				c = this._input.next();
				var g = "#";
				if (this._input.hasNext() && this._input.testChar(b)) {
					do
						c = this._input.next(), g += c;
					while (this._input.hasNext() && c !== "#" && c !== "=");
					return c === "#" || (this._input.peek() === "[" && this._input.peek(1) === "]" ? (g += "[]", this._input.next(), this._input.next()) : this._input.peek() === "{" && this._input.peek(1) === "}" && (g += "{}", this._input.next(), this._input.next())), this._create_token(u.WORD, g);
				}
				this._input.back();
			} else if (c === "<" && this._is_first_token()) {
				if (p = this.__patterns.html_comment_start.read(), p) {
					for (; this._input.hasNext() && !this._input.testChar(i.newline);) p += this._input.next();
					return R = !0, this._create_token(u.COMMENT, p);
				}
			} else if (R && c === "-" && (p = this.__patterns.html_comment_end.read(), p)) return R = !1, this._create_token(u.COMMENT, p);
			return null;
		}, x.prototype._read_comment = function(c) {
			var p = null;
			if (c === "/") {
				var g = "";
				if (this._input.peek(1) === "*") {
					g = this.__patterns.block_comment.read();
					var t = O.get_directives(g);
					t && t.ignore === "start" && (g += O.readIgnored(this._input)), g = g.replace(i.allLineBreaks, `
`), p = this._create_token(u.BLOCK_COMMENT, g), p.directives = t;
				} else this._input.peek(1) === "/" && (g = this.__patterns.comment.read(), p = this._create_token(u.COMMENT, g));
			}
			return p;
		}, x.prototype._read_string = function(c) {
			if (c === "`" || c === "'" || c === "\"") {
				var p = this._input.next();
				return this.has_char_escapes = !1, c === "`" ? p += this._read_string_recursive("`", !0, "${") : p += this._read_string_recursive(c), this.has_char_escapes && this._options.unescape_strings && (p = k(p)), this._input.peek() === c && (p += this._input.next()), p = p.replace(i.allLineBreaks, `
`), this._create_token(u.STRING, p);
			}
			return null;
		}, x.prototype._allow_regexp_or_xml = function(c) {
			return c.type === u.RESERVED && r(c.text, [
				"return",
				"case",
				"throw",
				"else",
				"do",
				"typeof",
				"yield"
			]) || c.type === u.END_EXPR && c.text === ")" && c.opened && c.opened.previous.type === u.RESERVED && r(c.opened.previous.text, [
				"if",
				"while",
				"for"
			]) || r(c.type, [
				u.COMMENT,
				u.START_EXPR,
				u.START_BLOCK,
				u.START,
				u.END_BLOCK,
				u.OPERATOR,
				u.EQUALS,
				u.EOF,
				u.SEMICOLON,
				u.COMMA
			]);
		}, x.prototype._read_regexp = function(c, p) {
			if (c === "/" && this._allow_regexp_or_xml(p)) {
				for (var g = this._input.next(), t = !1, o = !1; this._input.hasNext() && (t || o || this._input.peek() !== c) && !this._input.testChar(i.newline);) g += this._input.peek(), t ? t = !1 : (t = this._input.peek() === "\\", this._input.peek() === "[" ? o = !0 : this._input.peek() === "]" && (o = !1)), this._input.next();
				return this._input.peek() === c && (g += this._input.next(), g += this._input.read(i.identifier)), this._create_token(u.STRING, g);
			}
			return null;
		}, x.prototype._read_xml = function(c, p) {
			if (this._options.e4x && c === "<" && this._allow_regexp_or_xml(p)) {
				var g = "", t = this.__patterns.xml.read_match();
				if (t) {
					for (var o = t[2].replace(/^{\s+/, "{").replace(/\s+}$/, "}"), w = o.indexOf("{") === 0, E = 0; t;) {
						var N = !!t[1], L = t[2];
						if (!(t[t.length - 1] || L.slice(0, 8) === "![CDATA[") && (L === o || w && L.replace(/^{\s+/, "{").replace(/\s+}$/, "}")) && (N ? --E : ++E), g += t[0], E <= 0) break;
						t = this.__patterns.xml.read_match();
					}
					return t || (g += this._input.match(/[\s\S]*/g)[0]), g = g.replace(i.allLineBreaks, `
`), this._create_token(u.STRING, g);
				}
			}
			return null;
		};
		function k(c) {
			for (var p = "", g = 0, t = new f(c), o = null; t.hasNext();) if (o = t.match(/([\s]|[^\\]|\\\\)+/g), o && (p += o[0]), t.peek() === "\\") {
				if (t.next(), t.peek() === "x") o = t.match(/x([0-9A-Fa-f]{2})/g);
				else if (t.peek() === "u") o = t.match(/u([0-9A-Fa-f]{4})/g), o || (o = t.match(/u\{([0-9A-Fa-f]+)\}/g));
				else {
					p += "\\", t.hasNext() && (p += t.next());
					continue;
				}
				if (!o || (g = parseInt(o[1], 16), g > 126 && g <= 255 && o[0].indexOf("x") === 0)) return c;
				g >= 0 && g < 32 || g > 1114111 ? p += "\\" + o[0] : g === 34 || g === 39 || g === 92 ? p += "\\" + String.fromCharCode(g) : p += String.fromCharCode(g);
			}
			return p;
		}
		x.prototype._read_string_recursive = function(c, p, g) {
			var t, o;
			c === "'" ? o = this.__patterns.single_quote : c === "\"" ? o = this.__patterns.double_quote : c === "`" ? o = this.__patterns.template_text : c === "}" && (o = this.__patterns.template_expression);
			for (var w = o.read(), E = ""; this._input.hasNext();) {
				if (E = this._input.next(), E === c || !p && i.newline.test(E)) {
					this._input.back();
					break;
				} else E === "\\" && this._input.hasNext() ? (t = this._input.peek(), t === "x" || t === "u" ? this.has_char_escapes = !0 : t === "\r" && this._input.peek(1) === `
` && this._input.next(), E += this._input.next()) : g && (g === "${" && E === "$" && this._input.peek() === "{" && (E += this._input.next()), g === E && (c === "`" ? E += this._read_string_recursive("}", p, "`") : E += this._read_string_recursive("`", p, "${"), this._input.hasNext() && (E += this._input.next())));
				E += o.read(), w += E;
			}
			return w;
		}, v.exports.Tokenizer = x, v.exports.TOKEN = u, v.exports.positionable_operators = A.slice(), v.exports.line_starters = s.slice();
	}), ht = C((T, v) => {
		var f = K().Output, h = $().Token, _ = Q(), e = Y().Options, i = W().Tokenizer, a = W().line_starters, d = W().positionable_operators, r = W().TOKEN;
		function u(t, o) {
			return o.indexOf(t) !== -1;
		}
		function O(t) {
			return t.replace(/^\s+/g, "");
		}
		function m(t) {
			for (var o = {}, w = 0; w < t.length; w++) o[t[w].replace(/-/g, "_")] = t[w];
			return o;
		}
		function b(t, o) {
			return t && t.type === r.RESERVED && t.text === o;
		}
		function y(t, o) {
			return t && t.type === r.RESERVED && u(t.text, o);
		}
		var A = [
			"case",
			"return",
			"do",
			"if",
			"throw",
			"else",
			"await",
			"break",
			"continue",
			"async"
		], S = m([
			"before-newline",
			"after-newline",
			"preserve-newline"
		]), P = [S.before_newline, S.preserve_newline], s = {
			BlockStatement: "BlockStatement",
			Statement: "Statement",
			ObjectLiteral: "ObjectLiteral",
			ArrayLiteral: "ArrayLiteral",
			ForInitializer: "ForInitializer",
			Conditional: "Conditional",
			Expression: "Expression"
		};
		function n(t, o) {
			o.multiline_frame || o.mode === s.ForInitializer || o.mode === s.Conditional || t.remove_indent(o.start_line_index);
		}
		function l(t) {
			t = t.replace(_.allLineBreaks, `
`);
			for (var o = [], w = 0, E = t.indexOf(`
`, w); E !== -1;) o.push(t.substring(w, E)), w = E + 1, E = t.indexOf(`
`, w);
			return w < t.length && o.push(t.substring(w)), o;
		}
		function R(t) {
			return t === s.ArrayLiteral;
		}
		function x(t) {
			return u(t, [
				s.Expression,
				s.ForInitializer,
				s.Conditional
			]);
		}
		function k(t, o) {
			for (var w = 0; w < t.length; w++) if (t[w].trim().charAt(0) !== o) return !1;
			return !0;
		}
		function c(t, o) {
			for (var w = 0, E = t.length, N; w < E; w++) if (N = t[w], N && N.indexOf(o) !== 0) return !1;
			return !0;
		}
		function p(t, o) {
			o = o || {}, this._source_text = t || "", this._output = null, this._tokens = null, this._last_last_text = null, this._flags = null, this._previous_flags = null, this._flag_store = null, this._options = new e(o);
		}
		p.prototype.create_flags = function(t, o) {
			var w = 0;
			return t && (w = t.indentation_level, !this._output.just_added_newline() && t.line_indent_level > w && (w = t.line_indent_level)), {
				mode: o,
				parent: t,
				last_token: t ? t.last_token : new h(r.START_BLOCK, ""),
				last_word: t ? t.last_word : "",
				declaration_statement: !1,
				declaration_assignment: !1,
				multiline_frame: !1,
				inline_frame: !1,
				if_block: !1,
				else_block: !1,
				class_start_block: !1,
				do_block: !1,
				do_while: !1,
				import_block: !1,
				in_case_statement: !1,
				in_case: !1,
				case_body: !1,
				case_block: !1,
				indentation_level: w,
				alignment: 0,
				line_indent_level: t ? t.line_indent_level : w,
				start_line_index: this._output.get_line_number(),
				ternary_depth: 0
			};
		}, p.prototype._reset = function(t) {
			var o = t.match(/^[\t ]*/)[0];
			this._last_last_text = "", this._output = new f(this._options, o), this._output.raw = this._options.test_output_raw, this._flag_store = [], this.set_mode(s.BlockStatement);
			var w = new i(t, this._options);
			return this._tokens = w.tokenize(), t;
		}, p.prototype.beautify = function() {
			if (this._options.disabled) return this._source_text;
			var t, o = this._reset(this._source_text), w = this._options.eol;
			this._options.eol === "auto" && (w = `
`, o && _.lineBreak.test(o || "") && (w = o.match(_.lineBreak)[0]));
			for (var E = this._tokens.next(); E;) this.handle_token(E), this._last_last_text = this._flags.last_token.text, this._flags.last_token = E, E = this._tokens.next();
			return t = this._output.get_code(w), t;
		}, p.prototype.handle_token = function(t, o) {
			t.type === r.START_EXPR ? this.handle_start_expr(t) : t.type === r.END_EXPR ? this.handle_end_expr(t) : t.type === r.START_BLOCK ? this.handle_start_block(t) : t.type === r.END_BLOCK ? this.handle_end_block(t) : t.type === r.WORD ? this.handle_word(t) : t.type === r.RESERVED ? this.handle_word(t) : t.type === r.SEMICOLON ? this.handle_semicolon(t) : t.type === r.STRING ? this.handle_string(t) : t.type === r.EQUALS ? this.handle_equals(t) : t.type === r.OPERATOR ? this.handle_operator(t) : t.type === r.COMMA ? this.handle_comma(t) : t.type === r.BLOCK_COMMENT ? this.handle_block_comment(t, o) : t.type === r.COMMENT ? this.handle_comment(t, o) : t.type === r.DOT ? this.handle_dot(t) : t.type === r.EOF ? this.handle_eof(t) : t.type === r.UNKNOWN ? this.handle_unknown(t, o) : this.handle_unknown(t, o);
		}, p.prototype.handle_whitespace_and_comments = function(t, o) {
			var w = t.newlines, E = this._options.keep_array_indentation && R(this._flags.mode);
			if (t.comments_before) for (var N = t.comments_before.next(); N;) this.handle_whitespace_and_comments(N, o), this.handle_token(N, o), N = t.comments_before.next();
			if (E) for (var L = 0; L < w; L += 1) this.print_newline(L > 0, o);
			else if (this._options.max_preserve_newlines && w > this._options.max_preserve_newlines && (w = this._options.max_preserve_newlines), this._options.preserve_newlines && w > 1) {
				this.print_newline(!1, o);
				for (var I = 1; I < w; I += 1) this.print_newline(!0, o);
			}
		};
		var g = [
			"async",
			"break",
			"continue",
			"return",
			"throw",
			"yield"
		];
		p.prototype.allow_wrap_or_preserved_newline = function(t, o) {
			if (o = o === void 0 ? !1 : o, !this._output.just_added_newline()) {
				var w = this._options.preserve_newlines && t.newlines || o;
				if (u(this._flags.last_token.text, d) || u(t.text, d)) {
					var E = u(this._flags.last_token.text, d) && u(this._options.operator_position, P) || u(t.text, d);
					w = w && E;
				}
				if (w) this.print_newline(!1, !0);
				else if (this._options.wrap_line_length) {
					if (y(this._flags.last_token, g)) return;
					this._output.set_wrap_point();
				}
			}
		}, p.prototype.print_newline = function(t, o) {
			if (!o && this._flags.last_token.text !== ";" && this._flags.last_token.text !== "," && this._flags.last_token.text !== "=" && (this._flags.last_token.type !== r.OPERATOR || this._flags.last_token.text === "--" || this._flags.last_token.text === "++")) for (var w = this._tokens.peek(); this._flags.mode === s.Statement && !(this._flags.if_block && b(w, "else")) && !this._flags.do_block;) this.restore_mode();
			this._output.add_new_line(t) && (this._flags.multiline_frame = !0);
		}, p.prototype.print_token_line_indentation = function(t) {
			this._output.just_added_newline() && (this._options.keep_array_indentation && t.newlines && (t.text === "[" || R(this._flags.mode)) ? (this._output.current_line.set_indent(-1), this._output.current_line.push(t.whitespace_before), this._output.space_before_token = !1) : this._output.set_indent(this._flags.indentation_level, this._flags.alignment) && (this._flags.line_indent_level = this._flags.indentation_level));
		}, p.prototype.print_token = function(t) {
			if (this._output.raw) {
				this._output.add_raw_token(t);
				return;
			}
			if (this._options.comma_first && t.previous && t.previous.type === r.COMMA && this._output.just_added_newline() && this._output.previous_line.last() === ",") {
				var o = this._output.previous_line.pop();
				this._output.previous_line.is_empty() && (this._output.previous_line.push(o), this._output.trim(!0), this._output.current_line.pop(), this._output.trim()), this.print_token_line_indentation(t), this._output.add_token(","), this._output.space_before_token = !0;
			}
			this.print_token_line_indentation(t), this._output.non_breaking_space = !0, this._output.add_token(t.text), this._output.previous_token_wrapped && (this._flags.multiline_frame = !0);
		}, p.prototype.indent = function() {
			this._flags.indentation_level += 1, this._output.set_indent(this._flags.indentation_level, this._flags.alignment);
		}, p.prototype.deindent = function() {
			this._flags.indentation_level > 0 && (!this._flags.parent || this._flags.indentation_level > this._flags.parent.indentation_level) && (this._flags.indentation_level -= 1, this._output.set_indent(this._flags.indentation_level, this._flags.alignment));
		}, p.prototype.set_mode = function(t) {
			this._flags ? (this._flag_store.push(this._flags), this._previous_flags = this._flags) : this._previous_flags = this.create_flags(null, t), this._flags = this.create_flags(this._previous_flags, t), this._output.set_indent(this._flags.indentation_level, this._flags.alignment);
		}, p.prototype.restore_mode = function() {
			this._flag_store.length > 0 && (this._previous_flags = this._flags, this._flags = this._flag_store.pop(), this._previous_flags.mode === s.Statement && n(this._output, this._previous_flags), this._output.set_indent(this._flags.indentation_level, this._flags.alignment));
		}, p.prototype.start_of_object_property = function() {
			return this._flags.parent.mode === s.ObjectLiteral && this._flags.mode === s.Statement && (this._flags.last_token.text === ":" && this._flags.ternary_depth === 0 || y(this._flags.last_token, ["get", "set"]));
		}, p.prototype.start_of_statement = function(t) {
			var o = !1;
			return o = o || y(this._flags.last_token, [
				"var",
				"let",
				"const"
			]) && t.type === r.WORD, o = o || b(this._flags.last_token, "do"), o = o || !(this._flags.parent.mode === s.ObjectLiteral && this._flags.mode === s.Statement) && y(this._flags.last_token, g) && !t.newlines, o = o || b(this._flags.last_token, "else") && !(b(t, "if") && !t.comments_before), o = o || this._flags.last_token.type === r.END_EXPR && (this._previous_flags.mode === s.ForInitializer || this._previous_flags.mode === s.Conditional), o = o || this._flags.last_token.type === r.WORD && this._flags.mode === s.BlockStatement && !this._flags.in_case && !(t.text === "--" || t.text === "++") && this._last_last_text !== "function" && t.type !== r.WORD && t.type !== r.RESERVED, o = o || this._flags.mode === s.ObjectLiteral && (this._flags.last_token.text === ":" && this._flags.ternary_depth === 0 || y(this._flags.last_token, ["get", "set"])), o ? (this.set_mode(s.Statement), this.indent(), this.handle_whitespace_and_comments(t, !0), this.start_of_object_property() || this.allow_wrap_or_preserved_newline(t, y(t, [
				"do",
				"for",
				"if",
				"while"
			])), !0) : !1;
		}, p.prototype.handle_start_expr = function(t) {
			this.start_of_statement(t) || this.handle_whitespace_and_comments(t);
			var o = s.Expression;
			if (t.text === "[") {
				if (this._flags.last_token.type === r.WORD || this._flags.last_token.text === ")") {
					y(this._flags.last_token, a) && (this._output.space_before_token = !0), this.print_token(t), this.set_mode(o), this.indent(), this._options.space_in_paren && (this._output.space_before_token = !0);
					return;
				}
				o = s.ArrayLiteral, R(this._flags.mode) && (this._flags.last_token.text === "[" || this._flags.last_token.text === "," && (this._last_last_text === "]" || this._last_last_text === "}")) && (this._options.keep_array_indentation || this.print_newline()), u(this._flags.last_token.type, [
					r.START_EXPR,
					r.END_EXPR,
					r.WORD,
					r.OPERATOR,
					r.DOT
				]) || (this._output.space_before_token = !0);
			} else {
				if (this._flags.last_token.type === r.RESERVED) this._flags.last_token.text === "for" ? (this._output.space_before_token = this._options.space_before_conditional, o = s.ForInitializer) : u(this._flags.last_token.text, [
					"if",
					"while",
					"switch"
				]) ? (this._output.space_before_token = this._options.space_before_conditional, o = s.Conditional) : u(this._flags.last_word, ["await", "async"]) ? this._output.space_before_token = !0 : this._flags.last_token.text === "import" && t.whitespace_before === "" ? this._output.space_before_token = !1 : (u(this._flags.last_token.text, a) || this._flags.last_token.text === "catch") && (this._output.space_before_token = !0);
				else if (this._flags.last_token.type === r.EQUALS || this._flags.last_token.type === r.OPERATOR) this.start_of_object_property() || this.allow_wrap_or_preserved_newline(t);
				else if (this._flags.last_token.type === r.WORD) {
					this._output.space_before_token = !1;
					var w = this._tokens.peek(-3);
					if (this._options.space_after_named_function && w) {
						var E = this._tokens.peek(-4);
						y(w, ["async", "function"]) || w.text === "*" && y(E, ["async", "function"]) ? this._output.space_before_token = !0 : this._flags.mode === s.ObjectLiteral ? (w.text === "{" || w.text === "," || w.text === "*" && (E.text === "{" || E.text === ",")) && (this._output.space_before_token = !0) : this._flags.parent && this._flags.parent.class_start_block && (this._output.space_before_token = !0);
					}
				} else this.allow_wrap_or_preserved_newline(t);
				(this._flags.last_token.type === r.RESERVED && (this._flags.last_word === "function" || this._flags.last_word === "typeof") || this._flags.last_token.text === "*" && (u(this._last_last_text, ["function", "yield"]) || this._flags.mode === s.ObjectLiteral && u(this._last_last_text, ["{", ","]))) && (this._output.space_before_token = this._options.space_after_anon_function);
			}
			this._flags.last_token.text === ";" || this._flags.last_token.type === r.START_BLOCK ? this.print_newline() : (this._flags.last_token.type === r.END_EXPR || this._flags.last_token.type === r.START_EXPR || this._flags.last_token.type === r.END_BLOCK || this._flags.last_token.text === "." || this._flags.last_token.type === r.COMMA) && this.allow_wrap_or_preserved_newline(t, t.newlines), this.print_token(t), this.set_mode(o), this._options.space_in_paren && (this._output.space_before_token = !0), this.indent();
		}, p.prototype.handle_end_expr = function(t) {
			for (; this._flags.mode === s.Statement;) this.restore_mode();
			this.handle_whitespace_and_comments(t), this._flags.multiline_frame && this.allow_wrap_or_preserved_newline(t, t.text === "]" && R(this._flags.mode) && !this._options.keep_array_indentation), this._options.space_in_paren && (this._flags.last_token.type === r.START_EXPR && !this._options.space_in_empty_paren ? (this._output.trim(), this._output.space_before_token = !1) : this._output.space_before_token = !0), this.deindent(), this.print_token(t), this.restore_mode(), n(this._output, this._previous_flags), this._flags.do_while && this._previous_flags.mode === s.Conditional && (this._previous_flags.mode = s.Expression, this._flags.do_block = !1, this._flags.do_while = !1);
		}, p.prototype.handle_start_block = function(t) {
			this.handle_whitespace_and_comments(t);
			var o = this._tokens.peek(), w = this._tokens.peek(1);
			this._flags.last_word === "switch" && this._flags.last_token.type === r.END_EXPR ? (this.set_mode(s.BlockStatement), this._flags.in_case_statement = !0) : this._flags.case_body ? this.set_mode(s.BlockStatement) : w && (u(w.text, [":", ","]) && u(o.type, [
				r.STRING,
				r.WORD,
				r.RESERVED
			]) || u(o.text, [
				"get",
				"set",
				"..."
			]) && u(w.type, [r.WORD, r.RESERVED])) ? u(this._last_last_text, ["class", "interface"]) && !u(w.text, [":", ","]) ? this.set_mode(s.BlockStatement) : this.set_mode(s.ObjectLiteral) : this._flags.last_token.type === r.OPERATOR && this._flags.last_token.text === "=>" ? this.set_mode(s.BlockStatement) : u(this._flags.last_token.type, [
				r.EQUALS,
				r.START_EXPR,
				r.COMMA,
				r.OPERATOR
			]) || y(this._flags.last_token, [
				"return",
				"throw",
				"import",
				"default"
			]) ? this.set_mode(s.ObjectLiteral) : this.set_mode(s.BlockStatement), this._flags.last_token && y(this._flags.last_token.previous, ["class", "extends"]) && (this._flags.class_start_block = !0);
			var E = !o.comments_before && o.text === "}", N = E && this._flags.last_word === "function" && this._flags.last_token.type === r.END_EXPR;
			if (this._options.brace_preserve_inline) {
				var L = 0, I = null;
				this._flags.inline_frame = !0;
				do
					if (L += 1, I = this._tokens.peek(L - 1), I.newlines) {
						this._flags.inline_frame = !1;
						break;
					}
				while (I.type !== r.EOF && !(I.type === r.END_BLOCK && I.opened === t));
			}
			(this._options.brace_style === "expand" || this._options.brace_style === "none" && t.newlines) && !this._flags.inline_frame ? this._flags.last_token.type !== r.OPERATOR && (N || this._flags.last_token.type === r.EQUALS || y(this._flags.last_token, A) && this._flags.last_token.text !== "else") ? this._output.space_before_token = !0 : this.print_newline(!1, !0) : (R(this._previous_flags.mode) && (this._flags.last_token.type === r.START_EXPR || this._flags.last_token.type === r.COMMA) && ((this._flags.last_token.type === r.COMMA || this._options.space_in_paren) && (this._output.space_before_token = !0), (this._flags.last_token.type === r.COMMA || this._flags.last_token.type === r.START_EXPR && this._flags.inline_frame) && (this.allow_wrap_or_preserved_newline(t), this._previous_flags.multiline_frame = this._previous_flags.multiline_frame || this._flags.multiline_frame, this._flags.multiline_frame = !1)), this._flags.last_token.type !== r.OPERATOR && this._flags.last_token.type !== r.START_EXPR && (u(this._flags.last_token.type, [r.START_BLOCK, r.SEMICOLON]) && !this._flags.inline_frame ? this.print_newline() : this._output.space_before_token = !0)), this.print_token(t), this.indent(), !E && !(this._options.brace_preserve_inline && this._flags.inline_frame) && this.print_newline();
		}, p.prototype.handle_end_block = function(t) {
			for (this.handle_whitespace_and_comments(t); this._flags.mode === s.Statement;) this.restore_mode();
			var o = this._flags.last_token.type === r.START_BLOCK;
			this._flags.inline_frame && !o ? this._output.space_before_token = !0 : this._options.brace_style === "expand" ? o || this.print_newline() : o || (R(this._flags.mode) && this._options.keep_array_indentation ? (this._options.keep_array_indentation = !1, this.print_newline(), this._options.keep_array_indentation = !0) : this.print_newline()), this.restore_mode(), this.print_token(t);
		}, p.prototype.handle_word = function(t) {
			if (t.type === r.RESERVED && (u(t.text, ["set", "get"]) && this._flags.mode !== s.ObjectLiteral || t.text === "import" && u(this._tokens.peek().text, ["(", "."]) || u(t.text, ["as", "from"]) && !this._flags.import_block || this._flags.mode === s.ObjectLiteral && this._tokens.peek().text === ":") && (t.type = r.WORD), this.start_of_statement(t) ? y(this._flags.last_token, [
				"var",
				"let",
				"const"
			]) && t.type === r.WORD && (this._flags.declaration_statement = !0) : t.newlines && !x(this._flags.mode) && (this._flags.last_token.type !== r.OPERATOR || this._flags.last_token.text === "--" || this._flags.last_token.text === "++") && this._flags.last_token.type !== r.EQUALS && (this._options.preserve_newlines || !y(this._flags.last_token, [
				"var",
				"let",
				"const",
				"set",
				"get"
			])) ? (this.handle_whitespace_and_comments(t), this.print_newline()) : this.handle_whitespace_and_comments(t), this._flags.do_block && !this._flags.do_while) if (b(t, "while")) {
				this._output.space_before_token = !0, this.print_token(t), this._output.space_before_token = !0, this._flags.do_while = !0;
				return;
			} else this.print_newline(), this._flags.do_block = !1;
			if (this._flags.if_block) if (!this._flags.else_block && b(t, "else")) this._flags.else_block = !0;
			else {
				for (; this._flags.mode === s.Statement;) this.restore_mode();
				this._flags.if_block = !1, this._flags.else_block = !1;
			}
			if (this._flags.in_case_statement && y(t, ["case", "default"])) {
				this.print_newline(), !this._flags.case_block && (this._flags.case_body || this._options.jslint_happy) && this.deindent(), this._flags.case_body = !1, this.print_token(t), this._flags.in_case = !0;
				return;
			}
			if ((this._flags.last_token.type === r.COMMA || this._flags.last_token.type === r.START_EXPR || this._flags.last_token.type === r.EQUALS || this._flags.last_token.type === r.OPERATOR) && !this.start_of_object_property() && !(u(this._flags.last_token.text, ["+", "-"]) && this._last_last_text === ":" && this._flags.parent.mode === s.ObjectLiteral) && this.allow_wrap_or_preserved_newline(t), b(t, "function")) {
				(u(this._flags.last_token.text, ["}", ";"]) || this._output.just_added_newline() && !(u(this._flags.last_token.text, [
					"(",
					"[",
					"{",
					":",
					"=",
					","
				]) || this._flags.last_token.type === r.OPERATOR)) && !this._output.just_added_blankline() && !t.comments_before && (this.print_newline(), this.print_newline(!0)), this._flags.last_token.type === r.RESERVED || this._flags.last_token.type === r.WORD ? y(this._flags.last_token, [
					"get",
					"set",
					"new",
					"export"
				]) || y(this._flags.last_token, g) ? this._output.space_before_token = !0 : b(this._flags.last_token, "default") && this._last_last_text === "export" ? this._output.space_before_token = !0 : this._flags.last_token.text === "declare" ? this._output.space_before_token = !0 : this.print_newline() : this._flags.last_token.type === r.OPERATOR || this._flags.last_token.text === "=" ? this._output.space_before_token = !0 : !this._flags.multiline_frame && (x(this._flags.mode) || R(this._flags.mode)) || this.print_newline(), this.print_token(t), this._flags.last_word = t.text;
				return;
			}
			var o = "NONE";
			this._flags.last_token.type === r.END_BLOCK ? this._previous_flags.inline_frame ? o = "SPACE" : y(t, [
				"else",
				"catch",
				"finally",
				"from"
			]) ? this._options.brace_style === "expand" || this._options.brace_style === "end-expand" || this._options.brace_style === "none" && t.newlines ? o = "NEWLINE" : (o = "SPACE", this._output.space_before_token = !0) : o = "NEWLINE" : this._flags.last_token.type === r.SEMICOLON && this._flags.mode === s.BlockStatement ? o = "NEWLINE" : this._flags.last_token.type === r.SEMICOLON && x(this._flags.mode) ? o = "SPACE" : this._flags.last_token.type === r.STRING ? o = "NEWLINE" : this._flags.last_token.type === r.RESERVED || this._flags.last_token.type === r.WORD || this._flags.last_token.text === "*" && (u(this._last_last_text, ["function", "yield"]) || this._flags.mode === s.ObjectLiteral && u(this._last_last_text, ["{", ","])) ? o = "SPACE" : this._flags.last_token.type === r.START_BLOCK ? this._flags.inline_frame ? o = "SPACE" : o = "NEWLINE" : this._flags.last_token.type === r.END_EXPR && (this._output.space_before_token = !0, o = "NEWLINE"), y(t, a) && this._flags.last_token.text !== ")" && (this._flags.inline_frame || this._flags.last_token.text === "else" || this._flags.last_token.text === "export" ? o = "SPACE" : o = "NEWLINE"), y(t, [
				"else",
				"catch",
				"finally"
			]) ? (!(this._flags.last_token.type === r.END_BLOCK && this._previous_flags.mode === s.BlockStatement) || this._options.brace_style === "expand" || this._options.brace_style === "end-expand" || this._options.brace_style === "none" && t.newlines) && !this._flags.inline_frame ? this.print_newline() : (this._output.trim(!0), this._output.current_line.last() !== "}" && this.print_newline(), this._output.space_before_token = !0) : o === "NEWLINE" ? y(this._flags.last_token, A) ? this._output.space_before_token = !0 : this._flags.last_token.text === "declare" && y(t, [
				"var",
				"let",
				"const"
			]) ? this._output.space_before_token = !0 : this._flags.last_token.type !== r.END_EXPR ? (this._flags.last_token.type !== r.START_EXPR || !y(t, [
				"var",
				"let",
				"const"
			])) && this._flags.last_token.text !== ":" && (b(t, "if") && b(t.previous, "else") ? this._output.space_before_token = !0 : this.print_newline()) : y(t, a) && this._flags.last_token.text !== ")" && this.print_newline() : this._flags.multiline_frame && R(this._flags.mode) && this._flags.last_token.text === "," && this._last_last_text === "}" ? this.print_newline() : o === "SPACE" && (this._output.space_before_token = !0), t.previous && (t.previous.type === r.WORD || t.previous.type === r.RESERVED) && (this._output.space_before_token = !0), this.print_token(t), this._flags.last_word = t.text, t.type === r.RESERVED && (t.text === "do" ? this._flags.do_block = !0 : t.text === "if" ? this._flags.if_block = !0 : t.text === "import" ? this._flags.import_block = !0 : this._flags.import_block && b(t, "from") && (this._flags.import_block = !1));
		}, p.prototype.handle_semicolon = function(t) {
			this.start_of_statement(t) ? this._output.space_before_token = !1 : this.handle_whitespace_and_comments(t);
			for (var o = this._tokens.peek(); this._flags.mode === s.Statement && !(this._flags.if_block && b(o, "else")) && !this._flags.do_block;) this.restore_mode();
			this._flags.import_block && (this._flags.import_block = !1), this.print_token(t);
		}, p.prototype.handle_string = function(t) {
			t.text.startsWith("`") && t.newlines === 0 && t.whitespace_before === "" && (t.previous.text === ")" || this._flags.last_token.type === r.WORD) || (this.start_of_statement(t) ? this._output.space_before_token = !0 : (this.handle_whitespace_and_comments(t), this._flags.last_token.type === r.RESERVED || this._flags.last_token.type === r.WORD || this._flags.inline_frame ? this._output.space_before_token = !0 : this._flags.last_token.type === r.COMMA || this._flags.last_token.type === r.START_EXPR || this._flags.last_token.type === r.EQUALS || this._flags.last_token.type === r.OPERATOR ? this.start_of_object_property() || this.allow_wrap_or_preserved_newline(t) : t.text.startsWith("`") && this._flags.last_token.type === r.END_EXPR && (t.previous.text === "]" || t.previous.text === ")") && t.newlines === 0 ? this._output.space_before_token = !0 : this.print_newline())), this.print_token(t);
		}, p.prototype.handle_equals = function(t) {
			this.start_of_statement(t) || this.handle_whitespace_and_comments(t), this._flags.declaration_statement && (this._flags.declaration_assignment = !0), this._output.space_before_token = !0, this.print_token(t), this._output.space_before_token = !0;
		}, p.prototype.handle_comma = function(t) {
			this.handle_whitespace_and_comments(t, !0), this.print_token(t), this._output.space_before_token = !0, this._flags.declaration_statement ? (x(this._flags.parent.mode) && (this._flags.declaration_assignment = !1), this._flags.declaration_assignment ? (this._flags.declaration_assignment = !1, this.print_newline(!1, !0)) : this._options.comma_first && this.allow_wrap_or_preserved_newline(t)) : this._flags.mode === s.ObjectLiteral || this._flags.mode === s.Statement && this._flags.parent.mode === s.ObjectLiteral ? (this._flags.mode === s.Statement && this.restore_mode(), this._flags.inline_frame || this.print_newline()) : this._options.comma_first && this.allow_wrap_or_preserved_newline(t);
		}, p.prototype.handle_operator = function(t) {
			var o = t.text === "*" && (y(this._flags.last_token, ["function", "yield"]) || u(this._flags.last_token.type, [
				r.START_BLOCK,
				r.COMMA,
				r.END_BLOCK,
				r.SEMICOLON
			])), w = u(t.text, ["-", "+"]) && (u(this._flags.last_token.type, [
				r.START_BLOCK,
				r.START_EXPR,
				r.EQUALS,
				r.OPERATOR
			]) || u(this._flags.last_token.text, a) || this._flags.last_token.text === ",");
			if (!this.start_of_statement(t)) {
				var E = !o;
				this.handle_whitespace_and_comments(t, E);
			}
			if (t.text === "*" && this._flags.last_token.type === r.DOT) {
				this.print_token(t);
				return;
			}
			if (t.text === "::") {
				this.print_token(t);
				return;
			}
			if (u(t.text, ["-", "+"]) && this.start_of_object_property()) {
				this.print_token(t);
				return;
			}
			if (this._flags.last_token.type === r.OPERATOR && u(this._options.operator_position, P) && this.allow_wrap_or_preserved_newline(t), t.text === ":" && this._flags.in_case) {
				this.print_token(t), this._flags.in_case = !1, this._flags.case_body = !0, this._tokens.peek().type !== r.START_BLOCK ? (this.indent(), this.print_newline(), this._flags.case_block = !1) : (this._flags.case_block = !0, this._output.space_before_token = !0);
				return;
			}
			var N = !0, L = !0, I = !1;
			if (t.text === ":" ? this._flags.ternary_depth === 0 ? N = !1 : (this._flags.ternary_depth -= 1, I = !0) : t.text === "?" && (this._flags.ternary_depth += 1), !w && !o && this._options.preserve_newlines && u(t.text, d)) {
				var D = t.text === ":", M = D && I, G = D && !I;
				switch (this._options.operator_position) {
					case S.before_newline:
						this._output.space_before_token = !G, this.print_token(t), (!D || M) && this.allow_wrap_or_preserved_newline(t), this._output.space_before_token = !0;
						return;
					case S.after_newline:
						this._output.space_before_token = !0, !D || M ? this._tokens.peek().newlines ? this.print_newline(!1, !0) : this.allow_wrap_or_preserved_newline(t) : this._output.space_before_token = !1, this.print_token(t), this._output.space_before_token = !0;
						return;
					case S.preserve_newline:
						G || this.allow_wrap_or_preserved_newline(t), N = !(this._output.just_added_newline() || G), this._output.space_before_token = N, this.print_token(t), this._output.space_before_token = !0;
						return;
				}
			}
			if (o) {
				this.allow_wrap_or_preserved_newline(t), N = !1;
				var et = this._tokens.peek();
				L = et && u(et.type, [r.WORD, r.RESERVED]);
			} else if (t.text === "...") this.allow_wrap_or_preserved_newline(t), N = this._flags.last_token.type === r.START_BLOCK, L = !1;
			else if (u(t.text, [
				"--",
				"++",
				"!",
				"~"
			]) || w) {
				if ((this._flags.last_token.type === r.COMMA || this._flags.last_token.type === r.START_EXPR) && this.allow_wrap_or_preserved_newline(t), N = !1, L = !1, t.newlines && (t.text === "--" || t.text === "++" || t.text === "~")) {
					var it = y(this._flags.last_token, A) && t.newlines;
					it && (this._previous_flags.if_block || this._previous_flags.else_block) && this.restore_mode(), this.print_newline(it, !0);
				}
				this._flags.last_token.text === ";" && x(this._flags.mode) && (N = !0), this._flags.last_token.type === r.RESERVED ? N = !0 : this._flags.last_token.type === r.END_EXPR ? N = !(this._flags.last_token.text === "]" && (t.text === "--" || t.text === "++")) : this._flags.last_token.type === r.OPERATOR && (N = u(t.text, [
					"--",
					"-",
					"++",
					"+"
				]) && u(this._flags.last_token.text, [
					"--",
					"-",
					"++",
					"+"
				]), u(t.text, ["+", "-"]) && u(this._flags.last_token.text, ["--", "++"]) && (L = !0)), (this._flags.mode === s.BlockStatement && !this._flags.inline_frame || this._flags.mode === s.Statement) && (this._flags.last_token.text === "{" || this._flags.last_token.text === ";") && this.print_newline();
			}
			this._output.space_before_token = this._output.space_before_token || N, this.print_token(t), this._output.space_before_token = L;
		}, p.prototype.handle_block_comment = function(t, o) {
			if (this._output.raw) {
				this._output.add_raw_token(t), t.directives && t.directives.preserve === "end" && (this._output.raw = this._options.test_output_raw);
				return;
			}
			if (t.directives) {
				this.print_newline(!1, o), this.print_token(t), t.directives.preserve === "start" && (this._output.raw = !0), this.print_newline(!1, !0);
				return;
			}
			if (!_.newline.test(t.text) && !t.newlines) {
				this._output.space_before_token = !0, this.print_token(t), this._output.space_before_token = !0;
				return;
			} else this.print_block_commment(t, o);
		}, p.prototype.print_block_commment = function(t, o) {
			var w = l(t.text), E, N = !1, L = !1, I = t.whitespace_before, D = I.length;
			if (this.print_newline(!1, o), this.print_token_line_indentation(t), this._output.add_token(w[0]), this.print_newline(!1, o), w.length > 1) {
				for (w = w.slice(1), N = k(w, "*"), L = c(w, I), N && (this._flags.alignment = 1), E = 0; E < w.length; E++) N ? (this.print_token_line_indentation(t), this._output.add_token(O(w[E]))) : L && w[E] ? (this.print_token_line_indentation(t), this._output.add_token(w[E].substring(D))) : (this._output.current_line.set_indent(-1), this._output.add_token(w[E])), this.print_newline(!1, o);
				this._flags.alignment = 0;
			}
		}, p.prototype.handle_comment = function(t, o) {
			t.newlines ? this.print_newline(!1, o) : this._output.trim(!0), this._output.space_before_token = !0, this.print_token(t), this.print_newline(!1, o);
		}, p.prototype.handle_dot = function(t) {
			this.start_of_statement(t) || this.handle_whitespace_and_comments(t, !0), this._flags.last_token.text.match("^[0-9]+$") && (this._output.space_before_token = !0), y(this._flags.last_token, A) ? this._output.space_before_token = !1 : this.allow_wrap_or_preserved_newline(t, this._flags.last_token.text === ")" && this._options.break_chained_methods), this._options.unindent_chained_methods && this._output.just_added_newline() && this.deindent(), this.print_token(t);
		}, p.prototype.handle_unknown = function(t, o) {
			this.print_token(t), t.text[t.text.length - 1] === `
` && this.print_newline(!1, o);
		}, p.prototype.handle_eof = function(t) {
			for (; this._flags.mode === s.Statement;) this.restore_mode();
			this.handle_whitespace_and_comments(t);
		}, v.exports.Beautifier = p;
	}), pt = C((T, v) => {
		var f = ht().Beautifier, h = Y().Options;
		function _(e, i) {
			return new f(e, i).beautify();
		}
		v.exports = _, v.exports.defaultOptions = function() {
			return new h();
		};
	}), H = C((T, v) => {
		var f = U().Options;
		function h(_) {
			f.call(this, _, "css"), this.selector_separator_newline = this._get_boolean("selector_separator_newline", !0), this.newline_between_rules = this._get_boolean("newline_between_rules", !0);
			var e = this._get_boolean("space_around_selector_separator");
			this.space_around_combinator = this._get_boolean("space_around_combinator") || e;
			var i = this._get_selection_list("brace_style", [
				"collapse",
				"expand",
				"end-expand",
				"none",
				"preserve-inline"
			]);
			this.brace_style = "collapse";
			for (var a = 0; a < i.length; a++) i[a] !== "expand" ? this.brace_style = "collapse" : this.brace_style = i[a];
		}
		h.prototype = new f(), v.exports.Options = h;
	}), ft = C((T, v) => {
		var f = H().Options, h = K().Output, _ = z().InputScanner, e = F().Directives, i = new e(/\/\*/, /\*\//), a = /\r\n|[\r\n]/, d = /\r\n|[\r\n]/g, r = /\s/, u = /(?:\s|\n)+/g, O = /\/\*(?:[\s\S]*?)((?:\*\/)|$)/g, m = /\/\/(?:[^\n\r\u2028\u2029]*)/g;
		function b(y, A) {
			this._source_text = y || "", this._options = new f(A), this._ch = null, this._input = null, this.NESTED_AT_RULE = {
				page: !0,
				"font-face": !0,
				keyframes: !0,
				media: !0,
				supports: !0,
				document: !0
			}, this.CONDITIONAL_GROUP_RULE = {
				media: !0,
				supports: !0,
				document: !0
			}, this.NON_SEMICOLON_NEWLINE_PROPERTY = ["grid-template-areas", "grid-template"];
		}
		b.prototype.eatString = function(y) {
			var A = "";
			for (this._ch = this._input.next(); this._ch;) {
				if (A += this._ch, this._ch === "\\") A += this._input.next();
				else if (y.indexOf(this._ch) !== -1 || this._ch === `
`) break;
				this._ch = this._input.next();
			}
			return A;
		}, b.prototype.eatWhitespace = function(y) {
			for (var A = r.test(this._input.peek()), S = 0; r.test(this._input.peek());) this._ch = this._input.next(), y && this._ch === `
` && (S === 0 || S < this._options.max_preserve_newlines) && (S++, this._output.add_new_line(!0));
			return A;
		}, b.prototype.foundNestedPseudoClass = function() {
			for (var y = 0, A = 1, S = this._input.peek(A); S;) {
				if (S === "{") return !0;
				if (S === "(") y += 1;
				else if (S === ")") {
					if (y === 0) return !1;
					y -= 1;
				} else if (S === ";" || S === "}") return !1;
				A++, S = this._input.peek(A);
			}
			return !1;
		}, b.prototype.print_string = function(y) {
			this._output.set_indent(this._indentLevel), this._output.non_breaking_space = !0, this._output.add_token(y);
		}, b.prototype.preserveSingleSpace = function(y) {
			y && (this._output.space_before_token = !0);
		}, b.prototype.indent = function() {
			this._indentLevel++;
		}, b.prototype.outdent = function() {
			this._indentLevel > 0 && this._indentLevel--;
		}, b.prototype.beautify = function() {
			if (this._options.disabled) return this._source_text;
			var y = this._source_text, A = this._options.eol;
			A === "auto" && (A = `
`, y && a.test(y || "") && (A = y.match(a)[0])), y = y.replace(d, `
`);
			var S = y.match(/^[\t ]*/)[0];
			this._output = new h(this._options, S), this._input = new _(y), this._indentLevel = 0, this._nestedLevel = 0, this._ch = null;
			for (var P = 0, s = !1, n = !1, l = !1, R = !1, x = !1, k = this._ch, c = !1, p, g, t; p = this._input.read(u), g = p !== "", t = k, this._ch = this._input.next(), this._ch === "\\" && this._input.hasNext() && (this._ch += this._input.next()), k = this._ch, this._ch;) if (this._ch === "/" && this._input.peek() === "*") {
				this._output.add_new_line(), this._input.back();
				var o = this._input.read(O), w = i.get_directives(o);
				w && w.ignore === "start" && (o += i.readIgnored(this._input)), this.print_string(o), this.eatWhitespace(!0), this._output.add_new_line();
			} else if (this._ch === "/" && this._input.peek() === "/") this._output.space_before_token = !0, this._input.back(), this.print_string(this._input.read(m)), this.eatWhitespace(!0);
			else if (this._ch === "$") {
				this.preserveSingleSpace(g), this.print_string(this._ch);
				var E = this._input.peekUntilAfter(/[: ,;{}()[\]\/='"]/g);
				E.match(/[ :]$/) && (E = this.eatString(": ").replace(/\s+$/, ""), this.print_string(E), this._output.space_before_token = !0), P === 0 && E.indexOf(":") !== -1 && (n = !0, this.indent());
			} else if (this._ch === "@") if (this.preserveSingleSpace(g), this._input.peek() === "{") this.print_string(this._ch + this.eatString("}"));
			else {
				this.print_string(this._ch);
				var N = this._input.peekUntilAfter(/[: ,;{}()[\]\/='"]/g);
				N.match(/[ :]$/) && (N = this.eatString(": ").replace(/\s+$/, ""), this.print_string(N), this._output.space_before_token = !0), P === 0 && N.indexOf(":") !== -1 ? (n = !0, this.indent()) : N in this.NESTED_AT_RULE ? (this._nestedLevel += 1, N in this.CONDITIONAL_GROUP_RULE && (l = !0)) : P === 0 && !n && (R = !0);
			}
			else if (this._ch === "#" && this._input.peek() === "{") this.preserveSingleSpace(g), this.print_string(this._ch + this.eatString("}"));
			else if (this._ch === "{") n && (n = !1, this.outdent()), R = !1, l ? (l = !1, s = this._indentLevel >= this._nestedLevel) : s = this._indentLevel >= this._nestedLevel - 1, this._options.newline_between_rules && s && this._output.previous_line && this._output.previous_line.item(-1) !== "{" && this._output.ensure_empty_line_above("/", ","), this._output.space_before_token = !0, this._options.brace_style === "expand" ? (this._output.add_new_line(), this.print_string(this._ch), this.indent(), this._output.set_indent(this._indentLevel)) : (t === "(" ? this._output.space_before_token = !1 : t !== "," && this.indent(), this.print_string(this._ch)), this.eatWhitespace(!0), this._output.add_new_line();
			else if (this._ch === "}") this.outdent(), this._output.add_new_line(), t === "{" && this._output.trim(!0), n && (this.outdent(), n = !1), this.print_string(this._ch), s = !1, this._nestedLevel && this._nestedLevel--, this.eatWhitespace(!0), this._output.add_new_line(), this._options.newline_between_rules && !this._output.just_added_blankline() && this._input.peek() !== "}" && this._output.add_new_line(!0), this._input.peek() === ")" && (this._output.trim(!0), this._options.brace_style === "expand" && this._output.add_new_line(!0));
			else if (this._ch === ":") {
				for (var L = 0; L < this.NON_SEMICOLON_NEWLINE_PROPERTY.length; L++) if (this._input.lookBack(this.NON_SEMICOLON_NEWLINE_PROPERTY[L])) {
					c = !0;
					break;
				}
				(s || l) && !(this._input.lookBack("&") || this.foundNestedPseudoClass()) && !this._input.lookBack("(") && !R && P === 0 ? (this.print_string(":"), n || (n = !0, this._output.space_before_token = !0, this.eatWhitespace(!0), this.indent())) : (this._input.lookBack(" ") && (this._output.space_before_token = !0), this._input.peek() === ":" ? (this._ch = this._input.next(), this.print_string("::")) : this.print_string(":"));
			} else if (this._ch === "\"" || this._ch === "'") {
				var I = t === "\"" || t === "'";
				this.preserveSingleSpace(I || g), this.print_string(this._ch + this.eatString(this._ch)), this.eatWhitespace(!0);
			} else if (this._ch === ";") c = !1, P === 0 ? (n && (this.outdent(), n = !1), R = !1, this.print_string(this._ch), this.eatWhitespace(!0), this._input.peek() !== "/" && this._output.add_new_line()) : (this.print_string(this._ch), this.eatWhitespace(!0), this._output.space_before_token = !0);
			else if (this._ch === "(") if (this._input.lookBack("url")) this.print_string(this._ch), this.eatWhitespace(), P++, this.indent(), this._ch = this._input.next(), this._ch === ")" || this._ch === "\"" || this._ch === "'" ? this._input.back() : this._ch && (this.print_string(this._ch + this.eatString(")")), P && (P--, this.outdent()));
			else {
				var D = !1;
				this._input.lookBack("with") && (D = !0), this.preserveSingleSpace(g || D), this.print_string(this._ch), n && t === "$" && this._options.selector_separator_newline ? (this._output.add_new_line(), x = !0) : (this.eatWhitespace(), P++, this.indent());
			}
			else if (this._ch === ")") P && (P--, this.outdent()), x && this._input.peek() === ";" && this._options.selector_separator_newline && (x = !1, this.outdent(), this._output.add_new_line()), this.print_string(this._ch);
			else if (this._ch === ",") this.print_string(this._ch), this.eatWhitespace(!0), this._options.selector_separator_newline && (!n || x) && P === 0 && !R ? this._output.add_new_line() : this._output.space_before_token = !0;
			else if ((this._ch === ">" || this._ch === "+" || this._ch === "~") && !n && P === 0) this._options.space_around_combinator ? (this._output.space_before_token = !0, this.print_string(this._ch), this._output.space_before_token = !0) : (this.print_string(this._ch), this.eatWhitespace(), this._ch && r.test(this._ch) && (this._ch = ""));
			else if (this._ch === "]") this.print_string(this._ch);
			else if (this._ch === "[") this.preserveSingleSpace(g), this.print_string(this._ch);
			else if (this._ch === "=") this.eatWhitespace(), this.print_string("="), r.test(this._ch) && (this._ch = "");
			else if (this._ch === "!" && !this._input.lookBack("\\")) this._output.space_before_token = !0, this.print_string(this._ch);
			else {
				var M = t === "\"" || t === "'";
				this.preserveSingleSpace(M || g), this.print_string(this._ch), !this._output.just_added_newline() && this._input.peek() === `
` && c && this._output.add_new_line();
			}
			return this._output.get_code(A);
		}, v.exports.Beautifier = b;
	}), ct = C((T, v) => {
		var f = ft().Beautifier, h = H().Options;
		function _(e, i) {
			return new f(e, i).beautify();
		}
		v.exports = _, v.exports.defaultOptions = function() {
			return new h();
		};
	}), Z = C((T, v) => {
		var f = U().Options;
		function h(_) {
			f.call(this, _, "html"), this.templating.length === 1 && this.templating[0] === "auto" && (this.templating = [
				"django",
				"erb",
				"handlebars",
				"php"
			]), this.indent_inner_html = this._get_boolean("indent_inner_html"), this.indent_body_inner_html = this._get_boolean("indent_body_inner_html", !0), this.indent_head_inner_html = this._get_boolean("indent_head_inner_html", !0), this.indent_handlebars = this._get_boolean("indent_handlebars", !0), this.wrap_attributes = this._get_selection("wrap_attributes", [
				"auto",
				"force",
				"force-aligned",
				"force-expand-multiline",
				"aligned-multiple",
				"preserve",
				"preserve-aligned"
			]), this.wrap_attributes_min_attrs = this._get_number("wrap_attributes_min_attrs", 2), this.wrap_attributes_indent_size = this._get_number("wrap_attributes_indent_size", this.indent_size), this.extra_liners = this._get_array("extra_liners", [
				"head",
				"body",
				"/html"
			]), this.inline = this._get_array("inline", [
				"a",
				"abbr",
				"area",
				"audio",
				"b",
				"bdi",
				"bdo",
				"br",
				"button",
				"canvas",
				"cite",
				"code",
				"data",
				"datalist",
				"del",
				"dfn",
				"em",
				"embed",
				"i",
				"iframe",
				"img",
				"input",
				"ins",
				"kbd",
				"keygen",
				"label",
				"map",
				"mark",
				"math",
				"meter",
				"noscript",
				"object",
				"output",
				"progress",
				"q",
				"ruby",
				"s",
				"samp",
				"select",
				"small",
				"span",
				"strong",
				"sub",
				"sup",
				"svg",
				"template",
				"textarea",
				"time",
				"u",
				"var",
				"video",
				"wbr",
				"text",
				"acronym",
				"big",
				"strike",
				"tt"
			]), this.inline_custom_elements = this._get_boolean("inline_custom_elements", !0), this.void_elements = this._get_array("void_elements", [
				"area",
				"base",
				"br",
				"col",
				"embed",
				"hr",
				"img",
				"input",
				"keygen",
				"link",
				"menuitem",
				"meta",
				"param",
				"source",
				"track",
				"wbr",
				"!doctype",
				"?xml",
				"basefont",
				"isindex"
			]), this.unformatted = this._get_array("unformatted", []), this.content_unformatted = this._get_array("content_unformatted", ["pre", "textarea"]), this.unformatted_content_delimiter = this._get_characters("unformatted_content_delimiter"), this.indent_scripts = this._get_selection("indent_scripts", [
				"normal",
				"keep",
				"separate"
			]);
		}
		h.prototype = new f(), v.exports.Options = h;
	}), tt = C((T, v) => {
		var f = B().Tokenizer, h = B().TOKEN, _ = F().Directives, e = J().TemplatablePattern, i = j().Pattern, a = {
			TAG_OPEN: "TK_TAG_OPEN",
			TAG_CLOSE: "TK_TAG_CLOSE",
			CONTROL_FLOW_OPEN: "TK_CONTROL_FLOW_OPEN",
			CONTROL_FLOW_CLOSE: "TK_CONTROL_FLOW_CLOSE",
			ATTRIBUTE: "TK_ATTRIBUTE",
			EQUALS: "TK_EQUALS",
			VALUE: "TK_VALUE",
			COMMENT: "TK_COMMENT",
			TEXT: "TK_TEXT",
			UNKNOWN: "TK_UNKNOWN",
			START: h.START,
			RAW: h.RAW,
			EOF: h.EOF
		}, d = new _(/<\!--/, /-->/), r = function(u, O) {
			f.call(this, u, O), this._current_tag_name = "";
			var m = new e(this._input).read_options(this._options), b = new i(this._input);
			if (this.__patterns = {
				word: m.until(/[\n\r\t <]/),
				word_control_flow_close_excluded: m.until(/[\n\r\t <}]/),
				single_quote: m.until_after(/'/),
				double_quote: m.until_after(/"/),
				attribute: m.until(/[\n\r\t =>]|\/>/),
				element_name: m.until(/[\n\r\t >\/]/),
				angular_control_flow_start: b.matching(/\@[a-zA-Z]+[^({]*[({]/),
				handlebars_comment: b.starting_with(/{{!--/).until_after(/--}}/),
				handlebars: b.starting_with(/{{/).until_after(/}}/),
				handlebars_open: b.until(/[\n\r\t }]/),
				handlebars_raw_close: b.until(/}}/),
				comment: b.starting_with(/<!--/).until_after(/-->/),
				cdata: b.starting_with(/<!\[CDATA\[/).until_after(/]]>/),
				conditional_comment: b.starting_with(/<!\[/).until_after(/]>/),
				processing: b.starting_with(/<\?/).until_after(/\?>/)
			}, this._options.indent_handlebars && (this.__patterns.word = this.__patterns.word.exclude("handlebars"), this.__patterns.word_control_flow_close_excluded = this.__patterns.word_control_flow_close_excluded.exclude("handlebars")), this._unformatted_content_delimiter = null, this._options.unformatted_content_delimiter) {
				var y = this._input.get_literal_regexp(this._options.unformatted_content_delimiter);
				this.__patterns.unformatted_content_delimiter = b.matching(y).until_after(y);
			}
		};
		r.prototype = new f(), r.prototype._is_comment = function(u) {
			return !1;
		}, r.prototype._is_opening = function(u) {
			return u.type === a.TAG_OPEN || u.type === a.CONTROL_FLOW_OPEN;
		}, r.prototype._is_closing = function(u, O) {
			return u.type === a.TAG_CLOSE && O && ((u.text === ">" || u.text === "/>") && O.text[0] === "<" || u.text === "}}" && O.text[0] === "{" && O.text[1] === "{") || u.type === a.CONTROL_FLOW_CLOSE && u.text === "}" && O.text.endsWith("{");
		}, r.prototype._reset = function() {
			this._current_tag_name = "";
		}, r.prototype._get_next_token = function(u, O) {
			var m = null;
			this._readWhitespace();
			var b = this._input.peek();
			return b === null ? this._create_token(a.EOF, "") : (m = m || this._read_open_handlebars(b, O), m = m || this._read_attribute(b, u, O), m = m || this._read_close(b, O), m = m || this._read_script_and_style(b, u), m = m || this._read_control_flows(b, O), m = m || this._read_raw_content(b, u, O), m = m || this._read_content_word(b, O), m = m || this._read_comment_or_cdata(b), m = m || this._read_processing(b), m = m || this._read_open(b, O), m = m || this._create_token(a.UNKNOWN, this._input.next()), m);
		}, r.prototype._read_comment_or_cdata = function(u) {
			var O = null, m = null, b = null;
			return u === "<" && (this._input.peek(1) === "!" && (m = this.__patterns.comment.read(), m ? (b = d.get_directives(m), b && b.ignore === "start" && (m += d.readIgnored(this._input))) : m = this.__patterns.cdata.read()), m && (O = this._create_token(a.COMMENT, m), O.directives = b)), O;
		}, r.prototype._read_processing = function(u) {
			var O = null, m = null, b = null;
			if (u === "<") {
				var y = this._input.peek(1);
				(y === "!" || y === "?") && (m = this.__patterns.conditional_comment.read(), m = m || this.__patterns.processing.read()), m && (O = this._create_token(a.COMMENT, m), O.directives = b);
			}
			return O;
		}, r.prototype._read_open = function(u, O) {
			var m = null, b = null;
			return (!O || O.type === a.CONTROL_FLOW_OPEN) && u === "<" && (m = this._input.next(), this._input.peek() === "/" && (m += this._input.next()), m += this.__patterns.element_name.read(), b = this._create_token(a.TAG_OPEN, m)), b;
		}, r.prototype._read_open_handlebars = function(u, O) {
			var m = null, b = null;
			return (!O || O.type === a.CONTROL_FLOW_OPEN) && (this._options.templating.includes("angular") || this._options.indent_handlebars) && u === "{" && this._input.peek(1) === "{" && (this._options.indent_handlebars && this._input.peek(2) === "!" ? (m = this.__patterns.handlebars_comment.read(), m = m || this.__patterns.handlebars.read(), b = this._create_token(a.COMMENT, m)) : (m = this.__patterns.handlebars_open.read(), b = this._create_token(a.TAG_OPEN, m))), b;
		}, r.prototype._read_control_flows = function(u, O) {
			var m = "", b = null;
			if (!this._options.templating.includes("angular")) return b;
			if (u === "@") {
				if (m = this.__patterns.angular_control_flow_start.read(), m === "") return b;
				for (var y = m.endsWith("(") ? 1 : 0, A = 0; !(m.endsWith("{") && y === A);) {
					var S = this._input.next();
					if (S === null) break;
					S === "(" ? y++ : S === ")" && A++, m += S;
				}
				b = this._create_token(a.CONTROL_FLOW_OPEN, m);
			} else u === "}" && O && O.type === a.CONTROL_FLOW_OPEN && (m = this._input.next(), b = this._create_token(a.CONTROL_FLOW_CLOSE, m));
			return b;
		}, r.prototype._read_close = function(u, O) {
			var m = null, b = null;
			return O && O.type === a.TAG_OPEN && (O.text[0] === "<" && (u === ">" || u === "/" && this._input.peek(1) === ">") ? (m = this._input.next(), u === "/" && (m += this._input.next()), b = this._create_token(a.TAG_CLOSE, m)) : O.text[0] === "{" && u === "}" && this._input.peek(1) === "}" && (this._input.next(), this._input.next(), b = this._create_token(a.TAG_CLOSE, "}}"))), b;
		}, r.prototype._read_attribute = function(u, O, m) {
			var b = null, y = "";
			if (m && m.text[0] === "<") if (u === "=") b = this._create_token(a.EQUALS, this._input.next());
			else if (u === "\"" || u === "'") {
				var A = this._input.next();
				u === "\"" ? A += this.__patterns.double_quote.read() : A += this.__patterns.single_quote.read(), b = this._create_token(a.VALUE, A);
			} else y = this.__patterns.attribute.read(), y && (O.type === a.EQUALS ? b = this._create_token(a.VALUE, y) : b = this._create_token(a.ATTRIBUTE, y));
			return b;
		}, r.prototype._is_content_unformatted = function(u) {
			return this._options.void_elements.indexOf(u) === -1 && (this._options.content_unformatted.indexOf(u) !== -1 || this._options.unformatted.indexOf(u) !== -1);
		}, r.prototype._read_raw_content = function(u, O, m) {
			var b = "";
			if (m && m.text[0] === "{") b = this.__patterns.handlebars_raw_close.read();
			else if (O.type === a.TAG_CLOSE && O.opened.text[0] === "<" && O.text[0] !== "/") {
				var y = O.opened.text.substr(1).toLowerCase();
				this._is_content_unformatted(y) && (b = this._input.readUntil(new RegExp("</" + y + "[\\n\\r\\t ]*?>", "ig")));
			}
			return b ? this._create_token(a.TEXT, b) : null;
		}, r.prototype._read_script_and_style = function(u, O) {
			if (O.type === a.TAG_CLOSE && O.opened.text[0] === "<" && O.text[0] !== "/") {
				var m = O.opened.text.substr(1).toLowerCase();
				if (m === "script" || m === "style") {
					var b = this._read_comment_or_cdata(u);
					if (b) return b.type = a.TEXT, b;
					var y = this._input.readUntil(new RegExp("</" + m + "[\\n\\r\\t ]*?>", "ig"));
					if (y) return this._create_token(a.TEXT, y);
				}
			}
			return null;
		}, r.prototype._read_content_word = function(u, O) {
			var m = "";
			return this._options.unformatted_content_delimiter && u === this._options.unformatted_content_delimiter[0] && (m = this.__patterns.unformatted_content_delimiter.read()), m || (m = O && O.type === a.CONTROL_FLOW_OPEN ? this.__patterns.word_control_flow_close_excluded.read() : this.__patterns.word.read()), m ? this._create_token(a.TEXT, m) : null;
		}, v.exports.Tokenizer = r, v.exports.TOKEN = a;
	}), dt = C((T, v) => {
		var f = Z().Options, h = K().Output, _ = tt().Tokenizer, e = tt().TOKEN, i = /\r\n|[\r\n]/, a = /\r\n|[\r\n]/g, d = function(s, n) {
			this.indent_level = 0, this.alignment_size = 0, this.max_preserve_newlines = s.max_preserve_newlines, this.preserve_newlines = s.preserve_newlines, this._output = new h(s, n);
		};
		d.prototype.current_line_has_match = function(s) {
			return this._output.current_line.has_match(s);
		}, d.prototype.set_space_before_token = function(s, n) {
			this._output.space_before_token = s, this._output.non_breaking_space = n;
		}, d.prototype.set_wrap_point = function() {
			this._output.set_indent(this.indent_level, this.alignment_size), this._output.set_wrap_point();
		}, d.prototype.add_raw_token = function(s) {
			this._output.add_raw_token(s);
		}, d.prototype.print_preserved_newlines = function(s) {
			var n = 0;
			s.type !== e.TEXT && s.previous.type !== e.TEXT && (n = s.newlines ? 1 : 0), this.preserve_newlines && (n = s.newlines < this.max_preserve_newlines + 1 ? s.newlines : this.max_preserve_newlines + 1);
			for (var l = 0; l < n; l++) this.print_newline(l > 0);
			return n !== 0;
		}, d.prototype.traverse_whitespace = function(s) {
			return s.whitespace_before || s.newlines ? (this.print_preserved_newlines(s) || (this._output.space_before_token = !0), !0) : !1;
		}, d.prototype.previous_token_wrapped = function() {
			return this._output.previous_token_wrapped;
		}, d.prototype.print_newline = function(s) {
			this._output.add_new_line(s);
		}, d.prototype.print_token = function(s) {
			s.text && (this._output.set_indent(this.indent_level, this.alignment_size), this._output.add_token(s.text));
		}, d.prototype.indent = function() {
			this.indent_level++;
		}, d.prototype.deindent = function() {
			this.indent_level > 0 && (this.indent_level--, this._output.set_indent(this.indent_level, this.alignment_size));
		}, d.prototype.get_full_indent = function(s) {
			return s = this.indent_level + (s || 0), s < 1 ? "" : this._output.get_indent_string(s);
		};
		var r = function(s) {
			for (var n = null, l = s.next; l.type !== e.EOF && s.closed !== l;) {
				if (l.type === e.ATTRIBUTE && l.text === "type") {
					l.next && l.next.type === e.EQUALS && l.next.next && l.next.next.type === e.VALUE && (n = l.next.next.text);
					break;
				}
				l = l.next;
			}
			return n;
		}, u = function(s, n) {
			var l = null, R = null;
			return n.closed ? (s === "script" ? l = "text/javascript" : s === "style" && (l = "text/css"), l = r(n) || l, l.search("text/css") > -1 ? R = "css" : l.search(/module|importmap|((text|application|dojo)\/(x-)?(javascript|ecmascript|jscript|livescript|(ld\+)?json|method|aspect))/) > -1 ? R = "javascript" : l.search(/(text|application|dojo)\/(x-)?(html)/) > -1 ? R = "html" : l.search(/test\/null/) > -1 && (R = "null"), R) : null;
		};
		function O(s, n) {
			return n.indexOf(s) !== -1;
		}
		function m(s, n, l) {
			this.parent = s || null, this.tag = n ? n.tag_name : "", this.indent_level = l || 0, this.parser_token = n || null;
		}
		function b(s) {
			this._printer = s, this._current_frame = null;
		}
		b.prototype.get_parser_token = function() {
			return this._current_frame ? this._current_frame.parser_token : null;
		}, b.prototype.record_tag = function(s) {
			var n = new m(this._current_frame, s, this._printer.indent_level);
			this._current_frame = n;
		}, b.prototype._try_pop_frame = function(s) {
			var n = null;
			return s && (n = s.parser_token, this._printer.indent_level = s.indent_level, this._current_frame = s.parent), n;
		}, b.prototype._get_frame = function(s, n) {
			for (var l = this._current_frame; l && s.indexOf(l.tag) === -1;) {
				if (n && n.indexOf(l.tag) !== -1) {
					l = null;
					break;
				}
				l = l.parent;
			}
			return l;
		}, b.prototype.try_pop = function(s, n) {
			var l = this._get_frame([s], n);
			return this._try_pop_frame(l);
		}, b.prototype.indent_to_tag = function(s) {
			var n = this._get_frame(s);
			n && (this._printer.indent_level = n.indent_level);
		};
		function y(s, n, l, R) {
			this._source_text = s || "", n = n || {}, this._js_beautify = l, this._css_beautify = R, this._tag_stack = null;
			var x = new f(n, "html");
			this._options = x, this._is_wrap_attributes_force = this._options.wrap_attributes.substr(0, 5) === "force", this._is_wrap_attributes_force_expand_multiline = this._options.wrap_attributes === "force-expand-multiline", this._is_wrap_attributes_force_aligned = this._options.wrap_attributes === "force-aligned", this._is_wrap_attributes_aligned_multiple = this._options.wrap_attributes === "aligned-multiple", this._is_wrap_attributes_preserve = this._options.wrap_attributes.substr(0, 8) === "preserve", this._is_wrap_attributes_preserve_aligned = this._options.wrap_attributes === "preserve-aligned";
		}
		y.prototype.beautify = function() {
			if (this._options.disabled) return this._source_text;
			var s = this._source_text, n = this._options.eol;
			this._options.eol === "auto" && (n = `
`, s && i.test(s) && (n = s.match(i)[0])), s = s.replace(a, `
`);
			var l = s.match(/^[\t ]*/)[0], R = {
				text: "",
				type: ""
			}, x = new A(this._options), k = new d(this._options, l), c = new _(s, this._options).tokenize();
			this._tag_stack = new b(k);
			for (var p = null, g = c.next(); g.type !== e.EOF;) g.type === e.TAG_OPEN || g.type === e.COMMENT ? (p = this._handle_tag_open(k, g, x, R, c), x = p) : g.type === e.ATTRIBUTE || g.type === e.EQUALS || g.type === e.VALUE || g.type === e.TEXT && !x.tag_complete ? p = this._handle_inside_tag(k, g, x, R) : g.type === e.TAG_CLOSE ? p = this._handle_tag_close(k, g, x) : g.type === e.TEXT ? p = this._handle_text(k, g, x) : g.type === e.CONTROL_FLOW_OPEN ? p = this._handle_control_flow_open(k, g) : g.type === e.CONTROL_FLOW_CLOSE ? p = this._handle_control_flow_close(k, g) : k.add_raw_token(g), R = p, g = c.next();
			return k._output.get_code(n);
		}, y.prototype._handle_control_flow_open = function(s, n) {
			var l = {
				text: n.text,
				type: n.type
			};
			return s.set_space_before_token(n.newlines || n.whitespace_before !== "", !0), n.newlines ? s.print_preserved_newlines(n) : s.set_space_before_token(n.newlines || n.whitespace_before !== "", !0), s.print_token(n), s.indent(), l;
		}, y.prototype._handle_control_flow_close = function(s, n) {
			var l = {
				text: n.text,
				type: n.type
			};
			return s.deindent(), n.newlines ? s.print_preserved_newlines(n) : s.set_space_before_token(n.newlines || n.whitespace_before !== "", !0), s.print_token(n), l;
		}, y.prototype._handle_tag_close = function(s, n, l) {
			var R = {
				text: n.text,
				type: n.type
			};
			return s.alignment_size = 0, l.tag_complete = !0, s.set_space_before_token(n.newlines || n.whitespace_before !== "", !0), l.is_unformatted ? s.add_raw_token(n) : (l.tag_start_char === "<" && (s.set_space_before_token(n.text[0] === "/", !0), this._is_wrap_attributes_force_expand_multiline && l.has_wrapped_attrs && s.print_newline(!1)), s.print_token(n)), l.indent_content && !(l.is_unformatted || l.is_content_unformatted) && (s.indent(), l.indent_content = !1), !l.is_inline_element && !(l.is_unformatted || l.is_content_unformatted) && s.set_wrap_point(), R;
		}, y.prototype._handle_inside_tag = function(s, n, l, R) {
			var x = l.has_wrapped_attrs, k = {
				text: n.text,
				type: n.type
			};
			return s.set_space_before_token(n.newlines || n.whitespace_before !== "", !0), l.is_unformatted ? s.add_raw_token(n) : l.tag_start_char === "{" && n.type === e.TEXT ? s.print_preserved_newlines(n) ? (n.newlines = 0, s.add_raw_token(n)) : s.print_token(n) : (n.type === e.ATTRIBUTE ? s.set_space_before_token(!0) : (n.type === e.EQUALS || n.type === e.VALUE && n.previous.type === e.EQUALS) && s.set_space_before_token(!1), n.type === e.ATTRIBUTE && l.tag_start_char === "<" && ((this._is_wrap_attributes_preserve || this._is_wrap_attributes_preserve_aligned) && (s.traverse_whitespace(n), x = x || n.newlines !== 0), this._is_wrap_attributes_force && l.attr_count >= this._options.wrap_attributes_min_attrs && (R.type !== e.TAG_OPEN || this._is_wrap_attributes_force_expand_multiline) && (s.print_newline(!1), x = !0)), s.print_token(n), x = x || s.previous_token_wrapped(), l.has_wrapped_attrs = x), k;
		}, y.prototype._handle_text = function(s, n, l) {
			var R = {
				text: n.text,
				type: "TK_CONTENT"
			};
			return l.custom_beautifier_name ? this._print_custom_beatifier_text(s, n, l) : l.is_unformatted || l.is_content_unformatted ? s.add_raw_token(n) : (s.traverse_whitespace(n), s.print_token(n)), R;
		}, y.prototype._print_custom_beatifier_text = function(s, n, l) {
			var R = this;
			if (n.text !== "") {
				var x = n.text, k, c = 1, p = "", g = "";
				l.custom_beautifier_name === "javascript" && typeof this._js_beautify == "function" ? k = this._js_beautify : l.custom_beautifier_name === "css" && typeof this._css_beautify == "function" ? k = this._css_beautify : l.custom_beautifier_name === "html" && (k = function(L, I) {
					return new y(L, I, R._js_beautify, R._css_beautify).beautify();
				}), this._options.indent_scripts === "keep" ? c = 0 : this._options.indent_scripts === "separate" && (c = -s.indent_level);
				var t = s.get_full_indent(c);
				if (x = x.replace(/\n[ \t]*$/, ""), l.custom_beautifier_name !== "html" && x[0] === "<" && x.match(/^(<!--|<!\[CDATA\[)/)) {
					var o = /^(<!--[^\n]*|<!\[CDATA\[)(\n?)([ \t\n]*)([\s\S]*)(-->|]]>)$/.exec(x);
					if (!o) {
						s.add_raw_token(n);
						return;
					}
					p = t + o[1] + `
`, x = o[4], o[5] && (g = t + o[5]), x = x.replace(/\n[ \t]*$/, ""), (o[2] || o[3].indexOf(`
`) !== -1) && (o = o[3].match(/[ \t]+$/), o && (n.whitespace_before = o[0]));
				}
				if (x) if (k) {
					var w = function() {
						this.eol = `
`;
					};
					w.prototype = this._options.raw_options;
					var E = new w();
					x = k(t + x, E);
				} else {
					var N = n.whitespace_before;
					N && (x = x.replace(new RegExp(`
(` + N + ")?", "g"), `
`)), x = t + x.replace(/\n/g, `
` + t);
				}
				p && (x ? x = p + x + `
` + g : x = p + g), s.print_newline(!1), x && (n.text = x, n.whitespace_before = "", n.newlines = 0, s.add_raw_token(n), s.print_newline(!0));
			}
		}, y.prototype._handle_tag_open = function(s, n, l, R, x) {
			var k = this._get_tag_open_token(n);
			if ((l.is_unformatted || l.is_content_unformatted) && !l.is_empty_element && n.type === e.TAG_OPEN && !k.is_start_tag ? (s.add_raw_token(n), k.start_tag_token = this._tag_stack.try_pop(k.tag_name)) : (s.traverse_whitespace(n), this._set_tag_position(s, n, k, l, R), k.is_inline_element || s.set_wrap_point(), s.print_token(n)), k.is_start_tag && this._is_wrap_attributes_force) {
				var c = 0, p;
				do
					p = x.peek(c), p.type === e.ATTRIBUTE && (k.attr_count += 1), c += 1;
				while (p.type !== e.EOF && p.type !== e.TAG_CLOSE);
			}
			return (this._is_wrap_attributes_force_aligned || this._is_wrap_attributes_aligned_multiple || this._is_wrap_attributes_preserve_aligned) && (k.alignment_size = n.text.length + 1), !k.tag_complete && !k.is_unformatted && (s.alignment_size = k.alignment_size), k;
		};
		var A = function(s, n, l) {
			if (this.parent = n || null, this.text = "", this.type = "TK_TAG_OPEN", this.tag_name = "", this.is_inline_element = !1, this.is_unformatted = !1, this.is_content_unformatted = !1, this.is_empty_element = !1, this.is_start_tag = !1, this.is_end_tag = !1, this.indent_content = !1, this.multiline_content = !1, this.custom_beautifier_name = null, this.start_tag_token = null, this.attr_count = 0, this.has_wrapped_attrs = !1, this.alignment_size = 0, this.tag_complete = !1, this.tag_start_char = "", this.tag_check = "", !l) this.tag_complete = !0;
			else {
				var R;
				this.tag_start_char = l.text[0], this.text = l.text, this.tag_start_char === "<" ? (R = l.text.match(/^<([^\s>]*)/), this.tag_check = R ? R[1] : "") : (R = l.text.match(/^{{~?(?:[\^]|#\*?)?([^\s}]+)/), this.tag_check = R ? R[1] : "", (l.text.startsWith("{{#>") || l.text.startsWith("{{~#>")) && this.tag_check[0] === ">" && (this.tag_check === ">" && l.next !== null ? this.tag_check = l.next.text.split(" ")[0] : this.tag_check = l.text.split(">")[1])), this.tag_check = this.tag_check.toLowerCase(), l.type === e.COMMENT && (this.tag_complete = !0), this.is_start_tag = this.tag_check.charAt(0) !== "/", this.tag_name = this.is_start_tag ? this.tag_check : this.tag_check.substr(1), this.is_end_tag = !this.is_start_tag || l.closed && l.closed.text === "/>";
				var x = 2;
				this.tag_start_char === "{" && this.text.length >= 3 && this.text.charAt(2) === "~" && (x = 3), this.is_end_tag = this.is_end_tag || this.tag_start_char === "{" && (!s.indent_handlebars || this.text.length < 3 || /[^#\^]/.test(this.text.charAt(x)));
			}
		};
		y.prototype._get_tag_open_token = function(s) {
			var n = new A(this._options, this._tag_stack.get_parser_token(), s);
			return n.alignment_size = this._options.wrap_attributes_indent_size, n.is_end_tag = n.is_end_tag || O(n.tag_check, this._options.void_elements), n.is_empty_element = n.tag_complete || n.is_start_tag && n.is_end_tag, n.is_unformatted = !n.tag_complete && O(n.tag_check, this._options.unformatted), n.is_content_unformatted = !n.is_empty_element && O(n.tag_check, this._options.content_unformatted), n.is_inline_element = O(n.tag_name, this._options.inline) || this._options.inline_custom_elements && n.tag_name.includes("-") || n.tag_start_char === "{", n;
		}, y.prototype._set_tag_position = function(s, n, l, R, x) {
			if (l.is_empty_element || (l.is_end_tag ? l.start_tag_token = this._tag_stack.try_pop(l.tag_name) : (this._do_optional_end_element(l) && (l.is_inline_element || s.print_newline(!1)), this._tag_stack.record_tag(l), (l.tag_name === "script" || l.tag_name === "style") && !(l.is_unformatted || l.is_content_unformatted) && (l.custom_beautifier_name = u(l.tag_check, n)))), O(l.tag_check, this._options.extra_liners) && (s.print_newline(!1), s._output.just_added_blankline() || s.print_newline(!0)), l.is_empty_element) l.tag_start_char === "{" && l.tag_check === "else" && (this._tag_stack.indent_to_tag([
				"if",
				"unless",
				"each"
			]), l.indent_content = !0, s.current_line_has_match(/{{#if/) || s.print_newline(!1)), l.tag_name === "!--" && x.type === e.TAG_CLOSE && R.is_end_tag && l.text.indexOf(`
`) === -1 || (l.is_inline_element || l.is_unformatted || s.print_newline(!1), this._calcluate_parent_multiline(s, l));
			else if (l.is_end_tag) {
				var k = !1;
				k = l.start_tag_token && l.start_tag_token.multiline_content, k = k || !l.is_inline_element && !(R.is_inline_element || R.is_unformatted) && !(x.type === e.TAG_CLOSE && l.start_tag_token === R) && x.type !== "TK_CONTENT", (l.is_content_unformatted || l.is_unformatted) && (k = !1), k && s.print_newline(!1);
			} else l.indent_content = !l.custom_beautifier_name, l.tag_start_char === "<" && (l.tag_name === "html" ? l.indent_content = this._options.indent_inner_html : l.tag_name === "head" ? l.indent_content = this._options.indent_head_inner_html : l.tag_name === "body" && (l.indent_content = this._options.indent_body_inner_html)), !(l.is_inline_element || l.is_unformatted) && (x.type !== "TK_CONTENT" || l.is_content_unformatted) && s.print_newline(!1), this._calcluate_parent_multiline(s, l);
		}, y.prototype._calcluate_parent_multiline = function(s, n) {
			n.parent && s._output.just_added_newline() && !((n.is_inline_element || n.is_unformatted) && n.parent.is_inline_element) && (n.parent.multiline_content = !0);
		};
		var S = [
			"address",
			"article",
			"aside",
			"blockquote",
			"details",
			"div",
			"dl",
			"fieldset",
			"figcaption",
			"figure",
			"footer",
			"form",
			"h1",
			"h2",
			"h3",
			"h4",
			"h5",
			"h6",
			"header",
			"hr",
			"main",
			"menu",
			"nav",
			"ol",
			"p",
			"pre",
			"section",
			"table",
			"ul"
		], P = [
			"a",
			"audio",
			"del",
			"ins",
			"map",
			"noscript",
			"video"
		];
		y.prototype._do_optional_end_element = function(s) {
			var n = null;
			if (!(s.is_empty_element || !s.is_start_tag || !s.parent)) {
				if (s.tag_name === "body") n = n || this._tag_stack.try_pop("head");
				else if (s.tag_name === "li") n = n || this._tag_stack.try_pop("li", [
					"ol",
					"ul",
					"menu"
				]);
				else if (s.tag_name === "dd" || s.tag_name === "dt") n = n || this._tag_stack.try_pop("dt", ["dl"]), n = n || this._tag_stack.try_pop("dd", ["dl"]);
				else if (s.parent.tag_name === "p" && S.indexOf(s.tag_name) !== -1) {
					var l = s.parent.parent;
					(!l || P.indexOf(l.tag_name) === -1) && (n = n || this._tag_stack.try_pop("p"));
				} else s.tag_name === "rp" || s.tag_name === "rt" ? (n = n || this._tag_stack.try_pop("rt", ["ruby", "rtc"]), n = n || this._tag_stack.try_pop("rp", ["ruby", "rtc"])) : s.tag_name === "optgroup" ? n = n || this._tag_stack.try_pop("optgroup", ["select"]) : s.tag_name === "option" ? n = n || this._tag_stack.try_pop("option", [
					"select",
					"datalist",
					"optgroup"
				]) : s.tag_name === "colgroup" ? n = n || this._tag_stack.try_pop("caption", ["table"]) : s.tag_name === "thead" ? (n = n || this._tag_stack.try_pop("caption", ["table"]), n = n || this._tag_stack.try_pop("colgroup", ["table"])) : s.tag_name === "tbody" || s.tag_name === "tfoot" ? (n = n || this._tag_stack.try_pop("caption", ["table"]), n = n || this._tag_stack.try_pop("colgroup", ["table"]), n = n || this._tag_stack.try_pop("thead", ["table"]), n = n || this._tag_stack.try_pop("tbody", ["table"])) : s.tag_name === "tr" ? (n = n || this._tag_stack.try_pop("caption", ["table"]), n = n || this._tag_stack.try_pop("colgroup", ["table"]), n = n || this._tag_stack.try_pop("tr", [
					"table",
					"thead",
					"tbody",
					"tfoot"
				])) : (s.tag_name === "th" || s.tag_name === "td") && (n = n || this._tag_stack.try_pop("td", [
					"table",
					"thead",
					"tbody",
					"tfoot",
					"tr"
				]), n = n || this._tag_stack.try_pop("th", [
					"table",
					"thead",
					"tbody",
					"tfoot",
					"tr"
				]));
				return s.parent = this._tag_stack.get_parser_token(), n;
			}
		}, v.exports.Beautifier = y;
	}), gt = C((T, v) => {
		var f = dt().Beautifier, h = Z().Options;
		function _(e, i, a, d) {
			return new f(e, i, a, d).beautify();
		}
		v.exports = _, v.exports.defaultOptions = function() {
			return new h();
		};
	}), mt = C((T, v) => {
		var f = pt(), h = ct(), _ = gt();
		function e(i, a, d, r) {
			return d = d || f, r = r || h, _(i, a, d, r);
		}
		e.defaultOptions = _.defaultOptions, v.exports.js = f, v.exports.css = h, v.exports.html = e;
	}), X = ut(C((T, v) => {
		function f(h, _, e) {
			var i = function(a, d) {
				return h.js_beautify(a, d);
			};
			return i.js = h.js_beautify, i.css = _.css_beautify, i.html = e.html_beautify, i.js_beautify = h.js_beautify, i.css_beautify = _.css_beautify, i.html_beautify = e.html_beautify, i;
		}
		typeof define == "function" && define.amd ? define([
			"./lib/beautify",
			"./lib/beautify-css",
			"./lib/beautify-html"
		], function(h, _, e) {
			return f(h, _, e);
		}) : function(h) {
			var _ = mt();
			_.js_beautify = _.js, _.css_beautify = _.css, _.html_beautify = _.html, h.exports = f(_, _, _);
		}(v);
	})(), 1);
	function yt(T) {
		try {
			return JSON.stringify(JSON.parse(T), null, 2) + `
`;
		} catch {
			return T;
		}
	}
	function vt(T) {
		const v = T.replace(/\r\n/g, `
`).split(`
`), f = [];
		let h = 0;
		const _ = "    ";
		for (let e = 0; e < v.length; e++) {
			const i = v[e].trim();
			if (!i) {
				f.length > 0 && f[f.length - 1] !== "" && f.push("");
				continue;
			}
			/^(elif|else|except|finally)\b/.test(i) && (h = Math.max(0, h - 1));
			const a = i.replace(/,([^\s"')\]}])/g, ", $1"), d = _.repeat(h) + a;
			f.push(d), i.endsWith(":") && !i.startsWith("#") && h++;
		}
		return f.join(`
`).replace(/\n{3,}/g, `

`).trimEnd() + `
`;
	}
	function wt(T) {
		const v = [
			"SELECT",
			"FROM",
			"WHERE",
			"AND",
			"OR",
			"NOT",
			"IN",
			"IS",
			"NULL",
			"LIKE",
			"INNER JOIN",
			"LEFT JOIN",
			"RIGHT JOIN",
			"CROSS JOIN",
			"JOIN",
			"ON",
			"GROUP BY",
			"ORDER BY",
			"HAVING",
			"LIMIT",
			"OFFSET",
			"INSERT INTO",
			"VALUES",
			"UPDATE",
			"SET",
			"DELETE FROM",
			"CREATE TABLE",
			"DROP TABLE",
			"ALTER TABLE",
			"PRIMARY KEY",
			"FOREIGN KEY",
			"REFERENCES",
			"DEFAULT",
			"CHECK",
			"UNIQUE",
			"BEGIN TRANSACTION",
			"COMMIT",
			"ROLLBACK",
			"AS",
			"DISTINCT",
			"UNION ALL",
			"UNION",
			"CASE",
			"WHEN",
			"THEN",
			"ELSE",
			"END",
			"PRAGMA",
			"IF NOT EXISTS",
			"IF EXISTS"
		];
		let f = T.replace(/\r\n/g, `
`);
		v.forEach((e) => {
			const i = new RegExp(`\\b${e}\\b`, "gi");
			f = f.replace(i, e);
		});
		const h = f.split(`
`), _ = [];
		for (let e = 0; e < h.length; e++) {
			const i = h[e].trim();
			if (!i) {
				_.length > 0 && _[_.length - 1] !== "" && _.push("");
				continue;
			}
			/^(AND|OR|ON|THEN|ELSE)\b/i.test(i) ? _.push("  " + i) : _.push(i);
		}
		return _.join(`
`).trimEnd() + `
`;
	}
	self.onmessage = (T) => {
		const { id: v, code: f, language: h } = T.data, _ = (h || "").toLowerCase();
		let e = f;
		try {
			_ === "python" || _ === "py" ? e = vt(f) : _ === "sql" || _ === "sqlite" ? e = wt(f) : _ === "json" ? e = yt(f) : _ === "javascript" || _ === "typescript" || _ === "js" || _ === "ts" ? e = X.default.js(f, {
				indent_size: 2,
				space_in_empty_paren: !0,
				preserve_newlines: !0,
				max_preserve_newlines: 2
			}) : _ === "html" || _ === "xml" ? e = X.default.html(f, {
				indent_size: 2,
				wrap_line_length: 120,
				end_with_newline: !0
			}) : _ === "css" || _ === "scss" || _ === "less" ? e = X.default.css(f, {
				indent_size: 2,
				end_with_newline: !0
			}) : e = f.split(`
`).map((i) => i.trimEnd()).join(`
`).trimEnd() + `
`;
		} catch {
			e = f;
		}
		self.postMessage({
			id: v,
			code: e
		});
	};
})();
