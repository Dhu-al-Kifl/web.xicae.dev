var ei = Object.defineProperty, di = (t, e) => {
	let i = {};
	for (var s in t) ei(i, s, {
		get: t[s],
		enumerable: !0
	});
	return e || ei(i, Symbol.toStringTag, { value: "Module" }), i;
};
const Ue = Math.pow(2, 32), V = Math.pow(2, 32) - 1, Fs = 131072;
var xt = class ci extends ArrayBuffer {
	constructor(e) {
		super(e), this.fileStart = 0, this.usedBytes = 0;
	}
	static fromArrayBuffer(e, i) {
		const s = new ci(e.byteLength);
		return new Uint8Array(s).set(new Uint8Array(e)), s.fileStart = i, s;
	}
}, Q = class C {
	static {
		this.ENDIANNESS = new Int8Array(new Int16Array([1]).buffer)[0] > 0 ? 2 : 1;
	}
	constructor(e, i, s) {
		this.bitModeDepth = 0, this.bitOffset = 0, this._byteLength = 0, this.failurePosition = 0, this._dynamicSize = 1, this._byteOffset = i || 0, e instanceof ArrayBuffer ? this.buffer = xt.fromArrayBuffer(e, 0) : e instanceof DataView ? (this.dataView = e, i && (this._byteOffset += i)) : this.buffer = new xt(e || 0), this.position = 0, this.endianness = s || 1;
	}
	getPosition() {
		return this.position;
	}
	_realloc(e) {
		if (!this._dynamicSize) return;
		const i = this._byteOffset + this.position + e;
		let s = this._buffer.byteLength;
		if (i <= s) {
			i > this._byteLength && (this._byteLength = i);
			return;
		}
		for (s < 1 && (s = 1); i > s;) s *= 2;
		const r = new xt(s), n = new Uint8Array(this._buffer);
		new Uint8Array(r, 0, n.length).set(n), this.buffer = r, this._byteLength = i;
	}
	_trimAlloc() {
		if (this._byteLength === this._buffer.byteLength) return;
		const e = new xt(this._byteLength), i = new Uint8Array(e), s = new Uint8Array(this._buffer, 0, i.length);
		i.set(s), this.buffer = e;
	}
	get byteLength() {
		return this._byteLength - this._byteOffset;
	}
	get buffer() {
		return this._trimAlloc(), this._buffer;
	}
	set buffer(e) {
		this._buffer = e, this._dataView = new DataView(e, this._byteOffset), this._byteLength = e.byteLength;
	}
	get byteOffset() {
		return this._byteOffset;
	}
	set byteOffset(e) {
		this._byteOffset = e, this._dataView = new DataView(this._buffer, this._byteOffset), this._byteLength = this._buffer.byteLength;
	}
	get dataView() {
		return this._dataView;
	}
	set dataView(e) {
		this._byteOffset = e.byteOffset, this._buffer = xt.fromArrayBuffer(e.buffer, 0), this._dataView = new DataView(this._buffer, this._byteOffset), this._byteLength = this._byteOffset + e.byteLength;
	}
	seek(e) {
		this.assertByteAligned("seek");
		const i = Math.max(0, Math.min(this.byteLength, e));
		this.position = isNaN(i) || !isFinite(i) ? 0 : i;
	}
	isEof() {
		return this.position >= this._byteLength;
	}
	enterBitMode() {
		this.bitModeDepth++;
	}
	exitBitMode(e = !0) {
		if (this.bitModeDepth === 0) throw new Error("DataStream.exitBitMode: Not in bit mode.");
		let i = 0;
		if (this.bitModeDepth === 1 && this.bitOffset !== 0 && (i = this.readBits(8 - this.bitOffset)), this.bitModeDepth--, e && i !== 0) throw new Error("DataStream.exitBitMode: Padding bits were not all set to zero.");
	}
	get inBitMode() {
		return this.bitModeDepth > 0;
	}
	isByteAligned() {
		return this.bitOffset % 8 === 0;
	}
	skipBits(e) {
		this.#e("skipBits", e), this.readBits(e);
	}
	readBits(e) {
		this.#e("readBits", e);
		let i = 0, s = e;
		for (; s > 0;) {
			const r = Math.min(8 - this.bitOffset, s), n = this._dataView.getUint8(this.position) >> 8 - this.bitOffset - r & (1 << r) - 1;
			i = i * (1 << r) + n, s -= r, this.#i(r);
		}
		return i;
	}
	peekBits(e) {
		const i = this.position, s = this.bitOffset;
		try {
			return this.readBits(e);
		} finally {
			this.position = i, this.bitOffset = s;
		}
	}
	readFlag() {
		return this.readBits(1) === 1;
	}
	writeBits(e, i) {
		this.#e("writeBits", i);
		let s = i;
		for (; s > 0;) {
			this.bitOffset === 0 && (this._realloc(1), this._dataView.setUint8(this.position, 0));
			const r = Math.min(8 - this.bitOffset, s);
			s -= r;
			const n = Math.floor(e / 2 ** s) & (1 << r) - 1, a = this._dataView.getUint8(this.position);
			this._dataView.setUint8(this.position, a | n << 8 - this.bitOffset - r), this.#i(r);
		}
	}
	writeFlag(e) {
		this.writeBits(e ? 1 : 0, 1);
	}
	#e(e, i) {
		if (this.bitModeDepth === 0) throw new Error(`DataStream.${e}: Not in bit mode, call enterBitMode() first.`);
		if (i !== void 0 && (!Number.isInteger(i) || i < 0 || i > 32)) throw new Error(`DataStream.${e}: Unsupported number of bits.`);
	}
	#i(e) {
		this.bitOffset += e, this.bitOffset === 8 && (this.position++, this.bitOffset = 0);
	}
	#t(e, i) {
		if ((i ?? this.endianness) === 2) throw new Error(`DataStream.${e}: Little-endian is not supported when not byte aligned.`);
	}
	assertByteAligned(e) {
		if (this.bitOffset !== 0) throw new Error(`DataStream.${e}: Not byte aligned.`);
	}
	#s(e) {
		return Array.isArray(e) && e.length === 3 && e[0] === "[]";
	}
	mapUint8Array(e) {
		this.assertByteAligned("mapUint8Array"), this._realloc(e * 1);
		const i = new Uint8Array(this._buffer, this.byteOffset + this.position, e);
		return this.position += e * 1, i;
	}
	readInt32Array(e, i) {
		e = e === void 0 ? this.byteLength - this.position / 4 : e;
		const s = new Int32Array(e);
		return C.memcpy(s.buffer, 0, this.buffer, this.byteOffset + this.position, e * s.BYTES_PER_ELEMENT), C.arrayToNative(s, i ?? this.endianness), this.position += s.byteLength, s;
	}
	readInt16Array(e, i) {
		e = e === void 0 ? this.byteLength - this.position / 2 : e;
		const s = new Int16Array(e);
		return C.memcpy(s.buffer, 0, this.buffer, this.byteOffset + this.position, e * s.BYTES_PER_ELEMENT), C.arrayToNative(s, i ?? this.endianness), this.position += s.byteLength, s;
	}
	readInt8Array(e) {
		e = e === void 0 ? this.byteLength - this.position : e;
		const i = new Int8Array(e);
		return C.memcpy(i.buffer, 0, this.buffer, this.byteOffset + this.position, e * i.BYTES_PER_ELEMENT), this.position += i.byteLength, i;
	}
	readUint32Array(e, i) {
		e = e === void 0 ? this.byteLength - this.position / 4 : e;
		const s = new Uint32Array(e);
		return C.memcpy(s.buffer, 0, this.buffer, this.byteOffset + this.position, e * s.BYTES_PER_ELEMENT), C.arrayToNative(s, i ?? this.endianness), this.position += s.byteLength, s;
	}
	readUint16Array(e, i) {
		e = e === void 0 ? this.byteLength - this.position / 2 : e;
		const s = new Uint16Array(e);
		return C.memcpy(s.buffer, 0, this.buffer, this.byteOffset + this.position, e * s.BYTES_PER_ELEMENT), C.arrayToNative(s, i ?? this.endianness), this.position += s.byteLength, s;
	}
	readUint8Array(e) {
		this.assertByteAligned("readUint8Array"), e = e === void 0 ? this.byteLength - this.position : e;
		const i = new Uint8Array(e);
		return C.memcpy(i.buffer, 0, this.buffer, this.byteOffset + this.position, e * i.BYTES_PER_ELEMENT), this.position += i.byteLength, i;
	}
	readFloat64Array(e, i) {
		e = e === void 0 ? this.byteLength - this.position / 8 : e;
		const s = new Float64Array(e);
		return C.memcpy(s.buffer, 0, this.buffer, this.byteOffset + this.position, e * s.BYTES_PER_ELEMENT), C.arrayToNative(s, i ?? this.endianness), this.position += s.byteLength, s;
	}
	readFloat32Array(e, i) {
		e = e === void 0 ? this.byteLength - this.position / 4 : e;
		const s = new Float32Array(e);
		return C.memcpy(s.buffer, 0, this.buffer, this.byteOffset + this.position, e * s.BYTES_PER_ELEMENT), C.arrayToNative(s, i ?? this.endianness), this.position += s.byteLength, s;
	}
	readInt32(e) {
		if (this.bitOffset !== 0) return this.#t("readInt32", e), this.readBits(32) | 0;
		const i = this._dataView.getInt32(this.position, (e ?? this.endianness) === 2);
		return this.position += 4, i;
	}
	readInt16(e) {
		if (this.bitOffset !== 0) return this.#t("readInt16", e), this.readBits(16) << 16 >> 16;
		const i = this._dataView.getInt16(this.position, (e ?? this.endianness) === 2);
		return this.position += 2, i;
	}
	readInt8() {
		if (this.bitOffset !== 0) return this.readBits(8) << 24 >> 24;
		const e = this._dataView.getInt8(this.position);
		return this.position += 1, e;
	}
	readUint32(e) {
		if (this.bitOffset !== 0) return this.#t("readUint32", e), this.readBits(32);
		const i = this._dataView.getUint32(this.position, (e ?? this.endianness) === 2);
		return this.position += 4, i;
	}
	readUint16(e) {
		if (this.bitOffset !== 0) return this.#t("readUint16", e), this.readBits(16);
		const i = this._dataView.getUint16(this.position, (e ?? this.endianness) === 2);
		return this.position += 2, i;
	}
	readUint8() {
		if (this.bitOffset !== 0) return this.readBits(8);
		const e = this._dataView.getUint8(this.position);
		return this.position += 1, e;
	}
	readUE() {
		if (this.#e("readUE"), this.readBits(1) === 1) return 0;
		let e = 1;
		for (; this.peekBits(1) === 0;) this.readBits(1), e++;
		return this.readBits(e + 1) - 1;
	}
	readFloat32(e) {
		this.assertByteAligned("readFloat32");
		const i = this._dataView.getFloat32(this.position, (e ?? this.endianness) === 2);
		return this.position += 4, i;
	}
	readFloat64(e) {
		this.assertByteAligned("readFloat64");
		const i = this._dataView.getFloat64(this.position, (e ?? this.endianness) === 2);
		return this.position += 8, i;
	}
	static memcpy(e, i, s, r, n) {
		const a = new Uint8Array(e, i, n), o = new Uint8Array(s, r, n);
		a.set(o);
	}
	static arrayToNative(e, i) {
		return i === C.ENDIANNESS ? e : this.flipArrayEndianness(e);
	}
	static nativeToEndian(e, i) {
		return i && C.ENDIANNESS === 2 ? e : this.flipArrayEndianness(e);
	}
	static flipArrayEndianness(e) {
		const i = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
		for (let s = 0; s < e.byteLength; s += e.BYTES_PER_ELEMENT) for (let r = s + e.BYTES_PER_ELEMENT - 1, n = s; r > n; r--, n++) {
			const a = i[n];
			i[n] = i[r], i[r] = a;
		}
		return e;
	}
	readString(e, i) {
		let s;
		return this.bitOffset !== 0 ? (e = e === void 0 ? this.byteLength - this.position - 1 : e, s = Uint8Array.from({ length: e }, () => this.readBits(8))) : s = this.mapUint8Array(e === void 0 ? this.byteLength - this.position : e), i === void 0 || i === "ASCII" ? ii(s) : new TextDecoder(i).decode(s);
	}
	readCString(e) {
		let i = 0;
		const s = this.byteLength - this.position, r = new Uint8Array(this._buffer, this._byteOffset + this.position), n = e !== void 0 ? Math.min(e, s) : s;
		for (; i < n && r[i] !== 0; i++);
		const a = ii(this.mapUint8Array(i));
		return e !== void 0 ? this.position += n - i : i !== s && (this.position += 1), a;
	}
	readInt64() {
		return this.readInt32() * Ue + this.readUint32();
	}
	readUint64() {
		return this.readUint32() * Ue + this.readUint32();
	}
	readUint24() {
		return (this.readUint8() << 16) + (this.readUint8() << 8) + this.readUint8();
	}
	save(e) {
		const i = new Blob([this.buffer]);
		if (typeof window < "u" && typeof document < "u") if (window.URL && URL.createObjectURL) {
			const s = window.URL.createObjectURL(i), r = document.createElement("a");
			document.body.appendChild(r), r.setAttribute("href", s), r.setAttribute("download", e), r.setAttribute("target", "_self"), r.click(), window.URL.revokeObjectURL(s), document.body.removeChild(r);
		} else throw new Error("DataStream.save: Can't create object URL.");
		return i;
	}
	get dynamicSize() {
		return this._dynamicSize;
	}
	set dynamicSize(e) {
		e || this._trimAlloc(), this._dynamicSize = e;
	}
	shift(e) {
		const i = new xt(this._byteLength - e), s = new Uint8Array(i), r = new Uint8Array(this._buffer, e, s.length);
		s.set(r), this.buffer = i, this.position -= e;
	}
	writeInt32Array(e, i) {
		if (this._realloc(e.length * 4), e instanceof Int32Array && this.byteOffset + this.position % e.BYTES_PER_ELEMENT === 0) C.memcpy(this._buffer, this.byteOffset + this.position, e.buffer, 0, e.byteLength), this.mapInt32Array(e.length, i);
		else for (let s = 0; s < e.length; s++) this.writeInt32(e[s], i);
	}
	writeInt16Array(e, i) {
		if (this._realloc(e.length * 2), e instanceof Int16Array && this.byteOffset + this.position % e.BYTES_PER_ELEMENT === 0) C.memcpy(this._buffer, this.byteOffset + this.position, e.buffer, 0, e.byteLength), this.mapInt16Array(e.length, i);
		else for (let s = 0; s < e.length; s++) this.writeInt16(e[s], i);
	}
	writeInt8Array(e) {
		if (this._realloc(e.length * 1), e instanceof Int8Array && this.byteOffset + this.position % e.BYTES_PER_ELEMENT === 0) C.memcpy(this._buffer, this.byteOffset + this.position, e.buffer, 0, e.byteLength), this.mapInt8Array(e.length);
		else for (let i = 0; i < e.length; i++) this.writeInt8(e[i]);
	}
	writeUint32Array(e, i) {
		if (this._realloc(e.length * 4), e instanceof Uint32Array && this.byteOffset + this.position % e.BYTES_PER_ELEMENT === 0) C.memcpy(this._buffer, this.byteOffset + this.position, e.buffer, 0, e.byteLength), this.mapUint32Array(e.length, i);
		else for (let s = 0; s < e.length; s++) this.writeUint32(e[s], i);
	}
	writeUint16Array(e, i) {
		if (this._realloc(e.length * 2), e instanceof Uint16Array && this.byteOffset + this.position % e.BYTES_PER_ELEMENT === 0) C.memcpy(this._buffer, this.byteOffset + this.position, e.buffer, 0, e.byteLength), this.mapUint16Array(e.length, i);
		else for (let s = 0; s < e.length; s++) this.writeUint16(e[s], i);
	}
	writeUint8Array(e) {
		if (this.assertByteAligned("writeUint8Array"), this._realloc(e.length * 1), e instanceof Uint8Array && this.byteOffset + this.position % e.BYTES_PER_ELEMENT === 0) C.memcpy(this._buffer, this.byteOffset + this.position, e.buffer, 0, e.byteLength), this.mapUint8Array(e.length);
		else for (let i = 0; i < e.length; i++) this.writeUint8(e[i]);
	}
	writeFloat64Array(e, i) {
		if (this._realloc(e.length * 8), e instanceof Float64Array && this.byteOffset + this.position % e.BYTES_PER_ELEMENT === 0) C.memcpy(this._buffer, this.byteOffset + this.position, e.buffer, 0, e.byteLength), this.mapFloat64Array(e.length, i);
		else for (let s = 0; s < e.length; s++) this.writeFloat64(e[s], i);
	}
	writeFloat32Array(e, i) {
		if (this._realloc(e.length * 4), e instanceof Float32Array && this.byteOffset + this.position % e.BYTES_PER_ELEMENT === 0) C.memcpy(this._buffer, this.byteOffset + this.position, e.buffer, 0, e.byteLength), this.mapFloat32Array(e.length, i);
		else for (let s = 0; s < e.length; s++) this.writeFloat32(e[s], i);
	}
	writeInt64(e, i) {
		this.assertByteAligned("writeInt64"), this._realloc(8), this._dataView.setBigInt64(this.position, BigInt(e), (i ?? this.endianness) === 2), this.position += 8;
	}
	writeInt32(e, i) {
		if (this.bitOffset !== 0) return this.#t("writeInt32", i), this.writeBits(e >>> 0, 32);
		this._realloc(4), this._dataView.setInt32(this.position, e, (i ?? this.endianness) === 2), this.position += 4;
	}
	writeInt16(e, i) {
		if (this.bitOffset !== 0) return this.#t("writeInt16", i), this.writeBits(e & 65535, 16);
		this._realloc(2), this._dataView.setInt16(this.position, e, (i ?? this.endianness) === 2), this.position += 2;
	}
	writeInt8(e) {
		if (this.bitOffset !== 0) return this.writeBits(e & 255, 8);
		this._realloc(1), this._dataView.setInt8(this.position, e), this.position += 1;
	}
	writeUint32(e, i) {
		if (this.bitOffset !== 0) return this.#t("writeUint32", i), this.writeBits(e >>> 0, 32);
		this._realloc(4), this._dataView.setUint32(this.position, e, (i ?? this.endianness) === 2), this.position += 4;
	}
	writeUint16(e, i) {
		if (this.bitOffset !== 0) return this.#t("writeUint16", i), this.writeBits(e & 65535, 16);
		this._realloc(2), this._dataView.setUint16(this.position, e, (i ?? this.endianness) === 2), this.position += 2;
	}
	writeUint8(e) {
		if (this.bitOffset !== 0) return this.writeBits(e & 255, 8);
		this._realloc(1), this._dataView.setUint8(this.position, e), this.position += 1;
	}
	writeFloat32(e, i) {
		this.assertByteAligned("writeFloat32"), this._realloc(4), this._dataView.setFloat32(this.position, e, (i ?? this.endianness) === 2), this.position += 4;
	}
	writeFloat64(e, i) {
		this.assertByteAligned("writeFloat64"), this._realloc(8), this._dataView.setFloat64(this.position, e, (i ?? this.endianness) === 2), this.position += 8;
	}
	writeUCS2String(e, i, s) {
		s === void 0 && (s = e.length);
		let r = 0;
		for (; r < e.length && r < s; r++) this.writeUint16(e.charCodeAt(r), i);
		for (; r < s; r++) this.writeUint16(0);
	}
	writeString(e, i, s) {
		let r;
		if (i === void 0 || i === "ASCII") if (s !== void 0) {
			const n = Math.min(e.length, s);
			for (r = 0; r < n; r++) this.writeUint8(e.charCodeAt(r));
			for (; r < s; r++) this.writeUint8(0);
		} else for (r = 0; r < e.length; r++) this.writeUint8(e.charCodeAt(r));
		else this.writeUint8Array(new TextEncoder(i).encode(e.substring(0, s)));
	}
	writeCString(e, i) {
		let s;
		if (i !== void 0) {
			const r = Math.min(e.length, i);
			for (s = 0; s < r; s++) this.writeUint8(e.charCodeAt(s));
			for (; s < i; s++) this.writeUint8(0);
		} else {
			for (s = 0; s < e.length; s++) this.writeUint8(e.charCodeAt(s));
			this.writeUint8(0);
		}
	}
	writeStruct(e, i) {
		for (let s = 0; s < e.length; s++) {
			const [r, n] = e[s], a = i[r];
			this.writeType(n, a, i);
		}
	}
	writeType(e, i, s) {
		if (typeof e == "function") return e(this, i);
		if (typeof e == "object" && !(e instanceof Array)) return e.set(this, i, s);
		let r, n = "ASCII";
		const a = this.position;
		let o = e;
		if (typeof e == "string" && /:/.test(e)) {
			const l = e.split(":");
			o = l[0], r = parseInt(l[1]);
		}
		if (typeof o == "string" && /,/.test(o)) {
			const l = o.split(",");
			o = l[0], n = l[1];
		}
		switch (o) {
			case "uint8":
				this.writeUint8(i);
				break;
			case "int8":
				this.writeInt8(i);
				break;
			case "uint16":
				this.writeUint16(i, this.endianness);
				break;
			case "int16":
				this.writeInt16(i, this.endianness);
				break;
			case "uint32":
				this.writeUint32(i, this.endianness);
				break;
			case "int32":
				this.writeInt32(i, this.endianness);
				break;
			case "float32":
				this.writeFloat32(i, this.endianness);
				break;
			case "float64":
				this.writeFloat64(i, this.endianness);
				break;
			case "uint16be":
				this.writeUint16(i, 1);
				break;
			case "int16be":
				this.writeInt16(i, 1);
				break;
			case "uint32be":
				this.writeUint32(i, 1);
				break;
			case "int32be":
				this.writeInt32(i, 1);
				break;
			case "float32be":
				this.writeFloat32(i, 1);
				break;
			case "float64be":
				this.writeFloat64(i, 1);
				break;
			case "uint16le":
				this.writeUint16(i, 2);
				break;
			case "int16le":
				this.writeInt16(i, 2);
				break;
			case "uint32le":
				this.writeUint32(i, 2);
				break;
			case "int32le":
				this.writeInt32(i, 2);
				break;
			case "float32le":
				this.writeFloat32(i, 2);
				break;
			case "float64le":
				this.writeFloat64(i, 2);
				break;
			case "cstring":
				this.writeCString(i, r);
				break;
			case "string":
				this.writeString(i, n, r);
				break;
			case "u16string":
				this.writeUCS2String(i, this.endianness, r);
				break;
			case "u16stringle":
				this.writeUCS2String(i, 2, r);
				break;
			case "u16stringbe":
				this.writeUCS2String(i, 1, r);
				break;
			default: if (this.#s(o)) {
				const [, l] = o;
				for (let h = 0; h < i.length; h++) this.writeType(l, i[h]);
				break;
			} else {
				this.writeStruct(o, i);
				break;
			}
		}
		r && (this.position = a, this._realloc(r), this.position = a + r);
	}
	writeUint64(e) {
		const i = Math.floor(e / Ue);
		this.writeUint32(i), this.writeUint32(e & 0xffffffff);
	}
	writeUint24(e) {
		this.writeUint8((e & 0xff0000) >> 16), this.writeUint8((e & 65280) >> 8), this.writeUint8(e & 255);
	}
	adjustUint8(e, i) {
		const s = this.position;
		this.seek(e), this.writeUint8(i), this.seek(s);
	}
	adjustUint16(e, i) {
		const s = this.position;
		this.seek(e), this.writeUint16(i), this.seek(s);
	}
	adjustUint32(e, i) {
		const s = this.position;
		this.seek(e), this.writeUint32(i), this.seek(s);
	}
	readStruct(e) {
		const i = {}, s = this.position;
		for (let r = 0; r < e.length; r += 1) {
			const n = e[r][1], a = this.readType(n, i);
			if (!a) {
				this.failurePosition === 0 && (this.failurePosition = this.position), this.position = s;
				return;
			}
			i[e[r][0]] = a;
		}
		return i;
	}
	readUCS2String(e, i) {
		return String.fromCharCode.apply(void 0, this.readUint16Array(e, i));
	}
	readType(e, i) {
		if (typeof e == "function") return e(this, i);
		if (typeof e == "object" && !(e instanceof Array)) return e.get(this, i);
		if (e instanceof Array && e.length !== 3) return this.readStruct(e);
		let s, r, n = "ASCII";
		const a = this.position;
		let o = e;
		if (typeof o == "string" && /:/.test(o)) {
			const l = o.split(":");
			o = l[0], r = parseInt(l[1]);
		}
		if (typeof o == "string" && /,/.test(o)) {
			const l = o.split(",");
			o = l[0], n = l[1];
		}
		switch (o) {
			case "uint8":
				s = this.readUint8();
				break;
			case "int8":
				s = this.readInt8();
				break;
			case "uint16":
				s = this.readUint16(this.endianness);
				break;
			case "int16":
				s = this.readInt16(this.endianness);
				break;
			case "uint32":
				s = this.readUint32(this.endianness);
				break;
			case "int32":
				s = this.readInt32(this.endianness);
				break;
			case "float32":
				s = this.readFloat32(this.endianness);
				break;
			case "float64":
				s = this.readFloat64(this.endianness);
				break;
			case "uint16be":
				s = this.readUint16(1);
				break;
			case "int16be":
				s = this.readInt16(1);
				break;
			case "uint32be":
				s = this.readUint32(1);
				break;
			case "int32be":
				s = this.readInt32(1);
				break;
			case "float32be":
				s = this.readFloat32(1);
				break;
			case "float64be":
				s = this.readFloat64(1);
				break;
			case "uint16le":
				s = this.readUint16(2);
				break;
			case "int16le":
				s = this.readInt16(2);
				break;
			case "uint32le":
				s = this.readUint32(2);
				break;
			case "int32le":
				s = this.readInt32(2);
				break;
			case "float32le":
				s = this.readFloat32(2);
				break;
			case "float64le":
				s = this.readFloat64(2);
				break;
			case "cstring":
				s = this.readCString(r);
				break;
			case "string":
				s = this.readString(r, n);
				break;
			case "u16string":
				s = this.readUCS2String(r, this.endianness);
				break;
			case "u16stringle":
				s = this.readUCS2String(r, 2);
				break;
			case "u16stringbe":
				s = this.readUCS2String(r, 1);
				break;
			default: if (this.#s(o)) {
				const [, l, h] = o, c = typeof h == "function" ? h(i, this, o) : typeof h == "string" && i[h] !== void 0 ? parseInt(i[h]) : typeof h == "number" ? h : h === "*" ? void 0 : parseInt(h);
				if (typeof l == "string") {
					const u = l.replace(/(le|be)$/, "");
					let m;
					switch (/le$/.test(l) ? m = 2 : /be$/.test(l) && (m = 1), u) {
						case "uint8":
							s = this.readUint8Array(c);
							break;
						case "uint16":
							s = this.readUint16Array(c, m);
							break;
						case "uint32":
							s = this.readUint32Array(c, m);
							break;
						case "int8":
							s = this.readInt8Array(c);
							break;
						case "int16":
							s = this.readInt16Array(c, m);
							break;
						case "int32":
							s = this.readInt32Array(c, m);
							break;
						case "float32":
							s = this.readFloat32Array(c, m);
							break;
						case "float64":
							s = this.readFloat64Array(c, m);
							break;
						case "cstring":
						case "utf16string":
						case "string": if (c) {
							s = new Array(c);
							for (let v = 0; v < c; v++) s[v] = this.readType(l, i);
						} else for (s = []; !this.isEof();) {
							const v = this.readType(l, i);
							if (!v) break;
							s.push(v);
						}
					}
				} else if (c) {
					s = new Array(c);
					for (let u = 0; u < c; u++) {
						const m = this.readType(l, i);
						if (!m) return;
						s[u] = m;
					}
				} else for (s = [];;) {
					const u = this.position;
					try {
						const m = this.readType(l, i);
						if (!m) {
							this.position = u;
							break;
						}
						s.push(m);
					} catch {
						this.position = u;
						break;
					}
				}
				break;
			}
		}
		return r && (this.position = a + r), s;
	}
	mapInt32Array(e, i) {
		this._realloc(e * 4);
		const s = new Int32Array(this._buffer, this.byteOffset + this.position, e);
		return C.arrayToNative(s, i ?? this.endianness), this.position += e * 4, s;
	}
	mapInt16Array(e, i) {
		this._realloc(e * 2);
		const s = new Int16Array(this._buffer, this.byteOffset + this.position, e);
		return C.arrayToNative(s, i ?? this.endianness), this.position += e * 2, s;
	}
	mapInt8Array(e, i) {
		this._realloc(e * 1);
		const s = new Int8Array(this._buffer, this.byteOffset + this.position, e);
		return this.position += e * 1, s;
	}
	mapUint32Array(e, i) {
		this._realloc(e * 4);
		const s = new Uint32Array(this._buffer, this.byteOffset + this.position, e);
		return C.arrayToNative(s, i ?? this.endianness), this.position += e * 4, s;
	}
	mapUint16Array(e, i) {
		this._realloc(e * 2);
		const s = new Uint16Array(this._buffer, this.byteOffset + this.position, e);
		return C.arrayToNative(s, i ?? this.endianness), this.position += e * 2, s;
	}
	mapFloat64Array(e, i) {
		this._realloc(e * 8);
		const s = new Float64Array(this._buffer, this.byteOffset + this.position, e);
		return C.arrayToNative(s, i ?? this.endianness), this.position += e * 8, s;
	}
	mapFloat32Array(e, i) {
		this._realloc(e * 4);
		const s = new Float32Array(this._buffer, this.byteOffset + this.position, e);
		return C.arrayToNative(s, i ?? this.endianness), this.position += e * 4, s;
	}
};
function ii(t) {
	const e = [];
	for (let i = 0; i < t.length; i++) e[i] = t[i];
	return String.fromCharCode.apply(void 0, e);
}
const f = {
	setLogLevel(t) {
		t === this.debug || t === this.info || t === this.warn || this.error;
	},
	debug(t, e) {
		console.debug === void 0 && (console.debug = console.log);
	},
	log(t, e) {
		this.debug(t.msg);
	},
	info(t, e) {},
	warn(t, e) {},
	error(t, e, i) {
		i?.onError && i.onError(t, e);
	},
	getDurationString(t, e) {
		let i;
		function s(l, h) {
			const c = ("" + l).split(".");
			for (; c[0].length < h;) c[0] = "0" + c[0];
			return c.join(".");
		}
		t < 0 ? (i = !0, t = -t) : i = !1;
		let r = t / (e || 1);
		const n = Math.floor(r / 3600);
		r -= n * 3600;
		const a = Math.floor(r / 60);
		r -= a * 60;
		let o = r * 1e3;
		return r = Math.floor(r), o -= r * 1e3, o = Math.floor(o), (i ? "-" : "") + n + ":" + s(a, 2) + ":" + s(r, 2) + "." + s(o, 3);
	},
	printRanges(t) {
		const e = t.length;
		if (e > 0) {
			let i = "";
			for (let s = 0; s < e; s++) s > 0 && (i += ","), i += "[" + f.getDurationString(t.start(s)) + "," + f.getDurationString(t.end(s)) + "]";
			return i;
		} else return "(empty)";
	}
};
function As(t, e) {
	f.debug("ArrayBuffer", "Trying to create a new buffer of size: " + (t.byteLength + e.byteLength));
	const i = new Uint8Array(t.byteLength + e.byteLength);
	return i.set(new Uint8Array(t), 0), i.set(new Uint8Array(e), t.byteLength), i.buffer;
}
var Zt = class extends Q {
	constructor(t) {
		super(/* @__PURE__ */ new ArrayBuffer(), 0), this.buffers = [], this.bufferIndex = -1, t && (this.insertBuffer(t), this.bufferIndex = 0);
	}
	initialized() {
		if (this.bufferIndex > -1) return !0;
		if (this.buffers.length > 0) {
			const t = this.buffers[0];
			return t.fileStart === 0 ? (this.buffer = t, this.bufferIndex = 0, f.debug("MultiBufferStream", "Stream ready for parsing"), !0) : (f.warn("MultiBufferStream", "The first buffer should have a fileStart of 0"), this.logBufferLevel(), !1);
		} else return f.warn("MultiBufferStream", "No buffer to start parsing from"), this.logBufferLevel(), !1;
	}
	reduceBuffer(t, e, i) {
		const s = new Uint8Array(i);
		return s.set(new Uint8Array(t, e, i)), s.buffer.fileStart = t.fileStart + e, s.buffer.usedBytes = 0, s.buffer;
	}
	insertBuffer(t) {
		let e = !0, i = 0;
		for (; i < this.buffers.length; i++) {
			const s = this.buffers[i];
			if (t.fileStart <= s.fileStart) {
				if (t.fileStart === s.fileStart) if (t.byteLength > s.byteLength) {
					this.buffers.splice(i, 1), i--;
					continue;
				} else f.warn("MultiBufferStream", "Buffer (fileStart: " + t.fileStart + " - Length: " + t.byteLength + ") already appended, ignoring");
				else t.fileStart + t.byteLength <= s.fileStart || (t = this.reduceBuffer(t, 0, s.fileStart - t.fileStart)), f.debug("MultiBufferStream", "Appending new buffer (fileStart: " + t.fileStart + " - Length: " + t.byteLength + ")"), this.buffers.splice(i, 0, t), i === 0 && (this.buffer = t);
				e = !1;
				break;
			} else if (t.fileStart < s.fileStart + s.byteLength) {
				const r = s.fileStart + s.byteLength - t.fileStart, n = t.byteLength - r;
				if (n > 0) t = this.reduceBuffer(t, r, n);
				else {
					e = !1;
					break;
				}
			}
		}
		e && (f.debug("MultiBufferStream", "Appending new buffer (fileStart: " + t.fileStart + " - Length: " + t.byteLength + ")"), this.buffers.push(t), i === 0 && (this.buffer = t));
	}
	removeRange(t, e) {
		if (!(e !== void 0 && e <= t)) for (let i = 0; i < this.buffers.length; i++) {
			const s = this.buffers[i], r = s.fileStart + s.byteLength;
			if (!(t >= r)) {
				if (e !== void 0 && e <= s.fileStart) break;
				if (t <= s.fileStart && (e === void 0 || e >= r)) this.buffers.splice(i, 1), i--;
				else {
					const n = Math.max(t - s.fileStart, 0), a = Math.min(e ?? r, r) - s.fileStart - n;
					if (a > 0) {
						const o = this.reduceBuffer(s, n, a);
						this.buffers[i] = o;
					} else this.buffers.splice(i, 1), i--;
				}
			}
		}
	}
	logBufferLevel(t) {
		const e = [];
		let i = "", s, r = 0, n = 0;
		for (let o = 0; o < this.buffers.length; o++) {
			const l = this.buffers[o];
			o === 0 ? (s = {
				start: l.fileStart,
				end: l.fileStart + l.byteLength
			}, e.push(s), i += "[" + s.start + "-") : s.end === l.fileStart ? s.end = l.fileStart + l.byteLength : (s = {
				start: l.fileStart,
				end: l.fileStart + l.byteLength
			}, i += e[e.length - 1].end - 1 + "], [" + s.start + "-", e.push(s)), r += l.usedBytes, n += l.byteLength;
		}
		e.length > 0 && (i += s.end - 1 + "]");
		const a = t ? f.info : f.debug;
		this.buffers.length === 0 ? a("MultiBufferStream", "No more buffer in memory") : a("MultiBufferStream", "" + this.buffers.length + " stored buffer(s) (" + r + "/" + n + " bytes), continuous ranges: " + i);
	}
	cleanBuffers() {
		for (let t = 0; t < this.buffers.length; t++) {
			const e = this.buffers[t];
			e.usedBytes === e.byteLength && (f.debug("MultiBufferStream", "Removing buffer #" + t), this.buffers.splice(t, 1), t--);
		}
	}
	mergeNextBuffer() {
		if (this.bufferIndex + 1 < this.buffers.length) {
			const t = this.buffers[this.bufferIndex + 1];
			if (t.fileStart === this.buffer.fileStart + this.buffer.byteLength) {
				const e = this.buffer.byteLength, i = this.buffer.usedBytes, s = this.buffer.fileStart;
				return this.buffers[this.bufferIndex] = As(this.buffer, t), this.buffer = this.buffers[this.bufferIndex], this.buffers.splice(this.bufferIndex + 1, 1), this.buffer.usedBytes = i, this.buffer.fileStart = s, f.debug("ISOFile", "Concatenating buffer for box parsing (length: " + e + "->" + this.buffer.byteLength + ")"), !0;
			} else return !1;
		} else return !1;
	}
	findPosition(t, e, i) {
		let s = -1, r = t === !0 ? 0 : this.bufferIndex;
		for (; r < this.buffers.length;) {
			const a = this.buffers[r];
			if (a && a.fileStart <= e) s = r, i && (a.fileStart + a.byteLength <= e ? a.usedBytes = a.byteLength : a.usedBytes = e - a.fileStart, this.logBufferLevel());
			else break;
			r++;
		}
		if (s === -1) return -1;
		const n = this.buffers[s];
		return n.fileStart + n.byteLength >= e ? (f.debug("MultiBufferStream", "Found position in existing buffer #" + s), s) : -1;
	}
	findEndContiguousBuf(t) {
		const e = t !== void 0 ? t : this.bufferIndex;
		let i = this.buffers[e];
		if (this.buffers.length > e + 1) for (let s = e + 1; s < this.buffers.length; s++) {
			const r = this.buffers[s];
			if (r.fileStart === i.fileStart + i.byteLength) i = r;
			else break;
		}
		return i.fileStart + i.byteLength;
	}
	getEndFilePositionAfter(t) {
		const e = this.findPosition(!0, t, !1);
		return e !== -1 ? this.findEndContiguousBuf(e) : t;
	}
	addUsedBytes(t) {
		this.buffer.usedBytes += t, this.logBufferLevel();
	}
	setAllUsedBytes() {
		this.buffer.usedBytes = this.buffer.byteLength, this.logBufferLevel();
	}
	seek(t, e, i) {
		this.assertByteAligned("seek");
		const s = this.findPosition(e, t, i);
		return s !== -1 ? (this.buffer = this.buffers[s], this.bufferIndex = s, this.position = t - this.buffer.fileStart, f.debug("MultiBufferStream", "Repositioning parser at buffer position: " + this.position), !0) : (f.debug("MultiBufferStream", "Position " + t + " not found in buffered data"), !1);
	}
	getPosition() {
		return this.bufferIndex === -1 || this.buffers[this.bufferIndex] === void 0 ? 0 : this.buffers[this.bufferIndex].fileStart + this.position;
	}
	getLength() {
		return this.byteLength;
	}
	getEndPosition() {
		return this.bufferIndex === -1 || this.buffers[this.bufferIndex] === void 0 ? 0 : this.buffers[this.bufferIndex].fileStart + this.byteLength;
	}
	getAbsoluteEndPosition() {
		if (this.buffers.length === 0) return 0;
		const t = this.buffers[this.buffers.length - 1];
		return t.fileStart + t.byteLength;
	}
}, _ = class {
	static {
		this.registryId = Symbol.for("BoxIdentifier");
	}
	#e;
	get type() {
		return this.constructor.fourcc ?? this.#e;
	}
	set type(t) {
		this.#e = t;
	}
	constructor(t = 0) {
		this.size = t;
	}
	addBox(t) {
		return this.boxes || (this.boxes = []), this.boxes.push(t), this[t.type + "s"] ? this[t.type + "s"].push(t) : this[t.type] = t, t;
	}
	set(t, e) {
		return this[t] = e, this;
	}
	addEntry(t, e) {
		const i = e || "entries";
		return this[i] || (this[i] = []), this[i].push(t), this;
	}
	writeHeader(t, e) {
		if (this.size += 8, (this.size > V || this.original_size === 1) && (this.size += 8), this.type === "uuid" && (this.size += 16), f.debug("BoxWriter", "Writing box " + this.type + " of size: " + this.size + " at position " + t.getPosition() + (e || "")), this.original_size === 0 ? t.writeUint32(0) : this.size > V || this.original_size === 1 ? t.writeUint32(1) : (this.sizePosition = t.getPosition(), t.writeUint32(this.size)), t.writeString(this.type, void 0, 4), this.type === "uuid") {
			const i = /* @__PURE__ */ new Uint8Array(16);
			for (let s = 0; s < 16; s++) i[s] = parseInt(this.uuid.substring(s * 2, s * 2 + 2), 16);
			t.writeUint8Array(i);
		}
		(this.size > V || this.original_size === 1) && (this.sizePosition = t.getPosition(), t.writeUint64(this.size));
	}
	write(t) {
		if (this.type === "mdat") {
			const e = this;
			if (e.stream) {
				this.size = e.stream.getAbsoluteEndPosition(), this.writeHeader(t);
				for (const i of e.stream.buffers) {
					const s = new Uint8Array(i);
					t.writeUint8Array(s);
				}
			} else e.data && (this.size = e.data.length, this.writeHeader(t), t.writeUint8Array(e.data));
		} else this.size = this.data ? this.data.length : 0, this.writeHeader(t), this.data && t.writeUint8Array(this.data);
	}
	printHeader(t) {
		this.size += 8, this.size > V && (this.size += 8), this.type === "uuid" && (this.size += 16), t.log(t.indent + "size:" + this.size), t.log(t.indent + "type:" + this.type);
	}
	print(t) {
		this.printHeader(t);
	}
	parse(t) {
		this.type !== "mdat" ? this.data = t.readUint8Array(this.size - this.hdr_size) : this.size === 0 ? t.seek(t.getEndPosition()) : t.seek(this.start + this.size);
	}
	parseDataAndRewind(t) {
		this.data = t.readUint8Array(this.size - this.hdr_size), t.seek(this.start + this.hdr_size);
	}
	parseLanguage(t) {
		this.language = t.readUint16();
		const e = [];
		e[0] = this.language >> 10 & 31, e[1] = this.language >> 5 & 31, e[2] = this.language & 31, this.languageString = String.fromCharCode(e[0] + 96, e[1] + 96, e[2] + 96);
	}
	computeSize(t) {
		const e = t || new Zt();
		this.write(e);
	}
	isEndOfBox(t) {
		return t.getPosition() === this.start + this.size;
	}
}, p = class extends _ {
	constructor(...t) {
		super(...t), this.flags = 0, this.version = 0;
	}
	writeHeader(t) {
		this.size += 4, super.writeHeader(t, " v=" + this.version + " f=" + this.flags), t.writeUint8(this.version), t.writeUint24(this.flags);
	}
	printHeader(t) {
		this.size += 4, super.printHeader(t), t.log(t.indent + "version:" + this.version), t.log(t.indent + "flags:" + this.flags);
	}
	parseDataAndRewind(t) {
		this.parseFullHeader(t), this.data = t.readUint8Array(this.size - this.hdr_size), this.hdr_size -= 4, t.seek(this.start + this.hdr_size);
	}
	parseFullHeader(t) {
		this.version = t.readUint8(), this.flags = t.readUint24(), this.hdr_size += 4;
	}
	parse(t) {
		this.parseFullHeader(t), this.data = t.readUint8Array(this.size - this.hdr_size);
	}
}, L = class {
	static {
		this.registryId = Symbol.for("SampleGroupEntryIdentifier");
	}
	constructor(t) {
		this.grouping_type = t;
	}
	write(t) {
		t.writeUint8Array(this.data);
	}
	parse(t) {
		f.warn("BoxParser", `Unknown sample group type: '${this.grouping_type}'`), this.data = t.readUint8Array(this.description_length);
	}
}, Ps = class extends p {
	parse(t) {
		this.parseFullHeader(t), this.track_group_id = t.readUint32();
	}
}, Ms = class extends _ {
	constructor(t, e, i, s, r) {
		super(e), this.box_name = i, this.hdr_size = s, this.start = r, this.type = t;
	}
	parse(t) {
		this.from_item_ID = t.readUint16();
		const e = t.readUint16();
		this.references = [];
		for (let i = 0; i < e; i++) this.references[i] = { to_item_ID: t.readUint16() };
	}
}, Ds = class extends _ {
	constructor(t, e, i, s, r) {
		super(e), this.box_name = i, this.hdr_size = s, this.start = r, this.type = t;
	}
	parse(t) {
		this.from_item_ID = t.readUint32();
		const e = t.readUint16();
		this.references = [];
		for (let i = 0; i < e; i++) this.references[i] = { to_item_ID: t.readUint32() };
	}
}, Os = class extends _ {
	constructor(t, e, i, s) {
		super(e), this.hdr_size = i, this.start = s, this.type = t;
	}
	parse(t) {
		this.track_ids = t.readUint32Array((this.size - this.hdr_size) / 4);
	}
	write(t) {
		this.size = this.track_ids.length * 4, this.writeHeader(t), t.writeUint32Array(this.track_ids);
	}
};
const Ee = [
	"boxes",
	"entries",
	"references",
	"subsamples",
	"items",
	"item_infos",
	"extents",
	"associations",
	"subsegments",
	"ranges",
	"seekLists",
	"seekPoints",
	"esd",
	"levels"
], Ls = [
	"compatible_brands",
	"matrix",
	"opcolor",
	"sample_counts",
	"sample_deltas",
	"first_chunk",
	"samples_per_chunk",
	"sample_sizes",
	"chunk_offsets",
	"sample_offsets",
	"sample_description_index",
	"sample_duration"
];
function Rs(t, e) {
	if (t && !e) return !1;
	let i;
	for (i in t) if (!Ee.find((s) => s === i)) {
		if (t[i] instanceof _ || e[i] instanceof _) continue;
		if (typeof t[i] > "u" || typeof e[i] > "u") continue;
		if (typeof t[i] == "function" || typeof e[i] == "function") continue;
		if ("subBoxNames" in t && t.subBoxNames.indexOf(i.slice(0, 4)) > -1 || "subBoxNames" in e && e.subBoxNames.indexOf(i.slice(0, 4)) > -1) continue;
		if (i === "data" || i === "start" || i === "size" || i === "creation_time" || i === "modification_time") continue;
		if (Ls.find((s) => s === i)) continue;
		if (t[i] !== e[i]) return !1;
	}
	return !0;
}
function fi(t, e) {
	if (!Rs(t, e)) return !1;
	for (let i = 0; i < Ee.length; i++) {
		const s = Ee[i];
		if (t[s] && e[s] && !fi(t[s], e[s])) return !1;
	}
	return !0;
}
function Ne(t) {
	let e = t;
	for (; e;) {
		if ("registryId" in e) return e.registryId;
		e = Object.getPrototypeOf(e);
	}
}
const Ns = (t) => {
	const e = Symbol.for("SampleGroupEntryIdentifier");
	return Ne(t) === e;
}, Hs = (t) => {
	const e = Symbol.for("SampleEntryIdentifier");
	return Ne(t) === e;
}, Vs = (t) => {
	const e = Symbol.for("BoxIdentifier");
	return Ne(t) === e;
}, X = {
	uuid: {},
	sampleEntry: {},
	sampleGroupEntry: {},
	box: {}
};
function Gs(t) {
	const e = {
		uuid: {},
		sampleEntry: {},
		sampleGroupEntry: {},
		box: {}
	};
	for (const [i, s] of Object.entries(t)) {
		if (Ns(s)) {
			const r = "grouping_type" in s ? s.grouping_type : void 0;
			if (!r) throw new Error(`SampleGroupEntry class ${i} does not have a valid static grouping_type. Please ensure it is defined correctly.`);
			if (r in e.sampleGroupEntry) throw new Error(`SampleGroupEntry class ${i} has a grouping_type that is already registered. Please ensure it is unique.`);
			e.sampleGroupEntry[r] = s;
			continue;
		}
		if (Hs(s)) {
			const r = "fourcc" in s ? s.fourcc : void 0;
			if (!r) throw new Error(`SampleEntry class ${i} does not have a valid static fourcc. Please ensure it is defined correctly.`);
			if (r in e.sampleEntry) throw new Error(`SampleEntry class ${i} has a fourcc that is already registered. Please ensure it is unique.`);
			e.sampleEntry[r] = s;
			continue;
		}
		if (Vs(s)) {
			const r = "fourcc" in s ? s.fourcc : void 0, n = "uuid" in s ? s.uuid : void 0;
			if (r === "uuid") {
				if (!n) throw new Error(`Box class ${i} has a fourcc of 'uuid' but does not have a valid uuid. Please ensure it is defined correctly.`);
				if (n in e.uuid) throw new Error(`Box class ${i} has a uuid that is already registered. Please ensure it is unique.`);
				e.uuid[n] = s;
				continue;
			}
			e.box[r] = s;
			continue;
		}
		throw new Error(`Box class ${i} does not have a valid static fourcc, uuid, or grouping_type. Please ensure it is defined correctly.`);
	}
	return X.uuid = { ...e.uuid }, X.sampleEntry = { ...e.sampleEntry }, X.sampleGroupEntry = { ...e.sampleGroupEntry }, X.box = { ...e.box }, X;
}
const le = {};
function js(t) {
	return Object.entries(t).forEach(([e, i]) => le[e] = i), le;
}
function Ws(t) {
	return Ut(t);
}
function Ut(t) {
	let e = "";
	for (let i = 0; i < 16; i++) {
		const s = t.readUint8().toString(16);
		e += s.length === 1 ? "0" + s : s;
	}
	return e;
}
function lt(t, e, i) {
	let s, r;
	const n = t.getPosition();
	let a, o;
	if (t.getEndPosition() - n < 8) return f.debug("BoxParser", "Not enough data in stream to parse the type and size of the box"), { code: 0 };
	if (i && i < 8) return f.debug("BoxParser", "Not enough bytes left in the parent box to parse a new box"), { code: 0 };
	let l = t.readUint32();
	const h = t.readString(4);
	if (!t.isofile?.ftyp?.major_brand.includes("qt") && !/^[\x20-\x7E]{4}$/.test(h)) {
		if (!t.isofile?.allowInvalidBoxTypes) return f.error("BoxParser", `Invalid box type: '${h}'`), {
			code: -1,
			start: n,
			type: h
		};
		f.warn("BoxParser", `Invalid box type: '${h}', parsing it anyway`);
	}
	let c = h;
	if (f.debug("BoxParser", "Found box of type '" + h + "' and size " + l + " at position " + n), a = 8, h === "uuid") {
		if (t.getEndPosition() - t.getPosition() < 16 || i - a < 16) return t.seek(n), f.debug("BoxParser", "Not enough bytes left in the parent box to parse a UUID box"), { code: 0 };
		o = Ws(t), a += 16, c = o;
	}
	if (l === 1) {
		if (t.getEndPosition() - t.getPosition() < 8 || i && i - a < 8) return t.seek(n), f.warn("BoxParser", "Not enough data in stream to parse the extended size of the \"" + h + "\" box"), { code: 0 };
		r = l, l = t.readUint64(), a += 8;
	} else if (l === 0) if (i) l = i;
	else {
		if (h !== "mdat") return f.error("BoxParser", "Unlimited box size not supported for type: '" + h + "'"), s = new _(l), s.type = h, {
			code: 1,
			box: s,
			size: s.size
		};
		l = t.getEndPosition() - n;
	}
	if (l !== 0 && l < a) return f.error("BoxParser", "Box of type " + h + " has an invalid size " + l + " (too small to be a box)"), {
		code: 0,
		type: h,
		size: l,
		hdr_size: a,
		start: n
	};
	if (l !== 0 && i && l > i) return f.error("BoxParser", "Box of type '" + h + "' has a size " + l + " greater than its container size " + i), {
		code: 0,
		type: h,
		size: l,
		hdr_size: a,
		start: n
	};
	if (l !== 0 && n + l > t.getEndPosition()) return t.seek(n), f.info("BoxParser", "Not enough data in stream to parse the entire '" + h + "' box"), {
		code: 0,
		type: h,
		size: l,
		hdr_size: a,
		start: n,
		original_size: r
	};
	if (e) return {
		code: 1,
		type: h,
		size: l,
		hdr_size: a,
		start: n
	};
	h in X.box ? s = new X.box[h](l) : h !== "uuid" ? (f.warn("BoxParser", `Unknown box type: '${h}'`), s = new _(l), s.type = h, s.has_unparsed_data = !0) : o in X.uuid ? (s = new X.uuid[o](l), s.uuid = o) : (f.warn("BoxParser", `Unknown UUID box type: '${o}'`), s = new _(l), s.type = h, s.uuid = o, s.has_unparsed_data = !0), s.original_size = r, s.hdr_size = a, s.start = n, s.write === _.prototype.write && s.type !== "mdat" && (f.info("BoxParser", "'" + c + "' box writing not yet implemented, keeping unparsed data in memory for later write"), s.parseDataAndRewind(t));
	const u = s.parse(t);
	if (t.inBitMode) for (f.warn("BoxParser", "Parsing of box '" + c + "' did not exit bit mode, realigning"); t.inBitMode;) t.exitBitMode(!1);
	if (u === -1) return t.seek(n), t.removeRange(n), {
		code: -1,
		type: h,
		size: l,
		hdr_size: a,
		start: n
	};
	const m = t.getPosition() - (s.start + s.size);
	return m < 0 ? (f.warn("BoxParser", "Parsing of box '" + c + "' did not read the entire indicated box data size (missing " + -m + " bytes), seeking forward"), t.seek(s.start + s.size)) : m > 0 && s.size !== 0 && (f.error("BoxParser", "Parsing of box '" + c + "' read " + m + " more bytes than the indicated box data size, seeking backwards"), t.seek(s.start + s.size)), {
		code: 1,
		box: s,
		size: s.size
	};
}
var E = class extends _ {
	write(t) {
		if (this.size = 0, this.writeHeader(t), this.boxes) for (let e = 0; e < this.boxes.length; e++) this.boxes[e] && (this.boxes[e].write(t), this.size += this.boxes[e].size);
		f.debug("BoxWriter", "Adjusting box " + this.type + " with new size " + this.size), t.adjustUint32(this.sizePosition, this.size);
	}
	print(t) {
		this.printHeader(t);
		for (let e = 0; e < this.boxes.length; e++) if (this.boxes[e]) {
			const i = t.indent;
			t.indent += " ", this.boxes[e].print(t), t.indent = i;
		}
	}
	parse(t) {
		let e;
		for (; t.getPosition() < this.start + this.size;) if (e = lt(t, !1, this.size - (t.getPosition() - this.start)), e.code === 1) {
			const i = e.box;
			if (this.boxes || (this.boxes = []), this.boxes.push(i), this.subBoxNames && this.subBoxNames.indexOf(i.type) !== -1) {
				const s = this.subBoxNames[this.subBoxNames.indexOf(i.type)] + "s";
				this[s] || (this[s] = []), this[s].push(i);
			} else {
				const s = i.type !== "uuid" ? i.type : i.uuid;
				this[s] ? f.warn("ContainerBox", `Box of type ${s} already exists in container box ${this.type}.`) : this[s] = i;
			}
		} else return e.code === -1 ? -1 : void 0;
	}
}, _t = class extends E {
	static {
		this.registryId = Symbol.for("SampleEntryIdentifier");
	}
	constructor(t, e, i) {
		super(t), this.hdr_size = e, this.start = i;
	}
	isVideo() {
		return !1;
	}
	isAudio() {
		return !1;
	}
	isSubtitle() {
		return !1;
	}
	isMetadata() {
		return !1;
	}
	isHint() {
		return !1;
	}
	getCodec() {
		return this.type.replace(".", "");
	}
	getWidth() {
		return "";
	}
	getHeight() {
		return "";
	}
	getChannelCount() {
		return "";
	}
	getSampleRate() {
		return "";
	}
	getSampleSize() {
		return "";
	}
	parseHeader(t) {
		t.readUint8Array(6), this.data_reference_index = t.readUint16(), this.hdr_size += 8;
	}
	parse(t) {
		this.parseHeader(t), this.data = t.readUint8Array(this.size - this.hdr_size);
	}
	parseDataAndRewind(t) {
		this.parseHeader(t), this.data = t.readUint8Array(this.size - this.hdr_size), this.hdr_size -= 8, t.seek(this.start + this.hdr_size);
	}
	parseFooter(t) {
		super.parse(t);
	}
	writeHeader(t) {
		this.size = 8, super.writeHeader(t), t.writeUint8(0), t.writeUint8(0), t.writeUint8(0), t.writeUint8(0), t.writeUint8(0), t.writeUint8(0), t.writeUint16(this.data_reference_index);
	}
	writeFooter(t) {
		if (this.boxes) for (let e = 0; e < this.boxes.length; e++) this.boxes[e].write(t), this.size += this.boxes[e].size;
		f.debug("BoxWriter", "Adjusting box " + this.type + " with new size " + this.size), t.adjustUint32(this.sizePosition, this.size);
	}
	write(t) {
		this.writeHeader(t), t.writeUint8Array(this.data), this.size += this.data.length, f.debug("BoxWriter", "Adjusting box " + this.type + " with new size " + this.size), t.adjustUint32(this.sizePosition, this.size);
	}
}, ai = class extends _t {}, At = class extends _t {
	isMetadata() {
		return !0;
	}
}, zt = class extends _t {
	isSubtitle() {
		return !0;
	}
}, $s = class extends _t {}, M = class extends _t {
	parse(t) {
		this.parseHeader(t), t.readUint16(), t.readUint16(), t.readUint32Array(3), this.width = t.readUint16(), this.height = t.readUint16(), this.horizresolution = t.readUint32(), this.vertresolution = t.readUint32(), t.readUint32(), this.frame_count = t.readUint16();
		const e = Math.min(31, t.readUint8());
		this.compressorname = t.readString(e), e < 31 && t.readString(31 - e), this.depth = t.readUint16(), t.readUint16(), this.parseFooter(t);
	}
	isVideo() {
		return !0;
	}
	getWidth() {
		return this.width;
	}
	getHeight() {
		return this.height;
	}
	write(t) {
		this.writeHeader(t), this.size += 70, t.writeUint16(0), t.writeUint16(0), t.writeUint32(0), t.writeUint32(0), t.writeUint32(0), t.writeUint16(this.width), t.writeUint16(this.height), t.writeUint32(this.horizresolution), t.writeUint32(this.vertresolution), t.writeUint32(0), t.writeUint16(this.frame_count), t.writeUint8(Math.min(31, this.compressorname.length)), t.writeString(this.compressorname, void 0, 31), t.writeUint16(this.depth), t.writeInt16(-1), this.writeFooter(t);
	}
}, q = class extends _t {
	constructor(...t) {
		super(...t), this.samplerate_frac_bits = 16;
	}
	parse(t) {
		this.parseHeader(t), this.version = t.readUint16(), t.readUint16(), t.readUint32(), this.channel_count = t.readUint16(), this.samplesize = t.readUint16(), t.readUint16(), t.readUint16(), this.samplerate = t.readUint32() / (1 << this.samplerate_frac_bits), t.isofile?.ftyp?.major_brand.includes("qt") && (this.version === 1 ? this.extensions = t.readUint8Array(16) : this.version === 2 && (this.extensions = t.readUint8Array(36))), this.parseFooter(t);
	}
	isAudio() {
		return !0;
	}
	getChannelCount() {
		return this.channel_count;
	}
	getSampleRate() {
		return this.samplerate;
	}
	getSampleSize() {
		return this.samplesize;
	}
	write(t) {
		this.writeHeader(t), this.size += 20, t.writeUint32(0), t.writeUint32(0), t.writeUint16(this.channel_count), t.writeUint16(this.samplesize), t.writeUint16(0), t.writeUint16(0), t.writeUint32(this.samplerate * (1 << this.samplerate_frac_bits)), this.writeFooter(t);
	}
}, He = class extends _t {
	parse(t) {
		this.parseHeader(t), this.parseFooter(t);
	}
	write(t) {
		this.writeHeader(t), this.writeFooter(t);
	}
}, oi = class extends Array {
	toString() {
		let t = "<table class='inner-table'>";
		t += "<thead><tr><th>length</th><th>nalu_data</th></tr></thead>", t += "<tbody>";
		for (let e = 0; e < this.length; e++) {
			const i = this[e];
			t += "<tr>", t += "<td>" + i.length + "</td>", t += "<td>", t += i.data.reduce(function(s, r) {
				return s + r.toString(16).padStart(2, "0");
			}, "0x"), t += "</td></tr>";
		}
		return t += "</tbody></table>", t;
	}
}, ui = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "AVCConfigurationBox";
	}
	static {
		this.fourcc = "avcC";
	}
	parse(t) {
		this.configurationVersion = t.readUint8(), this.AVCProfileIndication = t.readUint8(), this.profile_compatibility = t.readUint8(), this.AVCLevelIndication = t.readUint8(), this.lengthSizeMinusOne = t.readUint8() & 3, this.nb_SPS_nalus = t.readUint8() & 31;
		let e = this.size - this.hdr_size - 6;
		this.SPS = new oi();
		for (let i = 0; i < this.nb_SPS_nalus; i++) {
			const s = t.readUint16();
			this.SPS.push({
				length: s,
				data: t.readUint8Array(s)
			}), e -= 2 + s;
		}
		this.nb_PPS_nalus = t.readUint8(), e--, this.PPS = new oi();
		for (let i = 0; i < this.nb_PPS_nalus; i++) {
			const s = t.readUint16();
			this.PPS.push({
				length: s,
				data: t.readUint8Array(s)
			}), e -= 2 + s;
		}
		e > 0 && (this.ext = t.readUint8Array(e));
	}
	write(t) {
		this.size = 7;
		for (let e = 0; e < this.SPS.length; e++) this.size += 2 + this.SPS[e].length;
		for (let e = 0; e < this.PPS.length; e++) this.size += 2 + this.PPS[e].length;
		this.ext && (this.size += this.ext.length), this.writeHeader(t), t.writeUint8(this.configurationVersion), t.writeUint8(this.AVCProfileIndication), t.writeUint8(this.profile_compatibility), t.writeUint8(this.AVCLevelIndication), t.writeUint8(this.lengthSizeMinusOne + 252), t.writeUint8(this.SPS.length + 224);
		for (let e = 0; e < this.SPS.length; e++) t.writeUint16(this.SPS[e].length), t.writeUint8Array(this.SPS[e].data);
		t.writeUint8(this.PPS.length);
		for (let e = 0; e < this.PPS.length; e++) t.writeUint16(this.PPS[e].length), t.writeUint8Array(this.PPS[e].data);
		this.ext && t.writeUint8Array(this.ext);
	}
}, te = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "MediaDataBox";
	}
	static {
		this.fourcc = "mdat";
	}
}, qs = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "ItemDataBox";
	}
	static {
		this.fourcc = "idat";
	}
}, Ys = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "FreeSpaceBox";
	}
	static {
		this.fourcc = "free";
	}
}, Qs = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "FreeSpaceBox";
	}
	static {
		this.fourcc = "skip";
	}
}, pi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "HintMediaHeaderBox";
	}
	static {
		this.fourcc = "hmhd";
	}
}, ee = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "NullMediaHeaderBox";
	}
	static {
		this.fourcc = "nmhd";
	}
}, Xs = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ObjectDescriptorBox";
	}
	static {
		this.fourcc = "iods";
	}
}, Ks = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "XMLBox";
	}
	static {
		this.fourcc = "xml ";
	}
}, Js = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "BinaryXMLBox";
	}
	static {
		this.fourcc = "bxml";
	}
}, Zs = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ItemProtectionBox", this.sinfs = [];
	}
	static {
		this.fourcc = "ipro";
	}
	get protections() {
		return this.sinfs;
	}
}, ie = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "MovieBox", this.traks = [], this.psshs = [], this.subBoxNames = ["trak", "pssh"];
	}
	static {
		this.fourcc = "moov";
	}
}, _i = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "TrackBox", this.samples = [];
	}
	static {
		this.fourcc = "trak";
	}
}, tr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "EditBox";
	}
	static {
		this.fourcc = "edts";
	}
}, mi = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "MediaBox";
	}
	static {
		this.fourcc = "mdia";
	}
}, gi = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "MediaInformationBox";
	}
	static {
		this.fourcc = "minf";
	}
}, xi = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "DataInformationBox";
	}
	static {
		this.fourcc = "dinf";
	}
}, bi = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "SampleTableBox", this.sgpds = [], this.sbgps = [], this.subBoxNames = ["sgpd", "sbgp"];
	}
	static {
		this.fourcc = "stbl";
	}
}, Ce = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "MovieExtendsBox", this.trexs = [], this.subBoxNames = ["trex"];
	}
	static {
		this.fourcc = "mvex";
	}
}, yi = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "MovieFragmentBox", this.trafs = [], this.subBoxNames = ["traf"];
	}
	static {
		this.fourcc = "moof";
	}
}, vi = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "TrackFragmentBox", this.truns = [], this.sgpds = [], this.sbgps = [], this.subBoxNames = [
			"trun",
			"sgpd",
			"sbgp"
		];
	}
	static {
		this.fourcc = "traf";
	}
}, er = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "VTTCueBox";
	}
	static {
		this.fourcc = "vttc";
	}
}, ir = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "MovieFragmentRandomAccessBox", this.tfras = [], this.subBoxNames = ["tfra"];
	}
	static {
		this.fourcc = "mfra";
	}
}, sr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "AdditionalMetadataContainerBox";
	}
	static {
		this.fourcc = "meco";
	}
}, rr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "trackhintinformation", this.subBoxNames = ["sdp ", "rtp "];
	}
	static {
		this.fourcc = "hnti";
	}
}, nr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "hintstatisticsbox", this.maxrs = [], this.subBoxNames = ["maxr"];
	}
	static {
		this.fourcc = "hinf";
	}
}, ar = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "SubTrackBox";
	}
	static {
		this.fourcc = "strk";
	}
}, or = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "SubTrackDefinitionBox";
	}
	static {
		this.fourcc = "strd";
	}
}, hr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "ProtectionSchemeInfoBox";
	}
	static {
		this.fourcc = "sinf";
	}
}, lr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "RestrictedSchemeInfoBox";
	}
	static {
		this.fourcc = "rinf";
	}
}, dr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "SchemeInformationBox";
	}
	static {
		this.fourcc = "schi";
	}
}, cr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "TrackGroupBox";
	}
	static {
		this.fourcc = "trgr";
	}
}, fr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "UserDataBox", this.kinds = [], this.strks = [], this.subBoxNames = ["kind", "strk"];
	}
	static {
		this.fourcc = "udta";
	}
}, ur = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "ItemPropertiesBox", this.ipmas = [], this.subBoxNames = ["ipma"];
	}
	static {
		this.fourcc = "iprp";
	}
}, pr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "ItemPropertyContainerBox", this.hvcCs = [], this.ispes = [], this.claps = [], this.irots = [], this.subBoxNames = [
			"hvcC",
			"ispe",
			"clap",
			"irot"
		];
	}
	static {
		this.fourcc = "ipco";
	}
}, _r = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "GroupsListBox";
	}
	static {
		this.fourcc = "grpl";
	}
}, mr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "J2KHeaderInfoBox";
	}
	static {
		this.fourcc = "j2kH";
	}
}, gr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "ExtendedTypeBox", this.tycos = [], this.subBoxNames = ["tyco"];
	}
	static {
		this.fourcc = "etyp";
	}
}, xr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "ProjectedOmniVideoBox", this.subBoxNames = ["prfr"];
	}
	static {
		this.fourcc = "povd";
	}
}, wi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "DataReferenceBox";
	}
	static {
		this.fourcc = "dref";
	}
	parse(t) {
		this.parseFullHeader(t), this.entries = [];
		const e = t.readUint32();
		for (let i = 0; i < e; i++) {
			const s = lt(t, !1, this.size - (t.getPosition() - this.start));
			if (s.code === 1) {
				const r = s.box;
				this.entries.push(r);
			} else return;
		}
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 4, this.writeHeader(t), t.writeUint32(this.entries.length);
		for (let e = 0; e < this.entries.length; e++) this.entries[e].write(t), this.size += this.entries[e].size;
		f.debug("BoxWriter", "Adjusting box " + this.type + " with new size " + this.size), t.adjustUint32(this.sizePosition, this.size);
	}
}, Bi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ExtendedLanguageBox";
	}
	static {
		this.fourcc = "elng";
	}
	parse(t) {
		this.parseFullHeader(t), this.extended_language = t.readString(this.size - this.hdr_size);
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = this.extended_language.length, this.writeHeader(t), t.writeString(this.extended_language);
	}
}, Si = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "FileTypeBox";
	}
	static {
		this.fourcc = "ftyp";
	}
	parse(t) {
		let e = this.size - this.hdr_size;
		this.major_brand = t.readString(4), this.minor_version = t.readUint32();
		const i = String.fromCharCode(this.minor_version >> 24, this.minor_version >> 16 & 255, this.minor_version >> 8 & 255, this.minor_version & 255);
		i.match("[a-zA-Z0-9]{4}") && (this.minor_version = i), e -= 8, this.compatible_brands = [];
		let s = 0;
		for (; e >= 4;) this.compatible_brands[s] = t.readString(4), e -= 4, s++;
	}
	write(t) {
		this.size = 8 + 4 * this.compatible_brands.length, this.writeHeader(t), t.writeString(this.major_brand, void 0, 4), typeof this.minor_version == "number" ? t.writeUint32(this.minor_version) : t.writeString(this.minor_version, void 0, 4);
		for (let e = 0; e < this.compatible_brands.length; e++) t.writeString(this.compatible_brands[e], void 0, 4);
	}
}, Ui = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "HandlerBox";
	}
	static {
		this.fourcc = "hdlr";
	}
	parse(t) {
		if (this.parseFullHeader(t), this.version === 0 && (t.readUint32(), this.handler = t.readString(4), t.readUint32Array(3), !this.isEndOfBox(t))) {
			const e = this.start + this.size - t.getPosition();
			this.name = t.readCString();
			const i = this.start + this.size - 1;
			t.seek(i), t.readUint8() !== 0 && e > 1 && (f.info("BoxParser", "Warning: hdlr name is not null-terminated, possibly length-prefixed string. Trimming first byte."), this.name = this.name.slice(1));
		}
	}
	write(t) {
		this.size = 20 + this.name.length + 1, this.version = 0, this.flags = 0, this.writeHeader(t), t.writeUint32(0), t.writeString(this.handler, void 0, 4), t.writeUint32Array([
			0,
			0,
			0
		]), t.writeCString(this.name);
	}
}, zi = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "HEVCConfigurationBox";
	}
	static {
		this.fourcc = "hvcC";
	}
	parse(t) {
		this.configurationVersion = t.readUint8();
		let e = t.readUint8();
		this.general_profile_space = e >> 6, this.general_tier_flag = (e & 32) >> 5, this.general_profile_idc = e & 31, this.general_profile_compatibility = t.readUint32(), this.general_constraint_indicator = t.readUint8Array(6), this.general_level_idc = t.readUint8(), this.min_spatial_segmentation_idc = t.readUint16() & 4095, this.parallelismType = t.readUint8() & 3, this.chroma_format_idc = t.readUint8() & 3, this.bit_depth_luma_minus8 = t.readUint8() & 7, this.bit_depth_chroma_minus8 = t.readUint8() & 7, this.avgFrameRate = t.readUint16(), e = t.readUint8(), this.constantFrameRate = e >> 6, this.numTemporalLayers = (e & 13) >> 3, this.temporalIdNested = (e & 4) >> 2, this.lengthSizeMinusOne = e & 3, this.nalu_arrays = [];
		const i = t.readUint8();
		for (let s = 0; s < i; s++) {
			const r = [];
			this.nalu_arrays.push(r), e = t.readUint8(), r.completeness = (e & 128) >> 7, r.nalu_type = e & 63;
			const n = t.readUint16();
			for (let a = 0; a < n; a++) {
				const o = t.readUint16();
				r.push({ data: t.readUint8Array(o) });
			}
		}
	}
	write(t) {
		this.size = 23;
		for (let e = 0; e < this.nalu_arrays.length; e++) {
			this.size += 3;
			for (let i = 0; i < this.nalu_arrays[e].length; i++) this.size += 2 + this.nalu_arrays[e][i].data.length;
		}
		this.writeHeader(t), t.writeUint8(this.configurationVersion), t.writeUint8((this.general_profile_space << 6) + (this.general_tier_flag << 5) + this.general_profile_idc), t.writeUint32(this.general_profile_compatibility), t.writeUint8Array(this.general_constraint_indicator), t.writeUint8(this.general_level_idc), t.writeUint16(this.min_spatial_segmentation_idc + (15 << 24)), t.writeUint8(this.parallelismType + 252), t.writeUint8(this.chroma_format_idc + 252), t.writeUint8(this.bit_depth_luma_minus8 + 248), t.writeUint8(this.bit_depth_chroma_minus8 + 248), t.writeUint16(this.avgFrameRate), t.writeUint8((this.constantFrameRate << 6) + (this.numTemporalLayers << 3) + (this.temporalIdNested << 2) + this.lengthSizeMinusOne), t.writeUint8(this.nalu_arrays.length);
		for (let e = 0; e < this.nalu_arrays.length; e++) {
			t.writeUint8((this.nalu_arrays[e].completeness << 7) + this.nalu_arrays[e].nalu_type), t.writeUint16(this.nalu_arrays[e].length);
			for (let i = 0; i < this.nalu_arrays[e].length; i++) t.writeUint16(this.nalu_arrays[e][i].data.length), t.writeUint8Array(this.nalu_arrays[e][i].data);
		}
	}
}, ki = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "MediaHeaderBox";
	}
	static {
		this.fourcc = "mdhd";
	}
	parse(t) {
		this.parseFullHeader(t), this.version === 1 ? (this.creation_time = t.readUint64(), this.modification_time = t.readUint64(), this.timescale = t.readUint32(), this.duration = t.readUint64()) : (this.creation_time = t.readUint32(), this.modification_time = t.readUint32(), this.timescale = t.readUint32(), this.duration = t.readUint32()), this.parseLanguage(t), t.readUint16();
	}
	write(t) {
		const e = this.modification_time > V || this.creation_time > V || this.duration > V || this.version === 1;
		this.version = e ? 1 : 0, this.size = 20, this.size += e ? 12 : 0, this.flags = 0, this.writeHeader(t), e ? (t.writeUint64(this.creation_time), t.writeUint64(this.modification_time), t.writeUint32(this.timescale), t.writeUint64(this.duration)) : (t.writeUint32(this.creation_time), t.writeUint32(this.modification_time), t.writeUint32(this.timescale), t.writeUint32(this.duration)), t.writeUint16(this.language), t.writeUint16(0);
	}
}, Ei = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "MovieExtendsHeaderBox";
	}
	static {
		this.fourcc = "mehd";
	}
	parse(t) {
		this.parseFullHeader(t), this.flags & 1 && (f.warn("BoxParser", "mehd box incorrectly uses flags set to 1, converting version to 1"), this.version = 1), this.version === 1 ? this.fragment_duration = t.readUint64() : this.fragment_duration = t.readUint32();
	}
	write(t) {
		const e = this.fragment_duration > V || this.version === 1;
		this.version = e ? 1 : 0, this.size = 4, this.size += e ? 4 : 0, this.flags = 0, this.writeHeader(t), e ? t.writeUint64(this.fragment_duration) : t.writeUint32(this.fragment_duration);
	}
}, br = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ItemInfoEntry";
	}
	static {
		this.fourcc = "infe";
	}
	parse(t) {
		if (this.parseFullHeader(t), (this.version === 0 || this.version === 1) && (this.item_ID = t.readUint16(), this.item_protection_index = t.readUint16(), this.item_name = t.readCString(), this.content_type = t.readCString(), this.isEndOfBox(t) || (this.content_encoding = t.readCString())), this.version === 1) {
			this.extension_type = t.readString(4), f.warn("BoxParser", "Cannot parse extension type"), t.seek(this.start + this.size);
			return;
		}
		this.version >= 2 && (this.version === 2 ? this.item_ID = t.readUint16() : this.version === 3 && (this.item_ID = t.readUint32()), this.item_protection_index = t.readUint16(), this.item_type = t.readString(4), this.item_name = t.readCString(), this.item_type === "mime" ? (this.content_type = t.readCString(), this.content_encoding = t.readCString()) : this.item_type === "uri " && (this.item_uri_type = t.readCString()));
	}
}, yr = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ItemInfoBox";
	}
	static {
		this.fourcc = "iinf";
	}
	parse(t) {
		this.parseFullHeader(t), this.version === 0 ? this.entry_count = t.readUint16() : this.entry_count = t.readUint32(), this.item_infos = [];
		for (let e = 0; e < this.entry_count; e++) {
			const i = lt(t, !1, this.size - (t.getPosition() - this.start));
			if (i.code === 1) {
				const s = i.box;
				s.type === "infe" ? this.item_infos[e] = s : f.error("BoxParser", "Expected 'infe' box, got " + i.box.type, t.isofile);
			} else return;
		}
	}
}, vr = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ItemLocationBox";
	}
	static {
		this.fourcc = "iloc";
	}
	parse(t) {
		this.parseFullHeader(t);
		let e;
		e = t.readUint8(), this.offset_size = e >> 4 & 15, this.length_size = e & 15, e = t.readUint8(), this.base_offset_size = e >> 4 & 15, this.version === 1 || this.version === 2 ? this.index_size = e & 15 : this.index_size = 0, this.items = [];
		let i;
		if (this.version < 2) i = t.readUint16();
		else if (this.version === 2) i = t.readUint32();
		else throw new Error("version of iloc box not supported");
		for (let s = 0; s < i; s++) {
			let r, n, a;
			if (this.version < 2) r = t.readUint16();
			else if (this.version === 2) r = t.readUint32();
			else throw new Error("version of iloc box not supported");
			this.version === 1 || this.version === 2 ? n = t.readUint16() & 15 : n = 0;
			const o = t.readUint16();
			switch (this.base_offset_size) {
				case 0:
					a = 0;
					break;
				case 4:
					a = t.readUint32();
					break;
				case 8:
					a = t.readUint64();
					break;
				default: throw new Error("Error reading base offset size");
			}
			const l = [], h = t.readUint16();
			for (let c = 0; c < h; c++) {
				let u = 0, m, v;
				if (this.version === 1 || this.version === 2) switch (this.index_size) {
					case 0:
						u = 0;
						break;
					case 4:
						u = t.readUint32();
						break;
					case 8:
						u = t.readUint64();
						break;
					default: throw new Error("Error reading extent index");
				}
				switch (this.offset_size) {
					case 0:
						m = 0;
						break;
					case 4:
						m = t.readUint32();
						break;
					case 8:
						m = t.readUint64();
						break;
					default: throw new Error("Error reading extent index");
				}
				switch (this.length_size) {
					case 0:
						v = 0;
						break;
					case 4:
						v = t.readUint32();
						break;
					case 8:
						v = t.readUint64();
						break;
					default: throw new Error("Error reading extent index");
				}
				l.push({
					extent_index: u,
					extent_length: v,
					extent_offset: m
				});
			}
			this.items.push({
				base_offset: a,
				construction_method: n,
				item_ID: r,
				data_reference_index: o,
				extents: l
			});
		}
	}
};
const wr = {
	auxl: "Auxiliary image item",
	base: "Pre-derived image item base",
	cdsc: "Item describes referenced item",
	dimg: "Derived image item",
	dpnd: "Item coding dependency",
	eroi: "Region",
	evir: "EVC slice",
	exbl: "Scalable image item",
	"fdl ": "File delivery",
	font: "Font item",
	iloc: "Item data location",
	mask: "Region mask",
	mint: "Data integrity",
	pred: "Predictively coded item",
	prem: "Pre-multiplied item",
	tbas: "HEVC tile track base item",
	text: "Text item",
	thmb: "Thumbnail image item"
};
var Br = class Ci extends p {
	constructor(...e) {
		super(...e), this.box_name = "ItemReferenceBox", this.references = [];
	}
	static {
		this.fourcc = "iref";
	}
	static {
		this.allowed_types = [
			"auxl",
			"base",
			"cdsc",
			"dimg",
			"dpnd",
			"eroi",
			"evir",
			"exbl",
			"fdl ",
			"font",
			"iloc",
			"mask",
			"mint",
			"pred",
			"prem",
			"tbas",
			"text",
			"thmb"
		];
	}
	parse(e) {
		for (this.parseFullHeader(e), this.references = []; e.getPosition() < this.start + this.size;) {
			const i = lt(e, !0, this.size - (e.getPosition() - this.start));
			if (i.code === 1) {
				let s = "Unknown item reference";
				Ci.allowed_types.includes(i.type) ? s = wr[i.type] : f.warn("BoxParser", `Unknown item reference type: '${i.type}'`);
				const r = this.version === 0 ? new Ms(i.type, i.size, s, i.hdr_size, i.start) : new Ds(i.type, i.size, s, i.hdr_size, i.start);
				r.write === _.prototype.write && r.type !== "mdat" && (f.warn("BoxParser", r.type + " box writing not yet implemented, keeping unparsed data in memory for later write"), r.parseDataAndRewind(e)), r.parse(e), this.references.push(r);
			} else return;
		}
	}
}, Sr = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "PrimaryItemBox";
	}
	static {
		this.fourcc = "pitm";
	}
	parse(t) {
		this.parseFullHeader(t), this.version === 0 ? this.item_id = t.readUint16() : this.item_id = t.readUint32();
	}
}, Ur = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "MetaBox", this.isQT = !1;
	}
	static {
		this.fourcc = "meta";
	}
	parse(t) {
		const e = t.getPosition();
		if (this.size > 8) {
			switch (t.readUint32(), t.readString(4)) {
				case "hdlr":
				case "mhdr":
				case "keys":
				case "ilst":
				case "ctry":
				case "lang": this.isQT = !0;
			}
			t.seek(e);
		}
		this.isQT || this.parseFullHeader(t), E.prototype.parse.call(this, t);
	}
}, Ii = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "MovieFragmentHeaderBox";
	}
	static {
		this.fourcc = "mfhd";
	}
	parse(t) {
		this.parseFullHeader(t), this.sequence_number = t.readUint32();
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 4, this.writeHeader(t), t.writeUint32(this.sequence_number);
	}
}, Ti = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "MovieHeaderBox";
	}
	static {
		this.fourcc = "mvhd";
	}
	parse(t) {
		this.parseFullHeader(t), this.version === 1 ? (this.creation_time = t.readUint64(), this.modification_time = t.readUint64(), this.timescale = t.readUint32(), this.duration = t.readUint64()) : (this.creation_time = t.readUint32(), this.modification_time = t.readUint32(), this.timescale = t.readUint32(), this.duration = t.readUint32()), this.rate = t.readUint32(), this.volume = t.readUint16() >> 8, t.readUint16(), t.readUint32Array(2), this.matrix = t.readInt32Array(9), t.readUint32Array(6), this.next_track_id = t.readUint32();
	}
	write(t) {
		const e = this.modification_time > V || this.creation_time > V || this.duration > V || this.version === 1;
		this.version = e ? 1 : 0, this.size = 96, this.size += e ? 12 : 0, this.flags = 0, this.writeHeader(t), e ? (t.writeUint64(this.creation_time), t.writeUint64(this.modification_time), t.writeUint32(this.timescale), t.writeUint64(this.duration)) : (t.writeUint32(this.creation_time), t.writeUint32(this.modification_time), t.writeUint32(this.timescale), t.writeUint32(this.duration)), t.writeUint32(this.rate), t.writeUint16(this.volume << 8), t.writeUint16(0), t.writeUint32(0), t.writeUint32(0), t.writeInt32Array(this.matrix), t.writeUint32(0), t.writeUint32(0), t.writeUint32(0), t.writeUint32(0), t.writeUint32(0), t.writeUint32(0), t.writeUint32(this.next_track_id);
	}
	print(t) {
		super.printHeader(t), t.log(t.indent + "creation_time: " + this.creation_time), t.log(t.indent + "modification_time: " + this.modification_time), t.log(t.indent + "timescale: " + this.timescale), t.log(t.indent + "duration: " + this.duration), t.log(t.indent + "rate: " + this.rate), t.log(t.indent + "volume: " + (this.volume >> 8)), t.log(t.indent + "matrix: " + this.matrix.join(", ")), t.log(t.indent + "next_track_id: " + this.next_track_id);
	}
}, zr = class extends At {
	static {
		this.fourcc = "mett";
	}
	parse(t) {
		this.parseHeader(t), this.content_encoding = t.readCString(), this.mime_format = t.readCString(), this.parseFooter(t);
	}
}, kr = class extends At {
	static {
		this.fourcc = "metx";
	}
	parse(t) {
		this.parseHeader(t), this.content_encoding = t.readCString(), this.namespace = t.readCString(), this.schema_location = t.readCString(), this.parseFooter(t);
	}
}, Er = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "AV1CodecConfigurationBox";
	}
	static {
		this.fourcc = "av1C";
	}
	parse(t) {
		let e = t.readUint8();
		if ((e >> 7 & 1) !== 1) {
			f.error("BoxParser", "av1C marker problem", t.isofile);
			return;
		}
		if (this.version = e & 127, this.version !== 1) {
			f.error("BoxParser", "av1C version " + this.version + " not supported", t.isofile);
			return;
		}
		if (e = t.readUint8(), this.seq_profile = e >> 5 & 7, this.seq_level_idx_0 = e & 31, e = t.readUint8(), this.seq_tier_0 = e >> 7 & 1, this.high_bitdepth = e >> 6 & 1, this.twelve_bit = e >> 5 & 1, this.monochrome = e >> 4 & 1, this.chroma_subsampling_x = e >> 3 & 1, this.chroma_subsampling_y = e >> 2 & 1, this.chroma_sample_position = e & 3, e = t.readUint8(), this.reserved_1 = e >> 5 & 7, this.reserved_1 !== 0) {
			f.error("BoxParser", "av1C reserved_1 parsing problem", t.isofile);
			return;
		}
		if (this.initial_presentation_delay_present = e >> 4 & 1, this.initial_presentation_delay_present === 1) this.initial_presentation_delay_minus_one = e & 15;
		else if (this.reserved_2 = e & 15, this.reserved_2 !== 0) {
			f.error("BoxParser", "av1C reserved_2 parsing problem", t.isofile);
			return;
		}
		const i = this.size - this.hdr_size - 4;
		this.configOBUs = t.readUint8Array(i);
	}
}, Cr = class {
	constructor(t, e) {
		this.list = t, this.set = e, this.pics = [], this.library_enable_flag_set = !1;
	}
	set_reference_to_library_enable_flag(t) {
		this.library_enable_flag_set = !0, this.reference_to_library_enable_flag = t;
	}
	get_reference_to_library_enable_flag() {
		return this.library_enable_flag_set ? this.reference_to_library_enable_flag : 0;
	}
	push(t) {
		this.pics.push(t);
	}
	toString() {
		let t = "{";
		return this.library_enable_flag_set && (t += "reference_to_library_enable_flag: " + this.reference_to_library_enable_flag), this.pics.forEach((e) => {
			t += (t.length > 3 ? ", " : "") + JSON.stringify(e).replace(/"/g, "");
		}), t += "}", t;
	}
}, hi = class {
	constructor(t) {
		this.list = t, this.sets = [];
	}
	push(t) {
		this.sets.push(t);
	}
	toString() {
		if (this.sets.length === 0) return "(empty)";
		const t = [];
		return this.sets.forEach((e) => {
			t.push(e.toString());
		}), t.join(", ");
	}
}, Ir = class {
	constructor(t) {
		this.WeightQuantMatrix4x4 = [], this.WeightQuantMatrix8x8 = [];
		for (let e = 0; e < 2; e++) {
			const i = [], s = 1 << e + 2;
			for (let r = 0; r < s; r++) {
				const n = [];
				for (let a = 0; a < s; a++) n.push(t.readUE());
				i.push(n);
			}
			e === 0 ? this.WeightQuantMatrix4x4 = i : this.WeightQuantMatrix8x8 = i;
		}
	}
	toString() {
		let t = "";
		return this.WeightQuantMatrix4x4.length && (t += "4x4: " + JSON.stringify(this.WeightQuantMatrix4x4)), this.WeightQuantMatrix8x8.length && (t += (t.length > 2 ? `,
` : "") + "8x8: " + JSON.stringify(this.WeightQuantMatrix8x8)), t;
	}
};
const Tr = (t) => {
	for (t.skipBits(1); !t.isByteAligned();) t.skipBits(1);
	for (; t.peekBits(24) !== 1;) t.readUint8();
};
var Fr = class {
	constructor(t) {
		this.data = {}, this.deserialize(t);
	}
	deserialize(t) {
		this.data.video_sequence_start_code = t.readUint32(), this.data.profile_id = t.readUint8(), this.data.level_id = t.readUint8(), this.data.progressive_sequence = t.readFlag(), this.data.field_coded_sequence = t.readFlag(), this.data.library_stream_flag = t.readFlag(), this.data.library_stream_flag || (this.data.library_picture_enable_flag = t.readFlag(), this.data.library_picture_enable_flag && (this.data.duplicate_sequence_number_flag = t.readFlag())), t.skipBits(1), this.data.horizontal_size = t.readBits(14), t.skipBits(1), this.data.vertical_size = t.readBits(14), this.data.chroma_format = t.readBits(2), this.data.sample_precision = t.readBits(3), (this.data.profile_id === 34 || this.data.profile_id === 50) && (this.data.encoding_precision = t.readBits(3)), t.skipBits(1), this.data.aspect_ratio = t.readBits(4), this.data.frame_rate_code = t.readBits(4), t.skipBits(1), this.data.bit_rate_lower = t.readBits(18), t.skipBits(1), this.data.bit_rate_upper = t.readBits(12), this.data.low_delay = t.readBits(1), this.data.temporal_id_enable_flag = t.readFlag(), t.skipBits(1), this.data.bbv_buffer_size = t.readBits(18), t.skipBits(1), this.data.max_dpb_minus1 = t.readBits(4), this.data.rpl1_index_exist_flag = t.readFlag(), this.data.rpl1_same_as_rpl0_flag = t.readFlag(), t.skipBits(1);
		const e = (i, s, r) => {
			const n = new Cr(i, s);
			r && n.set_reference_to_library_enable_flag(t.readBits(1));
			const a = t.readUE();
			for (let o = 0; o < a; o++) {
				const l = {};
				let h = !1;
				n.get_reference_to_library_enable_flag() && (h = l.library_index_flag = t.readFlag()), h ? l.referenced_library_picture_index = t.readUE() : (l.abs_delta_doi = t.readUE(), l.abs_delta_doi > 0 && (l.sign_delta_doi = t.readBits(1))), n.push(l);
			}
			return n;
		};
		this.data.num_ref_pic_list_set0 = t.readUE(), this.data.rpl0 = new hi(0);
		for (let i = 0; i < this.data.num_ref_pic_list_set0; i++) this.data.rpl0.push(e(0, i, this.data.library_picture_enable_flag));
		if (!this.data.rpl1_same_as_rpl0_flag) {
			this.data.num_ref_pic_list_set1 = t.readUE(), this.data.rpl1 = new hi(1);
			for (let i = 0; i < this.data.num_ref_pic_list_set1; i++) this.data.rpl1.push(e(1, i, this.data.library_picture_enable_flag));
		}
		this.data.num_ref_default_active_minus1_0 = t.readUE(), this.data.num_ref_default_active_minus1_1 = t.readUE(), this.data.log2_lcu_size_minus2 = t.readBits(3), this.data.log2_min_cu_size_minus2 = t.readBits(2), this.data.log2_max_part_ratio_minus2 = t.readBits(2), this.data.max_split_times_minus6 = t.readBits(3), this.data.log2_min_qt_size_minus2 = t.readBits(3), this.data.log2_max_bt_size_minus2 = t.readBits(3), this.data.log2_max_eqt_size_minus3 = t.readBits(2), t.skipBits(1), this.data.weight_quant_enable_flag = t.readFlag(), this.data.weight_quant_enable_flag && (this.data.load_seq_weight_quant_data_flag = t.readFlag(), this.data.load_seq_weight_quant_data_flag && (this.data.weight_quant_matrix = new Ir(t))), this.data.st_enable_flag = t.readFlag(), this.data.sao_enable_flag = t.readFlag(), this.data.alf_enable_flag = t.readFlag(), this.data.affine_enable_flag = t.readFlag(), this.data.smvd_enable_flag = t.readFlag(), this.data.ipcm_enable_flag = t.readFlag(), this.data.amvr_enable_flag = t.readFlag(), this.data.num_of_hmvp_cand = t.readBits(4), this.data.umve_enable_flag = t.readFlag(), this.data.num_of_hmvp_cand !== 0 && this.data.amvr_enable_flag && (this.data.emvr_enable_flag = t.readFlag()), this.data.intra_pf_enable_flag = t.readFlag(), this.data.tscpm_enable_flag = t.readFlag(), t.skipBits(1), this.data.dt_enable_flag = t.readFlag(), this.data.dt_enable_flag && (this.data.log2_max_dt_size_minus4 = t.readBits(2)), this.data.pbt_enable_flag = t.readFlag(), (this.data.profile_id === 34 || this.data.profile_id === 50) && (this.data.pmc_enable_flag = t.readFlag(), this.data.iip_enable_flag = t.readFlag(), this.data.sawp_enable_flag = t.readFlag(), this.data.affine_enable_flag && (this.data.asr_enable_flag = t.readFlag()), this.data.awp_enable_flag = t.readFlag(), this.data.etmvp_mvap_enable_flag = t.readFlag(), this.data.dmvr_enable_flag = t.readFlag(), this.data.bio_enable_flag = t.readFlag(), this.data.bgc_enable_flag = t.readFlag(), this.data.inter_pf_enable_flag = t.readFlag(), this.data.inter_pfc_enable_flag = t.readFlag(), this.data.obmc_enable_flag = t.readFlag(), this.data.sbt_enable_flag = t.readFlag(), this.data.ist_enable_flag = t.readFlag(), this.data.esao_enable_flag = t.readFlag(), this.data.ccsao_enable_flag = t.readFlag(), this.data.alf_enable_flag && (this.data.ealf_enable_flag = t.readFlag()), this.data.ibc_enable_flag = t.readFlag(), t.skipBits(1), this.data.isc_enable_flag = t.readFlag(), (this.data.ibc_enable_flag || this.data.isc_enable_flag) && (this.data.num_of_intra_hmvp_cand = t.readBits(4)), this.data.fimc_enable_flag = t.readFlag(), this.data.nn_tools_set_hook = t.readBits(8), this.data.nn_tools_set_hook & 1 && (this.data.num_of_nn_filter_minus1 = t.readUE()), t.skipBits(1)), this.data.low_delay === 0 && (this.data.output_reorder_delay = t.readBits(5)), this.data.cross_patch_loop_filter_enable_flag = t.readFlag(), this.data.ref_colocated_patch_flag = t.readFlag(), this.data.stable_patch_flag = t.readFlag(), this.data.stable_patch_flag && (this.data.uniform_patch_flag = t.readFlag(), this.data.uniform_patch_flag && (t.skipBits(1), this.data.patch_width_minus1 = t.readUE(), this.data.patch_height_minus1 = t.readUE())), t.skipBits(2), Tr(t);
	}
	toString() {
		let t = "";
		return Object.getOwnPropertyNames(this.data).forEach((e) => {
			let i = "";
			if (Array.isArray(this.data[e])) for (let s = 0; s < this.data[e].length; s++) {
				const r = this.data[e][s].toString(16);
				i += r.length === 1 ? "0" + r : r, s % 4 === 3 && (i += " ");
			}
			else i = this.data[e];
			t += `${e}: ${i}
`;
		}), t;
	}
}, Ar = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "AVS3ConfigurationBox";
	}
	static {
		this.fourcc = "av3c";
	}
	parse(t) {
		this.configurationVersion = t.readUint8(), this.configurationVersion === 1 && (this.sequence_header_length = t.readUint16(), t.enterBitMode(), this.sequence_header = new Fr(t), t.exitBitMode(!1), this.library_dependency_idc = t.readUint8());
	}
}, Ve = class {
	toString() {
		let t = "";
		return Object.getOwnPropertyNames(this.data).forEach((e) => {
			let i = "";
			if (Array.isArray(this.data[e])) for (let s = 0; s < this.data[e].length; s++) {
				const r = this.data[e][s].toString(16);
				i += r.length === 1 ? "0" + r : r, s % 4 === 3 && (i += " ");
			}
			else i = this.data[e];
			t += `${e}: ${i}
`;
		}), t;
	}
}, Pr = class extends Ve {
	constructor(t) {
		super(), this.data = {}, this.deserialize(t);
	}
	deserialize(t) {
		this.data.sampling_frequency_index = t.readBits(4), this.data.nn_type = t.readBits(3), t.skipBits(1), this.data.content_type = t.readBits(4), this.data.content_type === 0 ? (this.data.channel_number_index = t.readBits(7), t.skipBits(1)) : this.data.content_type === 1 ? (this.data.number_objects = t.readBits(7), t.skipBits(1)) : this.data.content_type === 2 ? (this.data.channel_number_index = t.readBits(7), t.skipBits(1), this.data.number_objects = t.readBits(7), t.skipBits(1)) : this.data.content_type === 3 && (this.data.hoa_order = t.readBits(4)), this.data.total_bitrate = t.readUint16(), this.data.resolution = t.readBits(2);
	}
}, Mr = class extends Ve {
	constructor(t) {
		super(), this.data = {}, this.deserialize(t);
	}
	deserialize(t) {
		this.data.sampling_frequency_index = t.readBits(4), this.data.anc_data_index = t.readBits(1), this.data.coding_profile = t.readBits(3), this.data.bitstream_type = t.readBits(1), this.data.channel_number_index = t.readBits(7), this.data.bitrate_index = t.readBits(4), this.data.raw_frame_length = t.readUint16(), this.data.resolution = t.readBits(2);
		const e = t.readUint16();
		if (e > 0) {
			this.data.addition_info = [];
			for (let i = 0; i < e; i++) this.data.addition_info.push(t.readUint8());
		}
	}
}, Dr = class extends Ve {
	constructor(t) {
		super(), this.data = {}, this.deserialize(t);
	}
	deserialize(t) {
		this.data.sampling_frequency_index = t.readBits(4), this.data.sampling_frequency_index === 15 && (this.data.sampling_frequency = t.readUint24()), this.data.anc_data_index = t.readBits(1), this.data.coding_profile = t.readBits(3), this.data.channel_number = t.readUint8(), this.data.resolution = t.readBits(2);
		const e = t.readUint16();
		if (e > 0) {
			this.data.addition_info = [];
			for (let i = 0; i < e; i++) this.data.addition_info.push(t.readUint8());
		}
		t.skipBits(2);
	}
}, Or = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "AVS3AConfigurationBox";
	}
	static {
		this.fourcc = "dca3";
	}
	parse(t) {
		switch (t.enterBitMode(), this.audio_codec_id = t.readBits(4), this.audio_codec_id) {
			case 2:
				this.Avs3AudioGAConfig = new Pr(t);
				break;
			case 0:
				this.Avs3AudioGHConfig = new Mr(t);
				break;
			case 1: this.Avs3AudioLLConfig = new Dr(t);
		}
		t.exitBitMode(!1);
	}
	get_audio_codec_id_str() {
		return this.audio_codec_id.toString(10).padStart(2, "0");
	}
}, Lr = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ElementaryStreamDescriptorBox";
	}
	static {
		this.fourcc = "esds";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint8Array(this.size - this.hdr_size);
		if ("MPEG4DescriptorParser" in le) {
			const i = new le.MPEG4DescriptorParser();
			this.esd = i.parseOneDescriptor(new Q(e.buffer, 0));
		}
	}
}, Rr = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "siDecompressionParamBox";
	}
	static {
		this.fourcc = "wave";
	}
}, Nr = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "LCEVCConfigurationBox";
	}
	static {
		this.fourcc = "lvcC";
	}
	parse(t) {
		if (this.configurationVersion = t.readUint8(), this.configurationVersion !== 1) {
			f.error("BoxParser", "lvcC version " + this.configurationVersion + " not supported", t.isofile);
			return;
		}
		this.LCEVCProfileIndication = t.readUint8(), this.LCEVCLevelIndication = t.readUint8();
		let e = t.readUint8();
		this.chroma_format_idc = e >> 6 & 3, this.bit_depth_luma_minus8 = e >> 3 & 7, this.bit_depth_chroma_minus8 = e & 7, e = t.readUint8(), this.lengthSizeMinusOne = e >> 6 & 3;
		let i = e & 63;
		if (i !== 63) {
			f.error("BoxParser", "lvcC reserved parsing problem", t.isofile);
			return;
		}
		if (this.pic_width_in_luma_samples = t.readUint32(), this.pic_height_in_luma_samples = t.readUint32(), e = t.readUint8(), this.sc_in_stream = e >> 7 & 1, this.gc_in_stream = e >> 6 & 1, this.ai_in_stream = e >> 5 & 1, i = e & 31, i !== 31) {
			f.error("BoxParser", "lvcC reserved parsing problem", t.isofile);
			return;
		}
		this.nalu_arrays = [];
		const s = t.readUint8();
		for (let r = 0; r < s; r++) {
			const n = [];
			if (this.nalu_arrays.push(n), e = t.readUint8(), i = e >> 6 & 3, i !== 0) {
				f.error("BoxParser", "lvcC reserved parsing problem", t.isofile);
				return;
			}
			n.nalu_type = e & 63;
			const a = t.readUint16();
			for (let o = 0; o < a; o++) {
				const l = t.readUint16();
				n.push({ data: t.readUint8Array(l) });
			}
		}
	}
}, Hr = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "VPCodecConfigurationRecord";
	}
	static {
		this.fourcc = "vpcC";
	}
	parse(t) {
		if (this.parseFullHeader(t), this.version === 1) {
			this.profile = t.readUint8(), this.level = t.readUint8();
			const e = t.readUint8();
			this.bitDepth = e >> 4, this.chromaSubsampling = e >> 1 & 7, this.videoFullRangeFlag = e & 1, this.colourPrimaries = t.readUint8(), this.transferCharacteristics = t.readUint8(), this.matrixCoefficients = t.readUint8(), this.codecIntializationDataSize = t.readUint16(), this.codecIntializationData = t.readUint8Array(this.codecIntializationDataSize);
		} else {
			this.profile = t.readUint8(), this.level = t.readUint8();
			let e = t.readUint8();
			this.bitDepth = e >> 4 & 15, this.colorSpace = e & 15, e = t.readUint8(), this.chromaSubsampling = e >> 4 & 15, this.transferFunction = e >> 1 & 7, this.videoFullRangeFlag = e & 1, this.codecIntializationDataSize = t.readUint16(), this.codecIntializationData = t.readUint8Array(this.codecIntializationDataSize);
		}
	}
}, Vr = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "VvcConfigurationBox";
	}
	static {
		this.fourcc = "vvcC";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = {
			held_bits: void 0,
			num_held_bits: 0,
			stream_read_1_bytes: function(n) {
				this.held_bits = n.readUint8(), this.num_held_bits = 8;
			},
			stream_read_2_bytes: function(n) {
				this.held_bits = n.readUint16(), this.num_held_bits = 16;
			},
			extract_bits: function(n) {
				const a = this.held_bits >> this.num_held_bits - n & (1 << n) - 1;
				return this.num_held_bits -= n, a;
			}
		};
		if (e.stream_read_1_bytes(t), e.extract_bits(5), this.lengthSizeMinusOne = e.extract_bits(2), this.ptl_present_flag = e.extract_bits(1), this.ptl_present_flag) {
			if (e.stream_read_2_bytes(t), this.ols_idx = e.extract_bits(9), this.num_sublayers = e.extract_bits(3), this.constant_frame_rate = e.extract_bits(2), this.chroma_format_idc = e.extract_bits(2), e.stream_read_1_bytes(t), this.bit_depth_minus8 = e.extract_bits(3), e.extract_bits(5), e.stream_read_2_bytes(t), e.extract_bits(2), this.num_bytes_constraint_info = e.extract_bits(6), this.general_profile_idc = e.extract_bits(7), this.general_tier_flag = e.extract_bits(1), this.general_level_idc = t.readUint8(), e.stream_read_1_bytes(t), this.ptl_frame_only_constraint_flag = e.extract_bits(1), this.ptl_multilayer_enabled_flag = e.extract_bits(1), this.general_constraint_info = new Uint8Array(this.num_bytes_constraint_info), this.num_bytes_constraint_info) {
				for (let n = 0; n < this.num_bytes_constraint_info - 1; n++) {
					const a = e.extract_bits(6);
					e.stream_read_1_bytes(t);
					const o = e.extract_bits(2);
					this.general_constraint_info[n] = a << 2 | o;
				}
				this.general_constraint_info[this.num_bytes_constraint_info - 1] = e.extract_bits(6);
			} else e.extract_bits(6);
			if (this.num_sublayers > 1) {
				e.stream_read_1_bytes(t), this.ptl_sublayer_present_mask = 0;
				for (let n = this.num_sublayers - 2; n >= 0; --n) {
					const a = e.extract_bits(1);
					this.ptl_sublayer_present_mask |= a << n;
				}
				for (let n = this.num_sublayers; n <= 8 && this.num_sublayers > 1; ++n) e.extract_bits(1);
				this.sublayer_level_idc = [];
				for (let n = this.num_sublayers - 2; n >= 0; --n) this.ptl_sublayer_present_mask & 1 << n && (this.sublayer_level_idc[n] = t.readUint8());
			}
			if (this.ptl_num_sub_profiles = t.readUint8(), this.general_sub_profile_idc = [], this.ptl_num_sub_profiles) for (let n = 0; n < this.ptl_num_sub_profiles; n++) this.general_sub_profile_idc.push(t.readUint32());
			this.max_picture_width = t.readUint16(), this.max_picture_height = t.readUint16(), this.avg_frame_rate = t.readUint16();
		}
		const i = 12, s = 13;
		this.nalu_arrays = [];
		const r = t.readUint8();
		for (let n = 0; n < r; n++) {
			const a = [];
			this.nalu_arrays.push(a), e.stream_read_1_bytes(t), a.completeness = e.extract_bits(1), e.extract_bits(2), a.nalu_type = e.extract_bits(5);
			let o = 1;
			a.nalu_type !== s && a.nalu_type !== i && (o = t.readUint16());
			for (let l = 0; l < o; l++) {
				const h = t.readUint16();
				a.push({
					data: t.readUint8Array(h),
					length: h
				});
			}
		}
	}
}, Gr = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "ColourInformationBox";
	}
	static {
		this.fourcc = "colr";
	}
	parse(t) {
		if (this.colour_type = t.readString(4), this.colour_type === "nclx") {
			this.colour_primaries = t.readUint16(), this.transfer_characteristics = t.readUint16(), this.matrix_coefficients = t.readUint16();
			const e = t.readUint8();
			this.full_range_flag = e >> 7;
		} else this.colour_type === "rICC" ? this.ICC_profile = t.readUint8Array(this.size - 4) : this.colour_type === "prof" && (this.ICC_profile = t.readUint8Array(this.size - 4));
	}
};
function Bt(t, e) {
	let i = Number(t).toString(16);
	for (e = typeof e > "u" ? 2 : e; i.length < e;) i = "0" + i;
	return i;
}
var ge = class extends M {
	getCodec() {
		const t = super.getCodec();
		return this.avcC ? `${t}.${Bt(this.avcC.AVCProfileIndication)}${Bt(this.avcC.profile_compatibility)}${Bt(this.avcC.AVCLevelIndication)}` : t;
	}
}, jr = class extends ge {
	constructor(...t) {
		super(...t), this.box_name = "AVCSampleEntry";
	}
	static {
		this.fourcc = "avc1";
	}
}, Wr = class extends ge {
	constructor(...t) {
		super(...t), this.box_name = "AVC2SampleEntry";
	}
	static {
		this.fourcc = "avc2";
	}
}, $r = class extends ge {
	constructor(...t) {
		super(...t), this.box_name = "AVCSampleEntry";
	}
	static {
		this.fourcc = "avc3";
	}
}, qr = class extends ge {
	constructor(...t) {
		super(...t), this.box_name = "AVC2SampleEntry";
	}
	static {
		this.fourcc = "avc4";
	}
}, Yr = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "AV1SampleEntry";
	}
	static {
		this.fourcc = "av01";
	}
	getCodec() {
		const t = super.getCodec(), e = this.av1C.seq_level_idx_0, i = e < 10 ? "0" + e : e;
		let s;
		return this.av1C.seq_profile === 2 && this.av1C.high_bitdepth === 1 ? s = this.av1C.twelve_bit === 1 ? "12" : "10" : this.av1C.seq_profile <= 2 && (s = this.av1C.high_bitdepth === 1 ? "10" : "08"), t + "." + this.av1C.seq_profile + "." + i + (this.av1C.seq_tier_0 ? "H" : "M") + "." + s;
	}
}, Qr = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "AVS3VideoSampleEntry";
	}
	static {
		this.fourcc = "avs3";
	}
	getCodec() {
		const t = this.av3c.sequence_header?.data.profile_id ? this.av3c.sequence_header.data.profile_id.toString(16) : "XX", e = this.av3c.sequence_header?.data.level_id ? this.av3c.sequence_header.data.level_id.toString(16) : "XX";
		return `${super.getCodec()}.${t}.${e}`;
	}
}, Xr = class extends M {
	static {
		this.fourcc = "dav1";
	}
}, xe = class extends M {
	getCodec() {
		let t = super.getCodec();
		if (this.hvcC) {
			switch (t += ".", this.hvcC.general_profile_space) {
				case 0:
					t += "";
					break;
				case 1:
					t += "A";
					break;
				case 2:
					t += "B";
					break;
				case 3: t += "C";
			}
			t += this.hvcC.general_profile_idc, t += ".";
			let e = this.hvcC.general_profile_compatibility, i = 0;
			for (let n = 0; n < 32 && (i |= e & 1, n !== 31); n++) i <<= 1, e >>= 1;
			t += Bt(i, 0), t += ".", this.hvcC.general_tier_flag === 0 ? t += "L" : t += "H", t += this.hvcC.general_level_idc;
			let s = !1, r = "";
			for (let n = 5; n >= 0; n--) (this.hvcC.general_constraint_indicator[n] || s) && (r = "." + Bt(this.hvcC.general_constraint_indicator[n], 0) + r, s = !0);
			t += r;
		}
		return t;
	}
}, Kr = class extends xe {
	constructor(...t) {
		super(...t), this.box_name = "HEVCSampleEntry";
	}
	static {
		this.fourcc = "hvc1";
	}
}, Jr = class extends xe {
	static {
		this.fourcc = "hvc2";
	}
}, Zr = class extends xe {
	constructor(...t) {
		super(...t), this.box_name = "HEVCSampleEntry", this.colrs = [], this.subBoxNames = ["colr"];
	}
	static {
		this.fourcc = "hev1";
	}
}, tn = class extends xe {
	static {
		this.fourcc = "hev2";
	}
}, en = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "HEVCTileSampleSampleEntry";
	}
	static {
		this.fourcc = "hvt1";
	}
}, sn = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "LHEVCSampleEntry";
	}
	static {
		this.fourcc = "lhe1";
	}
}, rn = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "LHEVCSampleEntry";
	}
	static {
		this.fourcc = "lhv1";
	}
}, nn = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "LCEVCSampleEntry";
	}
	static {
		this.fourcc = "lvc1";
	}
	getCodec() {
		let t = super.getCodec();
		return this.lvcC && (t += ".", t += "vprf", t += this.lvcC.LCEVCProfileIndication, t += ".", t += "vlev", t += this.lvcC.LCEVCLevelIndication), t;
	}
}, an = class extends M {
	static {
		this.fourcc = "dvh1";
	}
}, on = class extends M {
	static {
		this.fourcc = "dvhe";
	}
}, Fi = class extends M {
	getCodec() {
		let t = super.getCodec();
		if (this.vvcC) {
			t += "." + this.vvcC.general_profile_idc, this.vvcC.general_tier_flag ? t += ".H" : t += ".L", t += this.vvcC.general_level_idc;
			let e = "";
			if (this.vvcC.general_constraint_info) {
				const i = [];
				let s = 0;
				s |= this.vvcC.ptl_frame_only_constraint_flag << 7, s |= this.vvcC.ptl_multilayer_enabled_flag << 6;
				let r;
				for (let n = 0; n < this.vvcC.general_constraint_info.length; ++n) s |= this.vvcC.general_constraint_info[n] >> 2 & 63, i.push(s), s && (r = n), s = this.vvcC.general_constraint_info[n] >> 2 & 3;
				if (r === void 0) e = ".CA";
				else {
					e = ".C";
					const n = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
					let a = 0, o = 0;
					for (let l = 0; l <= r; ++l) for (a = a << 8 | i[l], o += 8; o >= 5;) {
						const h = a >> o - 5 & 31;
						e += n[h], o -= 5, a &= (1 << o) - 1;
					}
					o && (a <<= 5 - o, e += n[a & 31]);
				}
			}
			t += e;
		}
		return t;
	}
}, hn = class extends Fi {
	constructor(...t) {
		super(...t), this.box_name = "VvcSampleEntry";
	}
	static {
		this.fourcc = "vvc1";
	}
}, ln = class extends Fi {
	constructor(...t) {
		super(...t), this.box_name = "VvcSampleEntry";
	}
	static {
		this.fourcc = "vvi1";
	}
}, dn = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "VvcSampleEntry";
	}
	static {
		this.fourcc = "vvs1";
	}
}, cn = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "VvcNonVCLSampleEntry";
	}
	static {
		this.fourcc = "vvcN";
	}
}, Ai = class extends M {
	getCodec() {
		const t = super.getCodec();
		let e = this.vpcC.level;
		e === 0 && (e = "00");
		let i = this.vpcC.bitDepth;
		i === 8 && (i = "08");
		const s = `${t}.0${this.vpcC.profile}.${e}.${i}`, r = this.vpcC, n = [
			r.chromaSubsampling,
			r.colourPrimaries,
			r.transferCharacteristics,
			r.matrixCoefficients,
			r.videoFullRangeFlag
		];
		return r.version === 1 && n.join(".") !== "1.1.1.1.0" ? `${s}.${n.map((a) => String(a).padStart(2, "0")).join(".")}` : s;
	}
}, fn = class extends Ai {
	static {
		this.fourcc = "vp08";
	}
}, un = class extends Ai {
	static {
		this.fourcc = "vp09";
	}
}, pn = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "J2KSampleEntry";
	}
	static {
		this.fourcc = "j2ki";
	}
}, _n = class extends M {
	static {
		this.fourcc = "mjp2";
	}
}, mn = class extends M {
	static {
		this.fourcc = "mjpg";
	}
}, gn = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "UncompressedVideoSampleEntry";
	}
	static {
		this.fourcc = "uncv";
	}
}, xn = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "MP4VisualSampleEntry";
	}
	static {
		this.fourcc = "mp4v";
	}
	getCodec() {
		const t = super.getCodec();
		if (this.esds && this.esds.esd) {
			const e = this.esds.esd.getOTI(), i = e === 32 ? this.esds.esd.getVisualProfileLevel() : void 0;
			return t + "." + Bt(e) + (i !== void 0 ? "." + i : "");
		} else return t;
	}
}, Pi = class extends q {
	constructor(...t) {
		super(...t), this.box_name = "MP4AudioSampleEntry";
	}
	static {
		this.fourcc = "mp4a";
	}
	getCodec() {
		const t = super.getCodec(), e = this.esds ?? this.wave?.esds;
		if (e && e.esd) {
			const i = e.esd.getOTI(), s = e.esd.getAudioConfig();
			return t + "." + Bt(i) + (s ? "." + s : "");
		} else return t;
	}
}, bn = class extends q {
	static {
		this.fourcc = "m4ae";
	}
}, yn = class extends q {
	static {
		this.fourcc = "ac-3";
	}
}, vn = class extends q {
	static {
		this.fourcc = "ac-4";
	}
}, wn = class extends q {
	static {
		this.fourcc = "ec-3";
	}
}, Bn = class extends q {
	constructor(...t) {
		super(...t), this.box_name = "MLPSampleEntry", this.samplerate_frac_bits = 0;
	}
	static {
		this.fourcc = "mlpa";
	}
}, Sn = class extends q {
	static {
		this.fourcc = "Opus";
	}
}, Un = class extends q {
	static {
		this.fourcc = "mha1";
	}
}, zn = class extends q {
	static {
		this.fourcc = "mha2";
	}
}, kn = class extends q {
	static {
		this.fourcc = "mhm1";
	}
}, En = class extends q {
	static {
		this.fourcc = "mhm2";
	}
}, Cn = class extends q {
	static {
		this.fourcc = "fLaC";
	}
}, In = class extends q {
	constructor(...t) {
		super(...t), this.box_name = "AVS3AudioSampleEntry";
	}
	static {
		this.fourcc = "av3a";
	}
	getCodec() {
		return `${super.getCodec()}.${this.dca3.get_audio_codec_id_str()}`;
	}
}, Tn = class extends q {
	static {
		this.fourcc = "a3as";
	}
}, Fn = class extends M {
	static {
		this.fourcc = "encv";
	}
}, An = class extends q {
	static {
		this.fourcc = "enca";
	}
}, Pn = class extends zt {
	constructor(...t) {
		super(...t), this.subBoxNames = ["sinf"], this.sinfs = [];
	}
	static {
		this.fourcc = "encu";
	}
}, Mn = class extends He {
	constructor(...t) {
		super(...t), this.subBoxNames = ["sinf"], this.sinfs = [];
	}
	static {
		this.fourcc = "encs";
	}
}, Dn = class extends He {
	static {
		this.fourcc = "mp4s";
	}
}, On = class extends $s {
	constructor(...t) {
		super(...t), this.subBoxNames = ["sinf"], this.sinfs = [];
	}
	static {
		this.fourcc = "enct";
	}
}, Ln = class extends At {
	constructor(...t) {
		super(...t), this.subBoxNames = ["sinf"], this.sinfs = [];
	}
	static {
		this.fourcc = "encm";
	}
}, Rn = class extends M {
	constructor(...t) {
		super(...t), this.box_name = "RestrictedVideoSampleEntry";
	}
	static {
		this.fourcc = "resv";
	}
}, Nn = class extends zt {
	static {
		this.fourcc = "sbtt";
	}
	parse(t) {
		this.parseHeader(t), this.content_encoding = t.readCString(), this.mime_format = t.readCString(), this.parseFooter(t);
	}
}, Mi = class extends zt {
	static {
		this.fourcc = "stpp";
	}
	parse(t) {
		this.parseHeader(t), this.namespace = t.readCString(), this.schema_location = t.readCString(), this.auxiliary_mime_types = t.readCString(), this.parseFooter(t);
	}
	write(t) {
		this.writeHeader(t), this.size += this.namespace.length + 1 + this.schema_location.length + 1 + this.auxiliary_mime_types.length + 1, t.writeCString(this.namespace), t.writeCString(this.schema_location), t.writeCString(this.auxiliary_mime_types), this.writeFooter(t);
	}
}, Hn = class extends zt {
	static {
		this.fourcc = "stxt";
	}
	parse(t) {
		this.parseHeader(t), this.content_encoding = t.readCString(), this.mime_format = t.readCString(), this.parseFooter(t);
	}
	getCodec() {
		const t = super.getCodec();
		return this.mime_format ? t + "." + this.mime_format : t;
	}
}, Vn = class extends zt {
	static {
		this.fourcc = "tx3g";
	}
	parse(t) {
		this.parseHeader(t), this.displayFlags = t.readUint32(), this.horizontal_justification = t.readInt8(), this.vertical_justification = t.readInt8(), this.bg_color_rgba = t.readUint8Array(4), this.box_record = t.readInt16Array(4), this.style_record = t.readUint8Array(12), this.parseFooter(t);
	}
}, Gn = class extends At {
	static {
		this.fourcc = "wvtt";
	}
	parse(t) {
		this.parseHeader(t), this.parseFooter(t);
	}
}, jn = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SampleToGroupBox";
	}
	static {
		this.fourcc = "sbgp";
	}
	parse(t) {
		this.parseFullHeader(t), this.grouping_type = t.readString(4), this.version === 1 ? this.grouping_type_parameter = t.readUint32() : this.grouping_type_parameter = 0, this.entries = [];
		const e = t.readUint32();
		for (let i = 0; i < e; i++) this.entries.push({
			sample_count: t.readInt32(),
			group_description_index: t.readInt32()
		});
	}
	write(t) {
		this.grouping_type_parameter ? this.version = 1 : this.version = 0, this.flags = 0, this.size = 8 + 8 * this.entries.length + (this.version === 1 ? 4 : 0), this.writeHeader(t), t.writeString(this.grouping_type, void 0, 4), this.version === 1 && t.writeUint32(this.grouping_type_parameter), t.writeUint32(this.entries.length);
		for (let e = 0; e < this.entries.length; e++) {
			const i = this.entries[e];
			t.writeInt32(i.sample_count), t.writeInt32(i.group_description_index);
		}
	}
}, Wn = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SampleDependencyTypeBox";
	}
	static {
		this.fourcc = "sdtp";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = this.size - this.hdr_size;
		this.is_leading = [], this.sample_depends_on = [], this.sample_is_depended_on = [], this.sample_has_redundancy = [];
		for (let i = 0; i < e; i++) {
			const s = t.readUint8();
			this.is_leading[i] = s >> 6, this.sample_depends_on[i] = s >> 4 & 3, this.sample_is_depended_on[i] = s >> 2 & 3, this.sample_has_redundancy[i] = s & 3;
		}
	}
}, $n = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SampleGroupDescriptionBox";
	}
	static {
		this.fourcc = "sgpd";
	}
	parse(t) {
		this.parseFullHeader(t), this.grouping_type = t.readString(4), f.debug("BoxParser", "Found Sample Groups of type " + this.grouping_type), this.version === 1 ? this.default_length = t.readUint32() : this.default_length = 0, this.version >= 2 && (this.default_group_description_index = t.readUint32()), this.entries = [];
		const e = t.readUint32();
		for (let i = 0; i < e; i++) {
			let s;
			if (this.grouping_type in X.sampleGroupEntry) s = new X.sampleGroupEntry[this.grouping_type](this.grouping_type);
			else {
				if (this.version !== 1) {
					f.warn("BoxParser", `Cannot parse '${this.grouping_type}' sample group entries: unknown type and no entry size in sgpd version ${this.version}`);
					break;
				}
				s = new L(this.grouping_type);
			}
			this.entries.push(s), this.version === 1 ? this.default_length === 0 ? s.description_length = t.readUint32() : s.description_length = this.default_length : s.description_length = this.default_length, s.write === L.prototype.write && (f.info("BoxParser", "SampleGroup for type " + this.grouping_type + " writing not yet implemented, keeping unparsed data in memory for later write"), s.data = t.readUint8Array(s.description_length), t.seek(t.getPosition() - s.description_length)), s.parse(t);
		}
	}
	write(t) {
		this.flags = 0, this.size = 12;
		for (let e = 0; e < this.entries.length; e++) {
			const i = this.entries[e];
			this.version === 1 && (this.default_length === 0 && (this.size += 4), this.size += i.data.length);
		}
		this.writeHeader(t), t.writeString(this.grouping_type, void 0, 4), this.version === 1 && t.writeUint32(this.default_length), this.version >= 2 && t.writeUint32(this.default_sample_description_index), t.writeUint32(this.entries.length);
		for (let e = 0; e < this.entries.length; e++) {
			const i = this.entries[e];
			this.version === 1 && this.default_length === 0 && t.writeUint32(i.description_length), i.write(t);
		}
	}
}, qn = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CompressedSegmentIndexBox";
	}
	static {
		this.fourcc = "sidx";
	}
	parse(t) {
		this.parseFullHeader(t), this.reference_ID = t.readUint32(), this.timescale = t.readUint32(), this.version === 0 ? (this.earliest_presentation_time = t.readUint32(), this.first_offset = t.readUint32()) : (this.earliest_presentation_time = t.readUint64(), this.first_offset = t.readUint64()), t.readUint16(), this.references = [];
		const e = t.readUint16();
		for (let i = 0; i < e; i++) {
			const s = t.readUint32(), r = t.readUint32(), n = t.readUint32();
			this.references.push({
				reference_type: s >> 31 & 1,
				referenced_size: s & 0x7fffffff,
				subsegment_duration: r,
				starts_with_SAP: n >> 31 & 1,
				SAP_type: n >> 28 & 7,
				SAP_delta_time: n & 0xfffffff
			});
		}
	}
	write(t) {
		const e = this.earliest_presentation_time > V || this.first_offset > V || this.version === 1;
		this.version = e ? 1 : 0, this.size = 12 + 12 * this.references.length, this.size += e ? 16 : 8, this.flags = 0, this.writeHeader(t), t.writeUint32(this.reference_ID), t.writeUint32(this.timescale), e ? (t.writeUint64(this.earliest_presentation_time), t.writeUint64(this.first_offset)) : (t.writeUint32(this.earliest_presentation_time), t.writeUint32(this.first_offset)), t.writeUint16(0), t.writeUint16(this.references.length);
		for (let i = 0; i < this.references.length; i++) {
			const s = this.references[i];
			t.writeUint32(s.reference_type << 31 | s.referenced_size), t.writeUint32(s.subsegment_duration), t.writeUint32(s.starts_with_SAP << 31 | s.SAP_type << 28 | s.SAP_delta_time);
		}
	}
}, Di = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SoundMediaHeaderBox";
	}
	static {
		this.fourcc = "smhd";
	}
	parse(t) {
		this.parseFullHeader(t), this.balance = t.readUint16(), t.readUint16();
	}
	write(t) {
		this.version = 0, this.size = 4, this.writeHeader(t), t.writeUint16(this.balance), t.writeUint16(0);
	}
}, Oi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ChunkOffsetBox";
	}
	static {
		this.fourcc = "stco";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		if (this.chunk_offsets = [], this.version === 0) for (let i = 0; i < e; i++) this.chunk_offsets.push(t.readUint32());
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 4 + 4 * this.chunk_offsets.length, this.writeHeader(t), t.writeUint32(this.chunk_offsets.length), t.writeUint32Array(this.chunk_offsets);
	}
	unpack(t) {
		for (let e = 0; e < this.chunk_offsets.length; e++) t[e].offset = this.chunk_offsets[e];
	}
}, Li = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SubtitleMediaHeaderBox";
	}
	static {
		this.fourcc = "sthd";
	}
}, Ri = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SampleToChunkBox";
	}
	static {
		this.fourcc = "stsc";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		if (this.first_chunk = [], this.samples_per_chunk = [], this.sample_description_index = [], this.version === 0) for (let i = 0; i < e; i++) this.first_chunk.push(t.readUint32()), this.samples_per_chunk.push(t.readUint32()), this.sample_description_index.push(t.readUint32());
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 4 + 12 * this.first_chunk.length, this.writeHeader(t), t.writeUint32(this.first_chunk.length);
		for (let e = 0; e < this.first_chunk.length; e++) t.writeUint32(this.first_chunk[e]), t.writeUint32(this.samples_per_chunk[e]), t.writeUint32(this.sample_description_index[e]);
	}
	unpack(t) {
		let e = 0, i = 0;
		for (let s = 0; s < this.first_chunk.length; s++) for (let r = 0; r < (s + 1 < this.first_chunk.length ? this.first_chunk[s + 1] : 1 / 0); r++) {
			i++;
			for (let n = 0; n < this.samples_per_chunk[s]; n++) {
				if (t[e]) t[e].description_index = this.sample_description_index[s], t[e].chunk_index = i;
				else return;
				e++;
			}
		}
	}
}, Ni = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SampleDescriptionBox";
	}
	static {
		this.fourcc = "stsd";
	}
	parse(t) {
		this.parseFullHeader(t), this.entries = [];
		const e = t.readUint32();
		for (let i = 1; i <= e; i++) {
			const s = lt(t, !0, this.size - (t.getPosition() - this.start));
			if (s.code === 1) {
				let r;
				s.type in X.sampleEntry ? (r = new X.sampleEntry[s.type](s.size), r.hdr_size = s.hdr_size, r.start = s.start) : (f.warn("BoxParser", `Unknown sample entry type: '${s.type}'`), r = new _t(s.size, s.hdr_size, s.start), r.type = s.type), r.write === _t.prototype.write && (f.info("BoxParser", "SampleEntry " + r.type + " box writing not yet implemented, keeping unparsed data in memory for later write"), r.parseDataAndRewind(t)), r.parse(t), this.entries.push(r);
			} else return;
		}
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 0, this.writeHeader(t), t.writeUint32(this.entries.length), this.size += 4;
		for (let e = 0; e < this.entries.length; e++) this.entries[e].write(t), this.size += this.entries[e].size;
		f.debug("BoxWriter", "Adjusting box " + this.type + " with new size " + this.size), t.adjustUint32(this.sizePosition, this.size);
	}
}, Hi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SampleSizeBox";
	}
	static {
		this.fourcc = "stsz";
	}
	parse(t) {
		if (this.parseFullHeader(t), this.sample_sizes = [], this.version === 0) {
			this.sample_size = t.readUint32(), this.sample_count = t.readUint32();
			for (let e = 0; e < this.sample_count; e++) this.sample_size === 0 ? this.sample_sizes.push(t.readUint32()) : this.sample_sizes[e] = this.sample_size;
		}
	}
	write(t) {
		let e = !0;
		this.version = 0, this.flags = 0, this.sample_sizes.length > 0 && this.sample_size === 0 && (e = !1), this.size = 8, e || (this.size += 4 * this.sample_sizes.length), this.writeHeader(t), t.writeUint32(this.sample_size), t.writeUint32(this.sample_sizes.length), e || t.writeUint32Array(this.sample_sizes);
	}
	unpack(t) {
		for (let e = 0; e < this.sample_sizes.length; e++) t[e].size = this.sample_sizes[e];
	}
}, Vi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TimeToSampleBox", this.sample_counts = [], this.sample_deltas = [];
	}
	static {
		this.fourcc = "stts";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		if (this.sample_counts.length = 0, this.sample_deltas.length = 0, this.version === 0) for (let i = 0; i < e; i++) {
			this.sample_counts.push(t.readUint32());
			let s = t.readInt32();
			s < 0 && (f.warn("BoxParser", "File uses negative stts sample delta, using value 1 instead, sync may be lost!"), s = 1), this.sample_deltas.push(s);
		}
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 4 + 8 * this.sample_counts.length, this.writeHeader(t), t.writeUint32(this.sample_counts.length);
		for (let e = 0; e < this.sample_counts.length; e++) t.writeUint32(this.sample_counts[e]), t.writeUint32(this.sample_deltas[e]);
	}
	unpack(t) {
		let e = 0;
		for (let i = 0; i < this.sample_counts.length; i++) for (let s = 0; s < this.sample_counts[i]; s++) e === 0 ? t[e].dts = 0 : t[e].dts = t[e - 1].dts + this.sample_deltas[i], e++;
	}
}, Gi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackFragmentBaseMediaDecodeTimeBox";
	}
	static {
		this.fourcc = "tfdt";
	}
	parse(t) {
		this.parseFullHeader(t), this.version === 1 ? this.baseMediaDecodeTime = t.readUint64() : this.baseMediaDecodeTime = t.readUint32();
	}
	write(t) {
		const e = this.baseMediaDecodeTime > V || this.version === 1;
		this.version = e ? 1 : 0, this.size = 4, this.size += e ? 4 : 0, this.flags = 0, this.writeHeader(t), e ? t.writeUint64(this.baseMediaDecodeTime) : t.writeUint32(this.baseMediaDecodeTime);
	}
}, ji = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackFragmentHeaderBox";
	}
	static {
		this.fourcc = "tfhd";
	}
	parse(t) {
		this.parseFullHeader(t);
		let e = 0;
		this.track_id = t.readUint32(), this.size - this.hdr_size > e && this.flags & 1 ? (this.base_data_offset = t.readUint64(), e += 8) : this.base_data_offset = 0, this.size - this.hdr_size > e && this.flags & 2 ? (this.default_sample_description_index = t.readUint32(), e += 4) : this.default_sample_description_index = 0, this.size - this.hdr_size > e && this.flags & 8 ? (this.default_sample_duration = t.readUint32(), e += 4) : this.default_sample_duration = 0, this.size - this.hdr_size > e && this.flags & 16 ? (this.default_sample_size = t.readUint32(), e += 4) : this.default_sample_size = 0, this.size - this.hdr_size > e && this.flags & 32 ? this.default_sample_flags = t.readUint32() : this.default_sample_flags = 0;
	}
	write(t) {
		this.version = 0, this.size = 4, this.flags & 1 && (this.size += 8), this.flags & 2 && (this.size += 4), this.flags & 8 && (this.size += 4), this.flags & 16 && (this.size += 4), this.flags & 32 && (this.size += 4), this.writeHeader(t), t.writeUint32(this.track_id), this.flags & 1 && t.writeUint64(this.base_data_offset), this.flags & 2 && t.writeUint32(this.default_sample_description_index), this.flags & 8 && t.writeUint32(this.default_sample_duration), this.flags & 16 && t.writeUint32(this.default_sample_size), this.flags & 32 && t.writeUint32(this.default_sample_flags);
	}
}, Wi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackHeaderBox", this.layer = 0, this.alternate_group = 0;
	}
	static {
		this.fourcc = "tkhd";
	}
	parse(t) {
		if (this.size - this.hdr_size < 4 || (this.parseFullHeader(t), this.version !== 0 && this.version !== 1)) return -1;
		const e = this.version === 1 ? 92 : 80;
		if (this.size - this.hdr_size < e) return -1;
		this.version === 1 ? (this.creation_time = t.readUint64(), this.modification_time = t.readUint64(), this.track_id = t.readUint32(), t.readUint32(), this.duration = t.readUint64()) : (this.creation_time = t.readUint32(), this.modification_time = t.readUint32(), this.track_id = t.readUint32(), t.readUint32(), this.duration = t.readUint32()), t.readUint32Array(2), this.layer = t.readInt16(), this.alternate_group = t.readInt16(), this.volume = t.readInt16() >> 8, t.readUint16(), this.matrix = t.readInt32Array(9), this.width = t.readUint32(), this.height = t.readUint32();
	}
	write(t) {
		const e = this.modification_time > V || this.creation_time > V || this.duration > V || this.version === 1;
		this.version = e ? 1 : 0, this.size = 80, this.size += e ? 12 : 0, this.flags = this.flags ?? 3, this.writeHeader(t), e ? (t.writeUint64(this.creation_time), t.writeUint64(this.modification_time), t.writeUint32(this.track_id), t.writeUint32(0), t.writeUint64(this.duration)) : (t.writeUint32(this.creation_time), t.writeUint32(this.modification_time), t.writeUint32(this.track_id), t.writeUint32(0), t.writeUint32(this.duration)), t.writeUint32Array([0, 0]), t.writeInt16(this.layer), t.writeInt16(this.alternate_group), t.writeInt16(this.volume << 8), t.writeInt16(0), t.writeInt32Array(this.matrix), t.writeUint32(this.width), t.writeUint32(this.height);
	}
	print(t) {
		super.printHeader(t), t.log(t.indent + "creation_time: " + this.creation_time), t.log(t.indent + "modification_time: " + this.modification_time), t.log(t.indent + "track_id: " + this.track_id), t.log(t.indent + "duration: " + this.duration), t.log(t.indent + "volume: " + (this.volume >> 8)), t.log(t.indent + "matrix: " + this.matrix.join(", ")), t.log(t.indent + "layer: " + this.layer), t.log(t.indent + "alternate_group: " + this.alternate_group), t.log(t.indent + "width: " + this.width), t.log(t.indent + "height: " + this.height);
	}
}, Ie = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackExtendsBox";
	}
	static {
		this.fourcc = "trex";
	}
	parse(t) {
		this.parseFullHeader(t), this.track_id = t.readUint32(), this.default_sample_description_index = t.readUint32(), this.default_sample_duration = t.readUint32(), this.default_sample_size = t.readUint32(), this.default_sample_flags = t.readUint32();
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 20, this.writeHeader(t), t.writeUint32(this.track_id), t.writeUint32(this.default_sample_description_index), t.writeUint32(this.default_sample_duration), t.writeUint32(this.default_sample_size), t.writeUint32(this.default_sample_flags);
	}
}, $i = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackRunBox", this.sample_duration = [], this.sample_size = [], this.sample_flags = [], this.sample_composition_time_offset = [];
	}
	static {
		this.fourcc = "trun";
	}
	parse(t) {
		this.parseFullHeader(t);
		let e = 0;
		if (this.sample_count = t.readUint32(), e += 4, this.size - this.hdr_size > e && this.flags & 1 ? (this.data_offset = t.readInt32(), e += 4) : this.data_offset = 0, this.size - this.hdr_size > e && this.flags & 4 ? (this.first_sample_flags = t.readUint32(), e += 4) : this.first_sample_flags = 0, this.sample_duration = [], this.sample_size = [], this.sample_flags = [], this.sample_composition_time_offset = [], this.size - this.hdr_size > e) for (let i = 0; i < this.sample_count; i++) this.flags & 256 && (this.sample_duration[i] = t.readUint32()), this.flags & 512 && (this.sample_size[i] = t.readUint32()), this.flags & 1024 && (this.sample_flags[i] = t.readUint32()), this.flags & 2048 && (this.version === 0 ? this.sample_composition_time_offset[i] = t.readUint32() : this.sample_composition_time_offset[i] = t.readInt32());
	}
	write(t) {
		this.size = 4, this.flags & 1 && (this.size += 4), this.flags & 4 && (this.size += 4), this.flags & 256 && (this.size += 4 * this.sample_duration.length), this.flags & 512 && (this.size += 4 * this.sample_size.length), this.flags & 1024 && (this.size += 4 * this.sample_flags.length), this.flags & 2048 && (this.size += 4 * this.sample_composition_time_offset.length), this.writeHeader(t), t.writeUint32(this.sample_count), this.flags & 1 && (this.data_offset_position = t.getPosition(), t.writeInt32(this.data_offset)), this.flags & 4 && t.writeUint32(this.first_sample_flags);
		for (let e = 0; e < this.sample_count; e++) this.flags & 256 && t.writeUint32(this.sample_duration[e]), this.flags & 512 && t.writeUint32(this.sample_size[e]), this.flags & 1024 && t.writeUint32(this.sample_flags[e]), this.flags & 2048 && (this.version === 0 ? t.writeUint32(this.sample_composition_time_offset[e]) : t.writeInt32(this.sample_composition_time_offset[e]));
	}
}, qi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "DataEntryUrlBox";
	}
	static {
		this.fourcc = "url ";
	}
	parse(t) {
		this.parseFullHeader(t), this.flags !== 1 && (this.location = t.readCString());
	}
	write(t) {
		this.version = 0, this.location ? (this.flags = 0, this.size = this.location.length + 1) : (this.flags = 1, this.size = 0), this.writeHeader(t), this.location && t.writeCString(this.location);
	}
}, Yi = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "VideoMediaHeaderBox";
	}
	static {
		this.fourcc = "vmhd";
	}
	parse(t) {
		this.parseFullHeader(t), this.graphicsmode = t.readUint16(), this.opcolor = t.readUint16Array(3);
	}
	write(t) {
		this.version = 0, this.size = 8, this.writeHeader(t), t.writeUint16(this.graphicsmode), t.writeUint16Array(this.opcolor);
	}
}, ze = class {
	constructor(t, e, i) {
		this.grouping_type = t, this.grouping_type_parameter = e, this.sbgp = i, this.last_sample_in_run = -1, this.entry_index = -1;
	}
}, Yn = class rt {
	constructor(e, i = !0, s) {
		this.boxes = [], this.mdats = [], this.moofs = [], this.isProgressive = !1, this.allowInvalidBoxTypes = !1, this.moovStartFound = !1, this.moovStartSent = !1, this.readySent = !1, this.sampleListBuilt = !1, this.fragmentedTracks = [], this.extractedTracks = [], this.isFragmentationInitialized = !1, this.sampleProcessingStarted = !1, this.nextMoofNumber = 0, this.itemListBuilt = !1, this.sidxSent = !1, this.items = [], this.entity_groups = [], this.itemsDataSize = 0, this.lastMoofIndex = 0, this.samplesDataSize = 0, this.lastBoxStartPosition = 0, this.nextParsePosition = 0, this.discardMdatData = !0, this.discardMdatData = i, this.allowInvalidBoxTypes = s?.allowInvalidBoxTypes ?? !1, this.stream = e ?? new Zt(), this.stream.isofile = this, e && this.parse();
	}
	setSegmentOptions(e, i, s) {
		const { sizePerSegment: r = Number.MAX_SAFE_INTEGER, rapAlignement: n = !0, normalizeAudioSampleEntriesForMSE: a = !0 } = s;
		let o = s.nbSamples ?? s.nbSamplesPerFragment ?? 1e3;
		const l = s.nbSamplesPerFragment ?? o;
		if (o <= 0 || l <= 0 || r <= 0) {
			f.error("ISOFile", `Invalid segment options: nbSamples=${o}, nbSamplesPerFragment=${l}, sizePerSegment=${r}`);
			return;
		}
		if (o < l && (f.warn("ISOFile", `nbSamples (${o}) is less than nbSamplesPerFragment (${l}), setting nbSamples to nbSamplesPerFragment`), o = l), this.fragmentedTracks.some((c) => c.nb_samples !== o)) {
			f.error("ISOFile", `Cannot set segment options for track ${e}: nbSamples (${o}) does not match existing tracks`);
			return;
		}
		const h = this.getTrackById(e);
		if (h) {
			const c = {
				id: e,
				user: i,
				trak: h,
				segmentStream: void 0,
				nb_samples: o,
				nb_samples_per_fragment: l,
				size_per_segment: r,
				rapAlignement: n,
				normalizeAudioSampleEntriesForMSE: a,
				state: {
					lastFragmentSampleNumber: 0,
					lastSegmentSampleNumber: 0,
					accumulatedSize: 0
				}
			};
			this.fragmentedTracks.push(c), h.nextSample = 0;
		}
		this.discardMdatData && f.warn("ISOFile", "Segmentation options set but discardMdatData is true, only samples whose data is appended after start() will be segmented");
	}
	unsetSegmentOptions(e) {
		let i = -1;
		for (let s = 0; s < this.fragmentedTracks.length; s++) this.fragmentedTracks[s].id === e && (i = s);
		i > -1 && this.fragmentedTracks.splice(i, 1);
	}
	setExtractionOptions(e, i, { nbSamples: s = 1e3 } = {}) {
		const r = this.getTrackById(e);
		r && (this.extractedTracks.push({
			id: e,
			user: i,
			trak: r,
			nb_samples: s,
			samples: []
		}), r.nextSample = 0), this.discardMdatData && f.warn("ISOFile", "Extraction options set but discardMdatData is true, only samples whose data is appended after start() will be extracted");
	}
	unsetExtractionOptions(e) {
		let i = -1;
		for (let s = 0; s < this.extractedTracks.length; s++) this.extractedTracks[s].id === e && (i = s);
		i > -1 && this.extractedTracks.splice(i, 1);
	}
	parse() {
		if (!(this.restoreParsePosition && !this.restoreParsePosition())) for (;;) if (this.hasIncompleteMdat && this.hasIncompleteMdat()) {
			if (this.processIncompleteMdat()) continue;
			return;
		} else {
			this.saveParsePosition && this.saveParsePosition();
			const i = lt(this.stream, !1);
			if (i.code === 0) if (this.processIncompleteBox) {
				if (this.processIncompleteBox(i)) continue;
				return;
			} else return;
			else if (i.code === 1) {
				const s = i.box;
				if (this.boxes.push(s), s.type === "uuid") this[s.uuid] !== void 0 && f.warn("ISOFile", "Duplicate Box of uuid: " + s.uuid + ", overriding previous occurrence"), this[s.uuid] = s;
				else switch (s.type) {
					case "mdat":
						this.mdats.push(s), this.transferMdatData(s);
						break;
					case "moof":
						this.moofs.push(s);
						break;
					case "free":
					case "skip": break;
					case "moov": this.moovStartFound = !0, this.mdats.length === 0 && (this.isProgressive = !0);
					default: this[s.type] !== void 0 ? Array.isArray(this[s.type + "s"]) ? (f.info("ISOFile", `Found multiple boxes of type ${s.type} in ISOFile, adding to array`), this[s.type + "s"].push(s)) : (f.warn("ISOFile", `Found multiple boxes of type ${s.type} but no array exists. Creating array dynamically.`), this[s.type + "s"] = [this[s.type], s]) : (this[s.type] = s, Array.isArray(this[s.type + "s"]) && this[s.type + "s"].push(s));
				}
				this.updateUsedBytes && this.updateUsedBytes(s, i);
			} else if (i.code === -1) {
				f.error("ISOFile", `Invalid data found while parsing box of type '${i.type}' at position ${i.start}. Discarded bytes from ${i.start} until the end of the stream.`, this);
				break;
			}
		}
	}
	checkBuffer(e) {
		if (!e) throw new Error("Buffer must be defined and non empty");
		return e.byteLength === 0 ? (f.warn("ISOFile", "Ignoring empty buffer (fileStart: " + e.fileStart + ")"), this.stream.logBufferLevel(), !1) : (f.info("ISOFile", "Processing buffer (fileStart: " + e.fileStart + ")"), e.usedBytes = 0, this.stream.insertBuffer(e), this.stream.logBufferLevel(), this.stream.initialized() ? !0 : (f.warn("ISOFile", "Not ready to start parsing"), !1));
	}
	appendBuffer(e, i) {
		let s;
		if (this.checkBuffer(e)) return this.parse(), this.moovStartFound && !this.moovStartSent && (this.moovStartSent = !0, this.onMoovStart && this.onMoovStart()), this.moov ? (this.sampleListBuilt || (this.buildSampleLists(), this.sampleListBuilt = !0), this.updateSampleLists(), this.onReady && !this.readySent && (this.readySent = !0, this.onReady(this.getInfo())), this.processSamples(i), this.nextSeekPosition ? (s = this.nextSeekPosition, this.nextSeekPosition = void 0) : s = this.nextParsePosition, this.stream.getEndFilePositionAfter && (s = this.stream.getEndFilePositionAfter(s))) : this.nextParsePosition ? s = this.nextParsePosition : s = 0, this.sidx && this.onSidx && !this.sidxSent && (this.onSidx(this.sidx), this.sidxSent = !0), this.meta && (this.flattenItemInfo && !this.itemListBuilt && (this.flattenItemInfo(), this.itemListBuilt = !0), this.processItems && this.processItems(this.onItem)), this.stream.cleanBuffers && (f.info("ISOFile", "Done processing buffer (fileStart: " + e.fileStart + ") - next buffer to fetch should have a fileStart position of " + s), this.stream.logBufferLevel(), this.stream.cleanBuffers(), this.stream.logBufferLevel(!0), f.info("ISOFile", "Sample data size in memory: " + this.getAllocatedSampleDataSize())), s;
	}
	getFragmentDuration() {
		const e = this.getBox("mvex");
		if (!e) return;
		if (e.mehd) return {
			num: e.mehd.fragment_duration,
			den: this.moov.mvhd.timescale
		};
		const i = this.getBoxes("trak", !1);
		let s = {
			num: 0,
			den: 1
		};
		for (const r of i) {
			const n = r.samples_duration, a = r.mdia.mdhd.timescale;
			n && a && n / a > s.num / s.den && (s = {
				num: n,
				den: a
			});
		}
		return s;
	}
	getInfo() {
		if (!this.moov) return {
			hasMoov: !1,
			mime: ""
		};
		const e = (/* @__PURE__ */ new Date("1904-01-01T00:00:00Z")).getTime(), i = this.getBox("mvex") !== void 0, s = {
			hasMoov: !0,
			duration: this.moov.mvhd.duration,
			timescale: this.moov.mvhd.timescale,
			isFragmented: i,
			fragment_duration: this.getFragmentDuration(),
			isProgressive: this.isProgressive,
			hasIOD: this.moov.iods !== void 0,
			brands: [this.ftyp.major_brand].concat(this.ftyp.compatible_brands),
			created: new Date(e + this.moov.mvhd.creation_time * 1e3),
			modified: new Date(e + this.moov.mvhd.modification_time * 1e3),
			tracks: [],
			audioTracks: [],
			videoTracks: [],
			subtitleTracks: [],
			metadataTracks: [],
			hintTracks: [],
			otherTracks: [],
			mime: ""
		};
		for (let r = 0; r < this.moov.traks.length; r++) {
			const n = this.moov.traks[r], a = n.mdia.minf.stbl.stsd.entries[0], o = n.samples_size, l = n.mdia.mdhd.timescale, h = n.samples_duration, c = {
				samples_duration: h,
				bitrate: o * 8 * l / h,
				size: o,
				timescale: l,
				alternate_group: n.tkhd.alternate_group,
				codec: a.getCodec(),
				created: new Date(e + n.tkhd.creation_time * 1e3),
				cts_shift: n.mdia.minf.stbl.cslg,
				duration: n.mdia.mdhd.duration,
				id: n.tkhd.track_id,
				kind: n.udta && n.udta.kinds.length ? n.udta.kinds[0] : {
					schemeURI: "",
					value: ""
				},
				language: n.mdia.elng ? n.mdia.elng.extended_language : n.mdia.mdhd.languageString,
				layer: n.tkhd.layer,
				matrix: n.tkhd.matrix,
				modified: new Date(e + n.tkhd.modification_time * 1e3),
				movie_duration: n.tkhd.duration,
				movie_timescale: s.timescale,
				name: n.mdia.hdlr.name,
				nb_samples: n.samples.length,
				references: [],
				track_height: n.tkhd.height / 65536,
				track_width: n.tkhd.width / 65536,
				volume: n.tkhd.volume
			};
			if (s.tracks.push(c), n.tref) for (let u = 0; u < n.tref.references.length; u++) c.references.push({
				type: n.tref.references[u].type,
				track_ids: n.tref.references[u].track_ids
			});
			n.edts !== void 0 && n.edts.elst !== void 0 && (c.edits = n.edts.elst.entries), a instanceof q ? (c.type = "audio", s.audioTracks.push(c), c.audio = {
				sample_rate: a.getSampleRate(),
				channel_count: a.getChannelCount(),
				sample_size: a.getSampleSize()
			}) : a instanceof M ? (c.type = "video", s.videoTracks.push(c), c.video = {
				width: a.getWidth(),
				height: a.getHeight()
			}) : a instanceof zt ? (c.type = "subtitles", s.subtitleTracks.push(c)) : a instanceof ai ? (c.type = "metadata", s.hintTracks.push(c)) : a instanceof At ? (c.type = "metadata", s.metadataTracks.push(c)) : (c.type = "metadata", s.otherTracks.push(c));
		}
		s.videoTracks && s.videoTracks.length > 0 ? s.mime += "video/mp4; codecs=\"" : s.audioTracks && s.audioTracks.length > 0 ? s.mime += "audio/mp4; codecs=\"" : s.mime += "application/mp4; codecs=\"";
		for (let r = 0; r < s.tracks.length; r++) r !== 0 && (s.mime += ","), s.mime += s.tracks[r].codec;
		return s.mime += "\"; profiles=\"", s.mime += this.ftyp.compatible_brands.join(), s.mime += "\"", s;
	}
	setNextSeekPositionFromSample(e) {
		e && (this.nextSeekPosition ? this.nextSeekPosition = Math.min(e.offset + e.alreadyRead, this.nextSeekPosition) : this.nextSeekPosition = e.offset + e.alreadyRead);
	}
	processSamples(e) {
		if (this.sampleProcessingStarted) {
			if (this.isFragmentationInitialized && this.onSegment !== void 0) {
				const i = /* @__PURE__ */ new Set();
				for (; i.size < this.fragmentedTracks.length && this.fragmentedTracks.some((s) => s.trak.nextSample < s.trak.samples.length) && this.sampleProcessingStarted;) for (const s of this.fragmentedTracks) {
					const r = s.trak;
					if (!i.has(s.id)) {
						const n = r.nextSample < r.samples.length ? this.getSample(r, r.nextSample) : void 0;
						if (!n) {
							this.setNextSeekPositionFromSample(r.samples[r.nextSample]), i.add(s.id);
							continue;
						}
						s.state.accumulatedSize += n.size;
						const a = r.nextSample + 1, o = a - s.state.lastFragmentSampleNumber > s.nb_samples_per_fragment, l = a - s.state.lastSegmentSampleNumber > s.nb_samples;
						let h = o || a % s.nb_samples_per_fragment === 0, c = l || a % s.nb_samples === 0, u = s.state.accumulatedSize >= s.size_per_segment;
						const m = !s.rapAlignement || n.is_sync, v = e || r.nextSample + 1 >= r.samples.length;
						if (v && !m && f.warn("ISOFile", "Flushing track #" + s.id + " at sample #" + r.nextSample + " which is not a RAP, this may lead to playback issues"), h = h && m, c = c && m, u = u && m, h || u || v) {
							o ? f.warn("ISOFile", "Fragment on track #" + s.id + " is overdue, creating it with samples [" + s.state.lastFragmentSampleNumber + ", " + r.nextSample + "]") : f.debug("ISOFile", "Creating media fragment on track #" + s.id + " for samples [" + s.state.lastFragmentSampleNumber + ", " + r.nextSample + "]");
							const y = this.createFragment(s.id, s.state.lastFragmentSampleNumber, r.nextSample, s.segmentStream);
							if (y) s.segmentStream = y, s.state.lastFragmentSampleNumber = r.nextSample + 1;
							else {
								i.add(s.id);
								continue;
							}
						}
						(c || u || v) && (l ? f.warn("ISOFile", "Segment on track #" + s.id + " is overdue, sending it with samples [" + Math.max(0, r.nextSample - s.nb_samples) + ", " + (r.nextSample - 1) + "]") : f.info("ISOFile", "Sending fragmented data on track #" + s.id + " for samples [" + Math.max(0, r.nextSample - s.nb_samples) + ", " + (r.nextSample - 1) + "]"), f.info("ISOFile", "Sample data size in memory: " + this.getAllocatedSampleDataSize()), this.onSegment && this.onSegment(s.id, s.user, s.segmentStream.buffer, r.nextSample + 1, e || r.nextSample + 1 >= r.samples.length), s.segmentStream = void 0, s.state.accumulatedSize = 0, s.state.lastSegmentSampleNumber = r.nextSample + 1), r.nextSample++;
					}
				}
			}
			if (this.onSamples !== void 0) for (let i = 0; i < this.extractedTracks.length; i++) {
				const s = this.extractedTracks[i], r = s.trak;
				for (; r.nextSample < r.samples.length && this.sampleProcessingStarted;) {
					f.debug("ISOFile", "Exporting on track #" + s.id + " sample #" + r.nextSample);
					const n = this.getSample(r, r.nextSample);
					if (n) r.nextSample++, s.samples.push(n);
					else {
						this.setNextSeekPositionFromSample(r.samples[r.nextSample]);
						break;
					}
					if ((r.nextSample % s.nb_samples === 0 || r.nextSample >= r.samples.length) && (f.debug("ISOFile", "Sending samples on track #" + s.id + " for sample " + r.nextSample), this.onSamples && this.onSamples(s.id, s.user, s.samples), s.samples = [], s !== this.extractedTracks[i])) break;
				}
			}
		}
	}
	getBox(e) {
		const i = this.getBoxes(e, !0);
		return i.length ? i[0] : void 0;
	}
	getBoxes(e, i) {
		const s = [], r = (n) => {
			n instanceof _ && n.type && n.type === e && s.push(n);
			const a = [];
			n.boxes && a.push(...n.boxes), n.entries && a.push(...n.entries), n.item_infos && a.push(...n.item_infos), n.references && a.push(...n.references);
			for (const o of a) {
				if (s.length && i) return;
				r(o);
			}
		};
		return r(this), s;
	}
	getTrackSamplesInfo(e) {
		const i = this.getTrackById(e);
		if (i) return i.samples;
	}
	getTrackSample(e, i) {
		const s = this.getTrackById(e);
		return this.getSample(s, i);
	}
	releaseUsedSamples(e, i) {
		let s = 0;
		const r = this.getTrackById(e);
		r.lastValidSample || (r.lastValidSample = 0);
		for (let n = r.lastValidSample; n < i; n++) s += this.releaseSample(r, n);
		f.info("ISOFile", "Track #" + e + " released samples up to " + i + " (released size: " + s + ", remaining: " + this.samplesDataSize + ")"), r.lastValidSample = i;
	}
	start() {
		this.sampleProcessingStarted = !0, this.processSamples(!1);
	}
	stop() {
		this.sampleProcessingStarted = !1;
	}
	flush() {
		f.info("ISOFile", "Flushing remaining samples"), this.updateSampleLists(), this.processSamples(!0), this.stream.cleanBuffers(), this.stream.logBufferLevel(!0);
	}
	seekTrack(e, i, s) {
		let r = 0, n = 0, a;
		if (s.samples.length === 0) return f.info("ISOFile", "No sample in track, cannot seek! Using time " + f.getDurationString(0, 1) + " and offset: 0"), {
			offset: 0,
			time: 0
		};
		for (let l = 0; l < s.samples.length; l++) {
			const h = s.samples[l];
			if (l === 0) n = 0, a = h.timescale;
			else if (h.cts > e * h.timescale) {
				n = l - 1;
				break;
			}
			i && h.is_sync && (r = l);
		}
		for (i && (n = r), e = s.samples[n].cts, s.nextSample = n, this.resetFragmentedTrackStateAfterSeek(s, n), this.resetExtractedTrackStateAfterSeek(s); s.samples[n].alreadyRead === s.samples[n].size && s.samples[n + 1];) n++;
		const o = s.samples[n].offset + s.samples[n].alreadyRead;
		return f.info("ISOFile", "Seeking to " + (i ? "RAP" : "") + " sample #" + s.nextSample + " on track " + s.tkhd.track_id + ", time " + f.getDurationString(e, a) + " and offset: " + o), {
			offset: o,
			time: e / a
		};
	}
	resetFragmentedTrackStateAfterSeek(e, i) {
		const s = this.fragmentedTracks.find((r) => r.trak === e);
		s && (s.state.lastFragmentSampleNumber = i, s.state.lastSegmentSampleNumber = i, s.state.accumulatedSize = 0, s.segmentStream = void 0);
	}
	resetExtractedTrackStateAfterSeek(e) {
		const i = this.extractedTracks.find((s) => s.trak === e);
		i && (i.samples = []);
	}
	getTrackDuration(e) {
		if (!e.samples) return 1 / 0;
		if (e.samples.length === 0) return 0;
		const i = e.samples[e.samples.length - 1];
		return (i.cts + i.duration) / i.timescale;
	}
	seek(e, i) {
		const s = this.moov;
		let r = {
			offset: 1 / 0,
			time: 1 / 0
		};
		if (this.moov) {
			for (let n = 0; n < s.traks.length; n++) {
				const a = s.traks[n];
				if (e > this.getTrackDuration(a)) continue;
				const o = this.seekTrack(e, i, a);
				o.offset < r.offset && (r.offset = o.offset), o.time < r.time && (r.time = o.time);
			}
			return f.info("ISOFile", "Seeking at time " + f.getDurationString(r.time, 1) + " needs a buffer with a fileStart position of " + r.offset), r.offset === 1 / 0 ? r = {
				offset: this.nextParsePosition,
				time: 0
			} : r.offset = this.stream.getEndFilePositionAfter(r.offset), f.info("ISOFile", "Adjusted seek position (after checking data already in buffer): " + r.offset), r;
		} else throw new Error("Cannot seek: moov not received!");
	}
	equal(e) {
		let i = 0;
		for (; i < this.boxes.length && i < e.boxes.length;) {
			if (!fi(this.boxes[i], e.boxes[i])) return !1;
			i++;
		}
		return !0;
	}
	write(e) {
		for (let i = 0; i < this.boxes.length; i++) this.boxes[i].write(e);
	}
	createFragment(e, i, s, r) {
		if (s < i) return f.warn("ISOFile", `Skipping fragment creation on track #${e}: invalid sample range [${i}, ${s}]`), r || new Q();
		const n = [];
		for (let c = i; c <= s; c++) {
			const u = this.getTrackById(e), m = this.getSample(u, c);
			if (!m) {
				this.setNextSeekPositionFromSample(u.samples[c]);
				return;
			}
			n.push(m);
		}
		const a = r || new Q(), o = this.createMoof(n);
		o.write(a), o.trafs[0].truns[0].data_offset = o.size + 8, f.debug("MP4Box", "Adjusting data_offset with new value " + o.trafs[0].truns[0].data_offset), a.adjustUint32(o.trafs[0].truns[0].data_offset_position, o.trafs[0].truns[0].data_offset);
		const l = new te();
		l.stream = new Zt();
		let h = 0;
		for (const c of n) if (c.data) {
			const u = xt.fromArrayBuffer(c.data.buffer, h);
			l.stream.insertBuffer(u), h += c.data.byteLength;
		}
		return l.write(a), a;
	}
	static writeInitializationSegment(e, i, s, r) {
		f.debug("ISOFile", "Generating initialization segment");
		const n = new Q();
		e.write(n);
		const a = rt.normalizeAudioSampleEntriesForMSEFragmentedInit(i.traks, r);
		try {
			const o = i.addBox(new Ce());
			if (s) {
				const l = o.addBox(new Ei());
				l.fragment_duration = s;
			}
			for (let l = 0; l < i.traks.length; l++) {
				const h = o.addBox(new Ie());
				h.track_id = i.traks[l].tkhd.track_id, h.default_sample_description_index = 1, h.default_sample_duration = i.traks[l].samples[0]?.duration ?? 0, h.default_sample_size = 0, h.default_sample_flags = 65536;
			}
			i.write(n);
		} finally {
			for (let o = a.length - 1; o >= 0; o--) a[o]();
		}
		return n.buffer;
	}
	save(e) {
		const i = new Q();
		return i.isofile = this, this.write(i), i.save(e);
	}
	getBuffer() {
		const e = new Q();
		return e.isofile = this, this.write(e), e;
	}
	static normalizeAudioSampleEntriesForMSEFragmentedInit(e, i) {
		const s = [];
		for (const r of e) if (i?.has(r.tkhd.track_id)) for (const n of r.mdia.minf.stbl.stsd?.entries ?? []) {
			if (!(n instanceof Pi)) continue;
			const a = n.wave?.esds;
			if (n.esds || !a) continue;
			const o = n.esds, l = n.wave, h = n.boxes;
			s.push(() => {
				n.esds = o, n.wave = l, n.boxes = h;
			});
			const c = Array.isArray(n.boxes) ? n.boxes.filter((u) => u?.type !== "wave" && u?.type !== "esds") : [];
			n.esds = a, n.boxes = [...c, a], n.wave = void 0;
		}
		return s;
	}
	initializeSegmentation(e) {
		if (this.onSegment || f.warn("MP4Box", "No segmentation callback set!"), e !== void 0 && e !== "combined" && e !== "per-track") throw new Error(`Invalid segmentation mode: ${e}`);
		this.isFragmentationInitialized || (this.isFragmentationInitialized = !0, this.resetTables());
		const i = [];
		for (const a of this.fragmentedTracks) {
			const o = this.getTrackById(a.id);
			if (!o) {
				f.warn("ISOFile", `Track with id ${a.id} not found, skipping fragmentation initialization`);
				continue;
			}
			i.push({
				id: a.id,
				user: a.user,
				trak: o
			});
		}
		const s = this.moov?.mvex?.mehd?.fragment_duration, r = new Set(this.fragmentedTracks.filter((a) => a.normalizeAudioSampleEntriesForMSE !== !1).map((a) => a.id));
		if (e === "per-track") return i.map(({ id: a, user: o, trak: l }) => {
			const h = new ie();
			return h.addBox(this.moov.mvhd), h.addBox(l), {
				id: a,
				user: o,
				buffer: rt.writeInitializationSegment(this.ftyp, h, s, r)
			};
		});
		const n = new ie();
		n.addBox(this.moov.mvhd);
		for (const a of i) n.addBox(a.trak);
		return {
			tracks: i.map(({ id: a, user: o }) => ({
				id: a,
				user: o
			})),
			buffer: rt.writeInitializationSegment(this.ftyp, n, s, r)
		};
	}
	resetTables() {
		this.initial_duration = this.moov.mvhd.duration, this.moov.mvhd.duration = 0;
		for (let e = 0; e < this.moov.traks.length; e++) {
			const i = this.moov.traks[e];
			i.tkhd.duration = 0, i.mdia.mdhd.duration = 0;
			const s = i.mdia.minf.stbl.stco || i.mdia.minf.stbl.co64;
			s.chunk_offsets = [];
			const r = i.mdia.minf.stbl.stsc;
			r.first_chunk = [], r.samples_per_chunk = [], r.sample_description_index = [];
			const n = i.mdia.minf.stbl.stsz || i.mdia.minf.stbl.stz2;
			n.sample_sizes = [];
			const a = i.mdia.minf.stbl.stts;
			a.sample_counts = [], a.sample_deltas = [];
			const o = i.mdia.minf.stbl.ctts;
			o && (o.sample_counts = [], o.sample_offsets = []);
			const l = i.mdia.minf.stbl.stss, h = i.mdia.minf.stbl.boxes.indexOf(l);
			h !== -1 && (i.mdia.minf.stbl.boxes[h] = void 0);
		}
	}
	static initSampleGroups(e, i, s, r, n) {
		i && (i.sample_groups_info = []), e.sample_groups_info || (e.sample_groups_info = []);
		for (let a = 0; a < s.length; a++) {
			const o = s[a].grouping_type + "/" + s[a].grouping_type_parameter, l = new ze(s[a].grouping_type, s[a].grouping_type_parameter, s[a]);
			i && (i.sample_groups_info[o] = l), e.sample_groups_info[o] || (e.sample_groups_info[o] = l);
			for (let h = 0; h < r.length; h++) r[h].grouping_type === s[a].grouping_type && (l.description = r[h], l.description.used = !0);
			if (n) for (let h = 0; h < n.length; h++) n[h].grouping_type === s[a].grouping_type && (l.fragment_description = n[h], l.fragment_description.used = !0, l.is_fragment = !0);
		}
		if (i) {
			if (n) {
				for (let a = 0; a < n.length; a++) if (!n[a].used && n[a].version >= 2) {
					const o = n[a].grouping_type + "/0", l = new ze(n[a].grouping_type, 0);
					l.is_fragment = !0, i.sample_groups_info[o] || (i.sample_groups_info[o] = l);
				}
			}
		} else for (let a = 0; a < r.length; a++) if (!r[a].used && r[a].version >= 2) {
			const o = r[a].grouping_type + "/0", l = new ze(r[a].grouping_type, 0);
			e.sample_groups_info[o] || (e.sample_groups_info[o] = l);
		}
	}
	static setSampleGroupProperties(e, i, s, r) {
		i.sample_groups = [];
		for (const n in r) if (i.sample_groups[n] = {
			grouping_type: r[n].grouping_type,
			grouping_type_parameter: r[n].grouping_type_parameter
		}, s >= r[n].last_sample_in_run && (r[n].last_sample_in_run < 0 && (r[n].last_sample_in_run = 0), r[n].entry_index++, r[n].entry_index <= r[n].sbgp.entries.length - 1 && (r[n].last_sample_in_run += r[n].sbgp.entries[r[n].entry_index].sample_count)), r[n].entry_index <= r[n].sbgp.entries.length - 1 ? i.sample_groups[n].group_description_index = r[n].sbgp.entries[r[n].entry_index].group_description_index : i.sample_groups[n].group_description_index = -1, i.sample_groups[n].group_description_index !== 0) {
			let a;
			if (r[n].fragment_description ? a = r[n].fragment_description : a = r[n].description, i.sample_groups[n].group_description_index > 0) {
				let o;
				i.sample_groups[n].group_description_index > 65535 ? o = (i.sample_groups[n].group_description_index >> 16) - 1 : o = i.sample_groups[n].group_description_index - 1, a && o >= 0 && (i.sample_groups[n].description = a.entries[o]);
			} else a && a.version >= 2 && a.default_group_description_index > 0 && (i.sample_groups[n].description = a.entries[a.default_group_description_index - 1]);
		}
	}
	static process_sdtp(e, i, s) {
		i && (e ? (i.is_leading = e.is_leading[s], i.depends_on = e.sample_depends_on[s], i.is_depended_on = e.sample_is_depended_on[s], i.has_redundancy = e.sample_has_redundancy[s]) : (i.is_leading = 0, i.depends_on = 0, i.is_depended_on = 0, i.has_redundancy = 0));
	}
	buildSampleLists() {
		for (let e = 0; e < this.moov.traks.length; e++) this.buildTrakSampleLists(this.moov.traks[e]);
	}
	buildTrakSampleLists(e) {
		let i, s, r, n, a, o;
		e.samples = [], e.samples_duration = 0, e.samples_size = 0;
		const l = e.mdia.minf.stbl.stco || e.mdia.minf.stbl.co64, h = e.mdia.minf.stbl.stsc, c = e.mdia.minf.stbl.stsz || e.mdia.minf.stbl.stz2, u = e.mdia.minf.stbl.stts, m = e.mdia.minf.stbl.ctts, v = e.mdia.minf.stbl.stss, y = e.mdia.minf.stbl.stsd, x = e.mdia.minf.stbl.subs, T = e.mdia.minf.stbl.stdp, A = e.mdia.minf.stbl.sbgps, O = e.mdia.minf.stbl.sgpds;
		let F = -1, U = -1, D = -1, dt = -1, mt = 0, K = 0, it = 0;
		if (rt.initSampleGroups(e, void 0, A, O), !(typeof c > "u")) {
			for (i = 0; i < c.sample_sizes.length; i++) {
				const S = {
					number: i,
					track_id: e.tkhd.track_id,
					timescale: e.mdia.mdhd.timescale,
					alreadyRead: 0,
					size: c.sample_sizes[i]
				};
				e.samples[i] = S, e.samples_size += S.size, i === 0 ? (r = 1, s = 0, S.chunk_index = r, S.chunk_run_index = s, o = h.samples_per_chunk[s], a = 0, s + 1 < h.first_chunk.length ? n = h.first_chunk[s + 1] - 1 : n = 1 / 0) : i < o ? (S.chunk_index = r, S.chunk_run_index = s) : (r++, S.chunk_index = r, a = 0, r <= n || (s++, s + 1 < h.first_chunk.length ? n = h.first_chunk[s + 1] - 1 : n = 1 / 0), S.chunk_run_index = s, o += h.samples_per_chunk[s]), S.description_index = h.sample_description_index[S.chunk_run_index] - 1, S.description = y.entries[S.description_index], S.offset = l.chunk_offsets[S.chunk_index - 1] + a, a += S.size, i > F && (U++, F < 0 && (F = 0), F += u.sample_counts[U]), i > 0 ? (e.samples[i - 1].duration = u.sample_deltas[U], e.samples_duration += e.samples[i - 1].duration, S.dts = e.samples[i - 1].dts + e.samples[i - 1].duration) : S.dts = 0, m ? (i >= D && (dt++, D < 0 && (D = 0), D += m.sample_counts[dt]), S.cts = e.samples[i].dts + m.sample_offsets[dt]) : S.cts = S.dts, v ? (i === v.sample_numbers[mt] - 1 ? (S.is_sync = !0, mt++) : (S.is_sync = !1, S.degradation_priority = 0), x && x.entries[K].sample_delta + it === i + 1 && (S.subsamples = x.entries[K].subsamples, it += x.entries[K].sample_delta, K++)) : S.is_sync = !0, rt.process_sdtp(e.mdia.minf.stbl.sdtp, S, S.number), T ? S.degradation_priority = T.priority[i] : S.degradation_priority = 0, x && x.entries[K].sample_delta + it === i && (S.subsamples = x.entries[K].subsamples, it += x.entries[K].sample_delta), (A.length > 0 || O.length > 0) && rt.setSampleGroupProperties(e, S, i, e.sample_groups_info);
			}
			i > 0 && (e.samples[i - 1].duration = Math.max(e.mdia.mdhd.duration - e.samples[i - 1].dts, 0), e.samples_duration += e.samples[i - 1].duration);
		}
	}
	updateSampleLists() {
		let e, i, s, r, n;
		if (this.moov !== void 0) for (; this.lastMoofIndex < this.moofs.length;) {
			const a = this.moofs[this.lastMoofIndex];
			if (this.lastMoofIndex++, a.type === "moof") {
				const o = a;
				for (let l = 0; l < o.trafs.length; l++) {
					const h = o.trafs[l], c = this.getTrackById(h.tfhd.track_id), u = this.getTrexById(h.tfhd.track_id);
					h.tfhd.flags & 2 ? e = h.tfhd.default_sample_description_index : e = u ? u.default_sample_description_index : 1, h.tfhd.flags & 8 ? i = h.tfhd.default_sample_duration : i = u ? u.default_sample_duration : 0, h.tfhd.flags & 16 ? s = h.tfhd.default_sample_size : s = u ? u.default_sample_size : 0, h.tfhd.flags & 32 ? r = h.tfhd.default_sample_flags : r = u ? u.default_sample_flags : 0, h.sample_number = 0, h.sbgps.length > 0 && rt.initSampleGroups(c, h, h.sbgps, c.mdia.minf.stbl.sgpds, h.sgpds);
					let m;
					h.tfhd.flags & 1 ? m = h.tfhd.base_data_offset : h.tfhd.flags & 131072 || l === 0 ? m = o.start : m = n, n = m;
					for (let v = 0; v < h.truns.length; v++) {
						const y = h.truns[v];
						y.flags & 1 && (n = m + y.data_offset);
						for (let x = 0; x < y.sample_count; x++) {
							const T = e - 1;
							let A = r;
							y.flags & 1024 ? A = y.sample_flags[x] : x === 0 && y.flags & 4 && (A = y.first_sample_flags);
							let O = s;
							y.flags & 512 && (O = y.sample_size[x]), c.samples_size += O;
							let F = i;
							y.flags & 256 && (F = y.sample_duration[x]), c.samples_duration += F;
							let U;
							c.first_traf_merged || x > 0 ? U = c.samples[c.samples.length - 1].dts + c.samples[c.samples.length - 1].duration : (h.tfdt ? U = h.tfdt.baseMediaDecodeTime : U = 0, c.first_traf_merged = !0);
							let D = U;
							y.flags & 2048 && (D = U + y.sample_composition_time_offset[x]);
							const dt = n;
							n += O;
							const mt = h.sample_number;
							h.sample_number++;
							const K = {
								cts: D,
								description_index: T,
								description: c.mdia.minf.stbl.stsd.entries[T],
								dts: U,
								duration: F,
								moof_number: this.lastMoofIndex,
								number_in_traf: mt,
								number: c.samples.length,
								offset: dt,
								size: O,
								alreadyRead: 0,
								timescale: c.mdia.mdhd.timescale,
								track_id: c.tkhd.track_id,
								is_sync: !(A >> 16 & 1),
								is_leading: A >> 26 & 3,
								depends_on: A >> 24 & 3,
								is_depended_on: A >> 22 & 3,
								has_redundancy: A >> 20 & 3,
								degradation_priority: A & 65535
							};
							h.first_sample_index = c.samples.length, c.samples.push(K), (h.sbgps.length > 0 || h.sgpds.length > 0 || c.mdia.minf.stbl.sbgps.length > 0 || c.mdia.minf.stbl.sgpds.length > 0) && rt.setSampleGroupProperties(c, K, K.number_in_traf, h.sample_groups_info);
						}
					}
					if (h.subs) {
						c.has_fragment_subsamples = !0;
						let v = h.first_sample_index;
						for (let y = 0; y < h.subs.entries.length; y++) {
							v += h.subs.entries[y].sample_delta;
							const x = c.samples[v - 1];
							x.subsamples = h.subs.entries[y].subsamples;
						}
					}
				}
			}
		}
	}
	getSample(e, i) {
		const s = e.samples[i];
		if (this.moov) {
			if (!s.data) s.data = new Uint8Array(s.size), s.alreadyRead = 0, this.samplesDataSize += s.size, f.debug("ISOFile", "Allocating sample #" + i + " on track #" + e.tkhd.track_id + " of size " + s.size + " (total: " + this.samplesDataSize + ")");
			else if (s.alreadyRead === s.size) return s;
			for (;;) {
				let r = this.stream, n = r.findPosition(!0, s.offset + s.alreadyRead, !1), a, o;
				if (n > -1) a = r.buffers[n], o = a.fileStart;
				else for (const l of this.mdats) {
					if (!l.stream) {
						f.debug("ISOFile", "mdat stream not yet fully read for #" + this.mdats.indexOf(l) + " mdat");
						continue;
					}
					if (n = l.stream.findPosition(!0, s.offset + s.alreadyRead - l.start - l.hdr_size, !1), n > -1) {
						r = l.stream, a = l.stream.buffers[n], o = l.start + l.hdr_size + a.fileStart;
						break;
					}
				}
				if (a) {
					const l = a.byteLength - (s.offset + s.alreadyRead - o);
					if (s.size - s.alreadyRead <= l) return f.debug("ISOFile", "Getting sample #" + i + " data (alreadyRead: " + s.alreadyRead + " offset: " + (s.offset + s.alreadyRead - o) + " read size: " + (s.size - s.alreadyRead) + " full size: " + s.size + ")"), Q.memcpy(s.data.buffer, s.alreadyRead, a, s.offset + s.alreadyRead - o, s.size - s.alreadyRead), a.usedBytes += s.size - s.alreadyRead, r.logBufferLevel(), s.alreadyRead = s.size, s;
					if (l === 0) return;
					f.debug("ISOFile", "Getting sample #" + i + " partial data (alreadyRead: " + s.alreadyRead + " offset: " + (s.offset + s.alreadyRead - o) + " read size: " + l + " full size: " + s.size + ")"), Q.memcpy(s.data.buffer, s.alreadyRead, a, s.offset + s.alreadyRead - o, l), s.alreadyRead += l, a.usedBytes += l, r.logBufferLevel();
				} else return;
			}
		}
	}
	releaseSample(e, i) {
		const s = e.samples[i];
		return s.data ? (this.samplesDataSize -= s.size, s.data = void 0, s.alreadyRead = 0, s.size) : 0;
	}
	getAllocatedSampleDataSize() {
		return this.samplesDataSize;
	}
	getCodecs() {
		let e = "";
		for (let i = 0; i < this.moov.traks.length; i++) {
			const s = this.moov.traks[i];
			i > 0 && (e += ","), e += s.mdia.minf.stbl.stsd.entries[0].getCodec();
		}
		return e;
	}
	getTrexById(e) {
		if (!(!this.moov || !this.moov.mvex)) for (let i = 0; i < this.moov.mvex.trexs.length; i++) {
			const s = this.moov.mvex.trexs[i];
			if (s.track_id === e) return s;
		}
	}
	getTrackById(e) {
		if (this.moov) for (let i = 0; i < this.moov.traks.length; i++) {
			const s = this.moov.traks[i];
			if (s.tkhd.track_id === e) return s;
		}
	}
	flattenItemInfo() {
		const e = this.items, i = this.entity_groups, s = this.meta;
		if (!(!s || !s.hdlr || !s.iinf)) {
			for (let r = 0; r < s.iinf.item_infos.length; r++) {
				const n = s.iinf.item_infos[r].item_ID;
				e[n] = {
					id: n,
					name: s.iinf.item_infos[r].item_name,
					ref_to: [],
					content_type: s.iinf.item_infos[r].content_type,
					content_encoding: s.iinf.item_infos[r].content_encoding,
					item_uri_type: s.iinf.item_infos[r].item_uri_type,
					type: s.iinf.item_infos[r].item_type ? s.iinf.item_infos[r].item_type : "mime",
					protection: s.iinf.item_infos[r].item_protection_index > 0 ? s.ipro.protections[s.iinf.item_infos[r].item_protection_index - 1] : void 0
				};
			}
			if (s.grpl) for (let r = 0; r < s.grpl.boxes.length; r++) {
				const n = s.grpl.boxes[r];
				i[n.group_id] = {
					id: n.group_id,
					entity_ids: n.entity_ids,
					type: n.type
				};
			}
			if (s.iloc) for (let r = 0; r < s.iloc.items.length; r++) {
				const n = s.iloc.items[r], a = e[n.item_ID];
				n.data_reference_index !== 0 && (f.warn("Item storage with reference to other files: not supported"), a.source = s.dinf.boxes[n.data_reference_index - 1]), a.extents = [], a.size = 0;
				for (let o = 0; o < n.extents.length; o++) a.extents[o] = {
					offset: n.extents[o].extent_offset + n.base_offset,
					length: n.extents[o].extent_length,
					alreadyRead: 0
				}, n.construction_method === 1 && (a.extents[o].offset += s.idat.start + s.idat.hdr_size), a.size += a.extents[o].length;
			}
			if (s.pitm) {
				const r = s.pitm.item_id;
				e[r] ? e[r].primary = !0 : f.warn("ISOFile", "Primary item_id #" + r + " does not exist in items");
			}
			if (s.iref) for (let r = 0; r < s.iref.references.length; r++) {
				const n = s.iref.references[r];
				for (let a = 0; a < n.references.length; a++) e[n.from_item_ID].ref_to.push({
					type: n.type,
					id: n.references[a]
				});
			}
			if (s.iprp) for (let r = 0; r < s.iprp.ipmas.length; r++) {
				const n = s.iprp.ipmas[r];
				for (let a = 0; a < n.associations.length; a++) {
					const o = n.associations[a], l = e[o.id] ?? i[o.id];
					if (l) {
						l.properties === void 0 && (l.properties = { boxes: [] });
						for (let h = 0; h < o.props.length; h++) {
							const c = o.props[h];
							if (c.property_index > 0 && c.property_index - 1 < s.iprp.ipco.boxes.length) {
								const u = s.iprp.ipco.boxes[c.property_index - 1];
								l.properties[u.type] = u, l.properties.boxes.push(u);
							}
						}
					}
				}
			}
		}
	}
	getItem(e) {
		if (!this.meta) return;
		const i = this.items[e];
		if (!i.data && i.size) i.data = new Uint8Array(i.size), i.alreadyRead = 0, this.itemsDataSize += i.size, f.debug("ISOFile", "Allocating item #" + e + " of size " + i.size + " (total: " + this.itemsDataSize + ")");
		else if (i.alreadyRead === i.size) return i;
		for (let s = 0; s < i.extents.length; s++) {
			const r = i.extents[s];
			if (r.alreadyRead !== r.length) {
				const n = this.stream.findPosition(!0, r.offset + r.alreadyRead, !1);
				if (n > -1) {
					const a = this.stream.buffers[n], o = a.byteLength - (r.offset + r.alreadyRead - a.fileStart);
					if (r.length - r.alreadyRead <= o) f.debug("ISOFile", "Getting item #" + e + " extent #" + s + " data (alreadyRead: " + r.alreadyRead + " offset: " + (r.offset + r.alreadyRead - a.fileStart) + " read size: " + (r.length - r.alreadyRead) + " full extent size: " + r.length + " full item size: " + i.size + ")"), Q.memcpy(i.data.buffer, i.alreadyRead, a, r.offset + r.alreadyRead - a.fileStart, r.length - r.alreadyRead), (!this.parsingMdat || this.discardMdatData) && (a.usedBytes += r.length - r.alreadyRead), this.stream.logBufferLevel(), i.alreadyRead += r.length - r.alreadyRead, r.alreadyRead = r.length;
					else {
						f.debug("ISOFile", "Getting item #" + e + " extent #" + s + " partial data (alreadyRead: " + r.alreadyRead + " offset: " + (r.offset + r.alreadyRead - a.fileStart) + " read size: " + o + " full extent size: " + r.length + " full item size: " + i.size + ")"), Q.memcpy(i.data.buffer, i.alreadyRead, a, r.offset + r.alreadyRead - a.fileStart, o), r.alreadyRead += o, i.alreadyRead += o, (!this.parsingMdat || this.discardMdatData) && (a.usedBytes += o), this.stream.logBufferLevel();
						return;
					}
				} else return;
			}
		}
		if (i.alreadyRead === i.size) return i;
	}
	releaseItem(e) {
		const i = this.items[e];
		if (i.data) {
			this.itemsDataSize -= i.size, i.data = void 0, i.alreadyRead = 0;
			for (let s = 0; s < i.extents.length; s++) {
				const r = i.extents[s];
				r.alreadyRead = 0;
			}
			return i.size;
		} else return 0;
	}
	processItems(e) {
		for (const i in this.items) {
			const s = this.items[i];
			this.getItem(s.id), e && !s.sent && (e(s), s.sent = !0, s.data = void 0);
		}
	}
	hasItem(e) {
		for (const i in this.items) {
			const s = this.items[i];
			if (s.name === e) return s.id;
		}
		return -1;
	}
	getMetaHandler() {
		if (this.meta) return this.meta.hdlr.handler;
	}
	getPrimaryItem() {
		if (this.meta && this.meta.pitm) return this.getItem(this.meta.pitm.item_id);
	}
	itemToFragmentedTrackFile({ itemId: e } = {}) {
		let i;
		if (e ? i = this.getItem(e) : i = this.getPrimaryItem(), !i) return;
		const s = new rt();
		s.discardMdatData = !1;
		const r = {
			type: i.type,
			description_boxes: i.properties.boxes
		};
		i.properties.ispe && (r.width = i.properties.ispe.image_width, r.height = i.properties.ispe.image_height);
		const n = s.addTrack(r);
		if (n) return s.addSample(n, i.data), s;
	}
	processIncompleteBox(e) {
		if (e.type === "mdat") {
			const i = new te(e.size);
			return this.parsingMdat = i, this.boxes.push(i), this.mdats.push(i), i.start = e.start, i.hdr_size = e.hdr_size, i.original_size = e.original_size, this.stream.addUsedBytes(i.hdr_size), this.lastBoxStartPosition = i.start + i.size, this.stream.seek(i.start + i.size, !1, this.discardMdatData) ? (this.transferMdatData(), this.parsingMdat = void 0, !0) : (this.moovStartFound ? this.nextParsePosition = this.stream.findEndContiguousBuf() : this.nextParsePosition = i.start + i.size, !1);
		} else return e.type === "moov" && (this.moovStartFound = !0, this.mdats.length === 0 && (this.isProgressive = !0)), this.stream.mergeNextBuffer && this.stream.mergeNextBuffer() ? (this.nextParsePosition = this.stream.getEndPosition(), !0) : (e.type ? this.moovStartFound ? this.nextParsePosition = this.stream.getEndPosition() : this.nextParsePosition = this.stream.getPosition() + e.size : this.nextParsePosition = this.stream.getEndPosition(), !1);
	}
	hasIncompleteMdat() {
		return this.parsingMdat !== void 0;
	}
	transferMdatData(e) {
		const i = e ?? this.parsingMdat;
		if (this.discardMdatData) {
			f.debug("ISOFile", "Discarding 'mdat' data, not transferring it to the mdat box stream");
			return;
		}
		if (!i) {
			f.warn("ISOFile", "Cannot transfer 'mdat' data, no mdat box is being parsed");
			return;
		}
		const s = this.stream.findPosition(!0, i.start + i.hdr_size, !1), r = this.stream.findPosition(!0, i.start + i.size, !1);
		if (s === -1 || r === -1) {
			f.warn("ISOFile", "Cannot transfer 'mdat' data, start or end buffer not found");
			return;
		}
		i.stream = new Zt();
		for (let n = s; n <= r; n++) {
			const a = this.stream.buffers[n], o = n === s ? i.start + i.hdr_size - a.fileStart : 0, l = n === r ? i.start + i.size - a.fileStart : a.byteLength;
			if (l > o) {
				f.debug("ISOFile", "Transferring 'mdat' data from buffer #" + n + " (" + o + " to " + l + ")");
				const h = l - o, c = new xt(h), u = i.stream.getAbsoluteEndPosition();
				Q.memcpy(c, 0, a, o, h), c.fileStart = u, i.stream.insertBuffer(c), a.usedBytes += h;
			}
		}
	}
	processIncompleteMdat() {
		const e = this.parsingMdat;
		return this.stream.seek(e.start + e.size, !1, this.discardMdatData) ? (f.debug("ISOFile", "Found 'mdat' end in buffered data"), this.transferMdatData(), this.parsingMdat = void 0, !0) : (this.nextParsePosition = this.stream.findEndContiguousBuf(), !1);
	}
	restoreParsePosition() {
		return this.stream.seek(this.lastBoxStartPosition, !0, this.discardMdatData);
	}
	saveParsePosition() {
		this.lastBoxStartPosition = this.stream.getPosition();
	}
	updateUsedBytes(e, i) {
		this.stream.addUsedBytes && (e.type === "mdat" ? (this.stream.addUsedBytes(e.hdr_size), this.discardMdatData && this.stream.addUsedBytes(e.size - e.hdr_size)) : this.stream.addUsedBytes(e.size));
	}
	addBox(e) {
		return _.prototype.addBox.call(this, e);
	}
	init(e = {}) {
		const i = this.addBox(new Si());
		i.major_brand = e.brands && e.brands[0] || "iso4", i.minor_version = 0, i.compatible_brands = e.brands || ["iso4"];
		const s = this.addBox(new ie());
		s.addBox(new Ce());
		const r = s.addBox(new Ti());
		return r.timescale = e.timescale || 600, r.rate = e.rate || 65536, r.creation_time = 0, r.modification_time = 0, r.duration = e.duration || 0, r.volume = e.width ? 0 : 256, r.matrix = [
			65536,
			0,
			0,
			0,
			65536,
			0,
			0,
			0,
			0x40000000
		], r.next_track_id = 1, this;
	}
	addTrack(e = {}) {
		this.moov || this.init(e);
		const i = e || {};
		i.width = i.width || 320, i.height = i.height || 320, i.id = i.id || this.moov.mvhd.next_track_id, i.type = i.type || "avc1";
		const s = this.moov.addBox(new _i());
		this.moov.mvhd.next_track_id = i.id + 1;
		const r = s.addBox(new Wi());
		r.flags = 7, r.creation_time = 0, r.modification_time = 0, r.track_id = i.id, r.duration = i.duration || 0, r.layer = i.layer || 0, r.alternate_group = 0, r.volume = 1, r.matrix = [
			65536,
			0,
			0,
			0,
			65536,
			0,
			0,
			0,
			0x40000000
		], r.width = i.width << 16, r.height = i.height << 16;
		const n = s.addBox(new mi()), a = n.addBox(new ki());
		a.creation_time = 0, a.modification_time = 0, a.timescale = i.timescale || 1, a.duration = i.media_duration || 0, a.language = i.language || "und";
		const o = n.addBox(new Ui());
		o.handler = i.hdlr || "vide", o.name = i.name || "Track created with MP4Box.js";
		const l = n.addBox(new Bi());
		l.extended_language = i.language || "fr-FR";
		const h = n.addBox(new gi()), c = X.sampleEntry[i.type];
		if (!c) return;
		const u = new c();
		if (u.data_reference_index = 1, u instanceof M) {
			const U = u, D = h.addBox(new Yi());
			D.graphicsmode = 0, D.opcolor = [
				0,
				0,
				0
			], U.width = i.width, U.height = i.height, U.horizresolution = 72 << 16, U.vertresolution = 72 << 16, U.frame_count = 1, U.compressorname = i.type + " Compressor", U.depth = 24, i.avcDecoderConfigRecord ? U.addBox(new ui(i.avcDecoderConfigRecord.byteLength)).parse(new Q(i.avcDecoderConfigRecord)) : i.hevcDecoderConfigRecord && U.addBox(new zi(i.hevcDecoderConfigRecord.byteLength)).parse(new Q(i.hevcDecoderConfigRecord));
		} else if (u instanceof q) {
			const U = u, D = h.addBox(new Di());
			D.balance = i.balance || 0, U.channel_count = i.channel_count || 2, U.samplesize = i.samplesize || 16, U.samplerate = i.samplerate || 65536;
		} else u instanceof ai ? h.addBox(new pi()) : u instanceof zt ? (h.addBox(new Li()), u instanceof Mi && (u.namespace = i.namespace || "nonamespace", u.schema_location = i.schema_location || "", u.auxiliary_mime_types = i.auxiliary_mime_types || "")) : u instanceof At ? h.addBox(new ee()) : u instanceof He ? h.addBox(new ee()) : h.addBox(new ee());
		i.description && u.addBox.call(u, i.description), i.description_boxes && i.description_boxes.forEach(function(U) {
			u.addBox.call(u, U);
		});
		const m = h.addBox(new xi()).addBox(new wi()), v = new qi();
		v.flags = 1, m.addEntry(v);
		const y = h.addBox(new bi());
		y.addBox(new Ni()).addEntry(u);
		const x = y.addBox(new Vi());
		x.sample_counts = [], x.sample_deltas = [];
		const T = y.addBox(new Ri());
		T.first_chunk = [], T.samples_per_chunk = [], T.sample_description_index = [];
		const A = y.addBox(new Oi());
		A.chunk_offsets = [];
		const O = y.addBox(new Hi());
		O.sample_sizes = [];
		const F = this.moov.mvex.addBox(new Ie());
		return F.track_id = i.id, F.default_sample_description_index = i.default_sample_description_index || 1, F.default_sample_duration = i.default_sample_duration || 0, F.default_sample_size = i.default_sample_size || 0, F.default_sample_flags = i.default_sample_flags || 0, this.buildTrakSampleLists(s), i.id;
	}
	addSample(e, i, { sample_description_index: s, duration: r = 1, cts: n = 0, dts: a = 0, is_sync: o = !1, is_leading: l = 0, depends_on: h = 0, is_depended_on: c = 0, has_redundancy: u = 0, degradation_priority: m = 0, subsamples: v, offset: y = 0 } = {}) {
		const x = this.getTrackById(e);
		if (x === void 0) return;
		const T = s ? s - 1 : 0, A = {
			number: x.samples.length,
			track_id: x.tkhd.track_id,
			timescale: x.mdia.mdhd.timescale,
			description_index: T,
			description: x.mdia.minf.stbl.stsd.entries[T],
			data: i,
			size: i.byteLength,
			alreadyRead: i.byteLength,
			duration: r,
			cts: n,
			dts: a,
			is_sync: o,
			is_leading: l,
			depends_on: h,
			is_depended_on: c,
			has_redundancy: u,
			degradation_priority: m,
			offset: y,
			subsamples: v
		};
		x.samples.push(A), x.samples_size += A.size, x.samples_duration += A.duration, x.first_dts === void 0 && (x.first_dts = a), this.processSamples();
		const O = this.addBox(this.createMoof([A]));
		O.computeSize(), O.trafs[0].truns[0].data_offset = O.size + 8;
		const F = this.addBox(new te());
		return F.data = new Uint8Array(i), A;
	}
	createMoof(e) {
		if (e.length === 0) return;
		if (e.some((c) => c.track_id !== e[0].track_id)) throw new Error("Cannot create moof for samples from different tracks: " + e.map((c) => c.track_id).join(", "));
		const i = e[0].track_id, s = this.getTrackById(i);
		if (!s) throw new Error("Cannot create moof for non-existing track: " + i);
		const r = new yi(), n = r.addBox(new Ii());
		n.sequence_number = ++this.nextMoofNumber;
		const a = r.addBox(new vi()), o = a.addBox(new ji());
		o.track_id = i, o.flags = Fs;
		const l = a.addBox(new Gi());
		l.baseMediaDecodeTime = e[0].dts - (s.first_dts || 0);
		const h = a.addBox(new $i());
		h.flags = 3841, h.data_offset = 0, h.first_sample_flags = 0, h.sample_count = e.length;
		for (const c of e) {
			let u;
			c.is_sync ? u = 1 << 25 : u = 65536, h.sample_duration.push(c.duration), h.sample_size.push(c.size), h.sample_flags.push(u), h.sample_composition_time_offset.push(c.cts - c.dts);
		}
		return r;
	}
	print(e) {
		e.indent = "";
		for (let i = 0; i < this.boxes.length; i++) this.boxes[i] && this.boxes[i].print(e);
	}
};
function Qn(t = !1, e, i) {
	return new Yn(e, !t, i);
}
var Xn = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "EventMessageBox";
	}
	static {
		this.fourcc = "emsg";
	}
	parse(t) {
		this.parseFullHeader(t), this.version === 1 ? (this.timescale = t.readUint32(), this.presentation_time = t.readUint64(), this.event_duration = t.readUint32(), this.id = t.readUint32(), this.scheme_id_uri = t.readCString(), this.value = t.readCString()) : (this.scheme_id_uri = t.readCString(), this.value = t.readCString(), this.timescale = t.readUint32(), this.presentation_time_delta = t.readUint32(), this.event_duration = t.readUint32(), this.id = t.readUint32());
		let e = this.size - this.hdr_size - (16 + (this.scheme_id_uri.length + 1) + (this.value.length + 1));
		this.version === 1 && (e -= 4), this.message_data = t.readUint8Array(e);
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 16 + this.message_data.length + (this.scheme_id_uri.length + 1) + (this.value.length + 1), this.writeHeader(t), t.writeCString(this.scheme_id_uri), t.writeCString(this.value), t.writeUint32(this.timescale), t.writeUint32(this.presentation_time_delta), t.writeUint32(this.event_duration), t.writeUint32(this.id), t.writeUint8Array(this.message_data);
	}
}, Kn = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CompressedSubsegmentIndexBox";
	}
	static {
		this.fourcc = "ssix";
	}
	parse(t) {
		this.parseFullHeader(t), this.subsegments = [];
		const e = t.readUint32();
		for (let i = 0; i < e; i++) {
			const s = {};
			this.subsegments.push(s), s.ranges = [];
			const r = t.readUint32();
			for (let n = 0; n < r; n++) {
				const a = {};
				s.ranges.push(a), a.level = t.readUint8(), a.range_size = t.readUint24();
			}
		}
	}
}, Jn = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "SegmentTypeBox";
	}
	static {
		this.fourcc = "styp";
	}
	parse(t) {
		let e = this.size - this.hdr_size;
		this.major_brand = t.readString(4), this.minor_version = t.readUint32(), e -= 8, this.compatible_brands = [];
		let i = 0;
		for (; e >= 4;) this.compatible_brands[i] = t.readString(4), e -= 4, i++;
	}
	write(t) {
		this.size = 8 + 4 * this.compatible_brands.length, this.writeHeader(t), t.writeString(this.major_brand, void 0, 4), t.writeUint32(this.minor_version);
		for (let e = 0; e < this.compatible_brands.length; e++) t.writeString(this.compatible_brands[e], void 0, 4);
	}
}, Zn = di({
	Descriptor: () => Et,
	ES_Descriptor: () => Ji,
	MPEG4DescriptorParser: () => ra
});
const Qi = 3, Ht = 4, de = 5, Xi = 6;
var Et = class Ki {
	constructor(e, i) {
		this.tag = e, this.size = i, this.descs = [];
	}
	parse(e) {
		this.data = e.readUint8Array(this.size);
	}
	findDescriptor(e) {
		for (let i = 0; i < this.descs.length; i++) if (this.descs[i].tag === e) return this.descs[i];
	}
	parseOneDescriptor(e) {
		let i = 0;
		const s = e.readUint8();
		let r = e.readUint8();
		for (; r & 128;) i = (i << 7) + (r & 127), r = e.readUint8();
		i = (i << 7) + (r & 127), f.debug("Descriptor", "Found " + (se[s] || "Descriptor " + s) + ", size " + i + " at position " + e.getPosition());
		const n = se[s] ? new sa[se[s]](i) : new Ki(i);
		return n.parse(e), n;
	}
	parseRemainingDescriptors(e) {
		const i = e.getPosition();
		for (; e.getPosition() < i + this.size;) {
			const s = this.parseOneDescriptor?.(e);
			this.descs.push(s);
		}
	}
}, Ji = class extends Et {
	constructor(t) {
		super(Qi, t);
	}
	parse(t) {
		if (this.ES_ID = t.readUint16(), this.flags = t.readUint8(), this.size -= 3, this.flags & 128 ? (this.dependsOn_ES_ID = t.readUint16(), this.size -= 2) : this.dependsOn_ES_ID = 0, this.flags & 64) {
			const e = t.readUint8();
			this.URL = t.readString(e), this.size -= e + 1;
		} else this.URL = "";
		this.flags & 32 ? (this.OCR_ES_ID = t.readUint16(), this.size -= 2) : this.OCR_ES_ID = 0, this.parseRemainingDescriptors(t);
	}
	getOTI() {
		const t = this.findDescriptor(Ht);
		return t ? t.oti : 0;
	}
	getAudioConfig() {
		const t = this.findDescriptor(Ht);
		if (!t) return;
		const e = t.findDescriptor(de);
		if (e && e.data) {
			let i = (e.data[0] & 248) >> 3;
			return i === 31 && e.data.length >= 2 && (i = 32 + ((e.data[0] & 7) << 3) + ((e.data[1] & 224) >> 5)), i;
		}
	}
	getVisualProfileLevel() {
		const t = this.findDescriptor(Ht);
		if (!t) return;
		const e = t.findDescriptor(de);
		if (e && e.data && e.data.length >= 5 && e.data[0] === 0 && e.data[1] === 0 && e.data[2] === 1 && e.data[3] === 176) return e.data[4];
	}
}, ta = class extends Et {
	constructor(t) {
		super(Ht, t);
	}
	parse(t) {
		this.oti = t.readUint8(), this.streamType = t.readUint8(), this.upStream = (this.streamType >> 1 & 1) !== 0, this.streamType = this.streamType >>> 2, this.bufferSize = t.readUint24(), this.maxBitrate = t.readUint32(), this.avgBitrate = t.readUint32(), this.size -= 13, this.parseRemainingDescriptors(t);
	}
}, ea = class extends Et {
	constructor(t) {
		super(de, t);
	}
}, ia = class extends Et {
	constructor(t) {
		super(Xi, t);
	}
};
const sa = {
	Descriptor: Et,
	ES_Descriptor: Ji,
	DecoderConfigDescriptor: ta,
	DecoderSpecificInfo: ea,
	SLConfigDescriptor: ia
}, se = {
	[Qi]: "ES_Descriptor",
	[Ht]: "DecoderConfigDescriptor",
	[de]: "DecoderSpecificInfo",
	[Xi]: "SLConfigDescriptor"
};
var ra = class {
	constructor() {
		this.parseOneDescriptor = Et.prototype.parseOneDescriptor;
	}
	getDescriptorName(t) {
		return se[t];
	}
}, na = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "AV1LayeredImageIndexingProperty";
	}
	static {
		this.fourcc = "a1lx";
	}
	parse(t) {
		const e = ((t.readUint8() & 1) + 1) * 16;
		this.layer_size = [];
		for (let i = 0; i < 3; i++) e === 16 ? this.layer_size[i] = t.readUint16() : this.layer_size[i] = t.readUint32();
	}
}, aa = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "OperatingPointSelectorProperty";
	}
	static {
		this.fourcc = "a1op";
	}
	parse(t) {
		this.op_index = t.readUint8();
	}
}, Zi = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "AmbientViewingEnvironmentBox";
	}
	static {
		this.fourcc = "amve";
	}
	parse(t) {
		this.ambient_illuminance = t.readUint32(), this.ambient_light_x = t.readUint16(), this.ambient_light_y = t.readUint16();
	}
}, oa = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "AuxiliaryTypeProperty";
	}
	static {
		this.fourcc = "auxC";
	}
	parse(t) {
		this.parseFullHeader(t), this.aux_type = t.readCString();
		const e = this.size - this.hdr_size - (this.aux_type.length + 1);
		this.aux_subtype = t.readUint8Array(e);
	}
}, ha = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "BitRateBox";
	}
	static {
		this.fourcc = "btrt";
	}
	parse(t) {
		this.bufferSizeDB = t.readUint32(), this.maxBitrate = t.readUint32(), this.avgBitrate = t.readUint32();
	}
}, ts = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "ContentColourVolumeBox";
	}
	static {
		this.fourcc = "cclv";
	}
	parse(t) {
		t.enterBitMode(), t.skipBits(1), t.skipBits(1);
		const e = t.readFlag(), i = t.readFlag(), s = t.readFlag(), r = t.readFlag();
		if (t.skipBits(2), t.exitBitMode(), e) {
			this.ccv_primaries_x = new Array(3), this.ccv_primaries_y = new Array(3);
			for (let n = 0; n < 3; n++) this.ccv_primaries_x[n] = t.readInt32(), this.ccv_primaries_y[n] = t.readInt32();
		}
		i && (this.ccv_min_luminance_value = t.readUint32()), s && (this.ccv_max_luminance_value = t.readUint32()), r && (this.ccv_avg_luminance_value = t.readUint32());
	}
}, la = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CodingConstraintsBox";
	}
	static {
		this.fourcc = "ccst";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint8();
		this.all_ref_pics_intra = (e & 128) === 128, this.intra_pred_used = (e & 64) === 64, this.max_ref_per_pic = (e & 63) >> 2, t.readUint24();
	}
}, da = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "ComponentDefinitionBox";
	}
	static {
		this.fourcc = "cdef";
	}
	parse(t) {
		this.channel_count = t.readUint16(), this.channel_indexes = [], this.channel_types = [], this.channel_associations = [];
		for (let e = 0; e < this.channel_count; e++) this.channel_indexes.push(t.readUint16()), this.channel_types.push(t.readUint16()), this.channel_associations.push(t.readUint16());
	}
}, ca = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "CleanApertureBox";
	}
	static {
		this.fourcc = "clap";
	}
	parse(t) {
		this.cleanApertureWidthN = t.readUint32(), this.cleanApertureWidthD = t.readUint32(), this.cleanApertureHeightN = t.readUint32(), this.cleanApertureHeightD = t.readUint32(), this.horizOffN = t.readUint32(), this.horizOffD = t.readUint32(), this.vertOffN = t.readUint32(), this.vertOffD = t.readUint32();
	}
}, es = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "ContentLightLevelBox";
	}
	static {
		this.fourcc = "clli";
	}
	parse(t) {
		this.max_content_light_level = t.readUint16(), this.max_pic_average_light_level = t.readUint16();
	}
}, fa = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "CameraExtrinsicMatrixProperty";
	}
	static {
		this.fourcc = "cmex";
	}
	parse(t) {
		this.flags & 1 && (this.pos_x = t.readInt32()), this.flags & 2 && (this.pos_y = t.readInt32()), this.flags & 4 && (this.pos_z = t.readInt32()), this.flags & 8 && (this.version === 0 ? this.flags & 16 ? (this.quat_x = t.readInt32(), this.quat_y = t.readInt32(), this.quat_z = t.readInt32()) : (this.quat_x = t.readInt16(), this.quat_y = t.readInt16(), this.quat_z = t.readInt16()) : this.version), this.flags & 32 && (this.id = t.readUint32());
	}
}, ua = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "CameraIntrinsicMatrixProperty";
	}
	static {
		this.fourcc = "cmin";
	}
	parse(t) {
		this.focal_length_x = t.readInt32(), this.principal_point_x = t.readInt32(), this.principal_point_y = t.readInt32(), this.flags & 1 && (this.focal_length_y = t.readInt32(), this.skew_factor = t.readInt32());
	}
}, pa = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CompressionConfigurationBox";
	}
	static {
		this.fourcc = "cmpC";
	}
	parse(t) {
		this.parseFullHeader(t), this.compression_type = t.readString(4), this.compressed_unit_type = t.readUint8();
	}
}, _a = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "ComponentDefinitionBox";
	}
	static {
		this.fourcc = "cmpd";
	}
	parse(t) {
		this.component_count = t.readUint32(), this.component_types = [], this.component_type_urls = [];
		for (let e = 0; e < this.component_count; e++) {
			const i = t.readUint16();
			this.component_types.push(i), i >= 32768 && this.component_type_urls.push(t.readCString());
		}
	}
}, ma = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ChunkLargeOffsetBox";
	}
	static {
		this.fourcc = "co64";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		if (this.chunk_offsets = [], this.version === 0) for (let i = 0; i < e; i++) this.chunk_offsets.push(t.readUint64());
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 4 + 8 * this.chunk_offsets.length, this.writeHeader(t), t.writeUint32(this.chunk_offsets.length);
		for (let e = 0; e < this.chunk_offsets.length; e++) t.writeUint64(this.chunk_offsets[e]);
	}
}, ga = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ContentLightLevelBox";
	}
	static {
		this.fourcc = "CoLL";
	}
	parse(t) {
		this.parseFullHeader(t), this.maxCLL = t.readUint16(), this.maxFALL = t.readUint16();
	}
}, xa = class {
	toString() {
		let t = "centre_azimuth: ";
		return t += this.centre_azimuth, t += " (", t += this.centre_azimuth * 2 ** -16, t += "°), centre_elevation: ", t += this.centre_elevation, t += " (", t += this.centre_elevation * 2 ** -16, t += "°), centre_tilt: ", t += this.centre_tilt, t += " (", t += this.centre_tilt * 2 ** -16, t += "°)", this.range_included_flag && (t += ", azimuth_range: ", t += this.azimuth_range, t += " (", t += this.azimuth_range * 2 ** -16, t += "°), elevation_range: ", t += this.elevation_range, t += " (", t += this.elevation_range * 2 ** -16, t += "°)"), this.interpolate_included_flag && (t += ", interpolate: ", t += this.interpolate), t;
	}
}, ba = class {
	toString() {
		let t = "";
		return this.view_idc && (t += "view_idc: ", t += this.view_idc, t += ", "), t += "sphere_region: {", t += this.sphere_region, t += "}", t;
	}
}, ya = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CoverageInformationBox";
	}
	static {
		this.fourcc = "covi";
	}
	parse(t) {
		this.parseFullHeader(t), this.coverage_shape_type = t.readUint8();
		const e = t.readUint8(), i = t.readInt8(), s = i & 128;
		s && (this.default_view_idc = (i & 96) >> 5), this.coverage_regions = new Array();
		for (let r = 0; r < e; r++) {
			const n = new ba();
			s && (n.view_idc = t.readUint8() >> 6), n.sphere_region = this.parseSphereRegion(t, !0, !0), this.coverage_regions.push(n);
		}
	}
	parseSphereRegion(t, e, i) {
		const s = new xa();
		return s.centre_azimuth = t.readInt32(), s.centre_elevation = t.readInt32(), s.centre_tilt = t.readInt32(), s.range_included_flag = e, e && (s.azimuth_range = t.readUint32(), s.elevation_range = t.readUint32()), s.interpolate_included_flag = i, i && (s.interpolate = (t.readUint8() & 128) === 128), s;
	}
}, va = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CopyrightBox";
	}
	static {
		this.fourcc = "cprt";
	}
	parse(t) {
		this.parseFullHeader(t), this.parseLanguage(t), this.notice = t.readCString();
	}
}, wa = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CompatibleSchemeTypeBox";
	}
	static {
		this.fourcc = "csch";
	}
	parse(t) {
		this.parseFullHeader(t), this.scheme_type = t.readString(4), this.scheme_version = t.readUint32(), this.flags & 1 && (this.scheme_uri = t.readCString());
	}
};
const Ot = 0x7fffffff;
var Ba = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CompositionToDecodeBox";
	}
	static {
		this.fourcc = "cslg";
	}
	parse(t) {
		this.parseFullHeader(t), this.version === 0 ? (this.compositionToDTSShift = t.readInt32(), this.leastDecodeToDisplayDelta = t.readInt32(), this.greatestDecodeToDisplayDelta = t.readInt32(), this.compositionStartTime = t.readInt32(), this.compositionEndTime = t.readInt32()) : this.version === 1 && (this.compositionToDTSShift = t.readInt64(), this.leastDecodeToDisplayDelta = t.readInt64(), this.greatestDecodeToDisplayDelta = t.readInt64(), this.compositionStartTime = t.readInt64(), this.compositionEndTime = t.readInt64());
	}
	write(t) {
		this.version = 0, (this.compositionToDTSShift > Ot || this.leastDecodeToDisplayDelta > Ot || this.greatestDecodeToDisplayDelta > Ot || this.compositionStartTime > Ot || this.compositionEndTime > Ot) && (this.version = 1), this.flags = 0, this.version === 0 ? (this.size = 20, this.writeHeader(t), t.writeInt32(this.compositionToDTSShift), t.writeInt32(this.leastDecodeToDisplayDelta), t.writeInt32(this.greatestDecodeToDisplayDelta), t.writeInt32(this.compositionStartTime), t.writeInt32(this.compositionEndTime)) : this.version === 1 && (this.size = 40, this.writeHeader(t), t.writeInt64(this.compositionToDTSShift), t.writeInt64(this.leastDecodeToDisplayDelta), t.writeInt64(this.greatestDecodeToDisplayDelta), t.writeInt64(this.compositionStartTime), t.writeInt64(this.compositionEndTime));
	}
}, Sa = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CompositionOffsetBox";
	}
	static {
		this.fourcc = "ctts";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		if (this.sample_counts = [], this.sample_offsets = [], this.version === 0) for (let i = 0; i < e; i++) {
			this.sample_counts.push(t.readUint32());
			const s = t.readInt32();
			s < 0 && f.warn("BoxParser", "ctts box uses negative values without using version 1"), this.sample_offsets.push(s);
		}
		else if (this.version === 1) for (let i = 0; i < e; i++) this.sample_counts.push(t.readUint32()), this.sample_offsets.push(t.readInt32());
	}
	write(t) {
		this.version = this.sample_offsets.some((e) => e < 0) ? 1 : 0, this.flags = 0, this.size = 4 + 8 * this.sample_counts.length, this.writeHeader(t), t.writeUint32(this.sample_counts.length);
		for (let e = 0; e < this.sample_counts.length; e++) t.writeUint32(this.sample_counts[e]), this.version === 1 ? t.writeInt32(this.sample_offsets[e]) : t.writeUint32(this.sample_offsets[e]);
	}
	unpack(t) {
		let e = 0;
		for (let i = 0; i < this.sample_counts.length; i++) for (let s = 0; s < this.sample_counts[i]; s++) t[e].pts = t[e].dts + this.sample_offsets[i], e++;
	}
}, Ua = class {
	constructor(t) {
		this.bitmap = t;
	}
	toString() {
		const t = [];
		for (let e = 0; e < 16; e++) this.bitmap && 1 << e && t.push(e + 1);
		return t.length === 0 ? "none" : t.join(" ");
	}
}, za = class {
	constructor(t) {
		this.val = t;
	}
	toString() {
		switch (this.val) {
			case 5: return "1.0";
			case 6: return "2.0";
			case 7: return "3.0";
			case 8: return "4.0";
		}
		return "unknown";
	}
}, ka = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "CUVVConfigurationBox";
	}
	static {
		this.fourcc = "cuvv";
	}
	parse(t) {
		this.cuva_version_map = new Ua(t.readUint16()), this.terminal_provide_code = t.readUint16(), this.terminal_provide_oriented_code = new za(t.readUint16());
		for (let e = 0; e < 4; e++) t.readUint32() !== 0 && f.error("BoxParser", "cuvv reserved parsing problem", t.isofile);
	}
}, Ea = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "AC3SpecificBox";
	}
	static {
		this.fourcc = "dac3";
	}
	parse(t) {
		const e = t.readUint8(), i = t.readUint8(), s = t.readUint8();
		this.fscod = e >> 6, this.bsid = e >> 1 & 31, this.bsmod = (e & 1) << 2 | i >> 6 & 3, this.acmod = i >> 3 & 7, this.lfeon = i >> 2 & 1, this.bit_rate_code = i & 3 | s >> 5 & 7;
	}
}, Ca = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "EC3SpecificBox";
	}
	static {
		this.fourcc = "dec3";
	}
	parse(t) {
		const e = t.readUint16();
		this.data_rate = e >> 3, this.num_ind_sub = e & 7, this.ind_subs = [];
		for (let i = 0; i < this.num_ind_sub + 1; i++) {
			const s = t.readUint8(), r = t.readUint8(), n = t.readUint8(), a = {
				fscod: s >> 6,
				bsid: s >> 1 & 31,
				bsmod: (s & 1) << 4 | r >> 4 & 15,
				acmod: r >> 1 & 7,
				lfeon: r & 1,
				num_dep_sub: n >> 1 & 15
			};
			this.ind_subs.push(a), a.num_dep_sub > 0 && (a.chan_loc = (n & 1) << 8 | t.readUint8());
		}
	}
}, Ia = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "FLACSpecificBox";
	}
	static {
		this.fourcc = "dfLa";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = 127, i = 128, s = [], r = [
			"STREAMINFO",
			"PADDING",
			"APPLICATION",
			"SEEKTABLE",
			"VORBIS_COMMENT",
			"CUESHEET",
			"PICTURE",
			"RESERVED"
		];
		let n;
		do {
			n = t.readUint8();
			const a = Math.min(n & e, r.length - 1);
			a ? t.readUint8Array(t.readUint24()) : (t.readUint8Array(13), this.samplerate = t.readUint32() >> 12, t.readUint8Array(20)), s.push(r[a]);
		} while (n & i);
		this.numMetadataBlocks = s.length + " (" + s.join(", ") + ")";
	}
}, Ta = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintimmediateBytesSent";
	}
	static {
		this.fourcc = "dimm";
	}
	parse(t) {
		this.bytessent = t.readUint64();
	}
}, Fa = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintlongestpacket";
	}
	static {
		this.fourcc = "dmax";
	}
	parse(t) {
		this.time = t.readUint32();
	}
}, Aa = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintmediaBytesSent";
	}
	static {
		this.fourcc = "dmed";
	}
	parse(t) {
		this.bytessent = t.readUint64();
	}
}, Pa = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "MLPSpecificBox";
	}
	static {
		this.fourcc = "dmlp";
	}
	parse(t) {
		this.format_info = t.readUint16();
		const e = t.readUint16();
		this.peak_data_rate = e >> 1;
		let i = e & 1;
		if (i !== 0) {
			f.error("BoxParser", "dmlp reserved parsing problem", t.isofile);
			return;
		}
		i = t.readUint32(), i !== 0 && f.error("BoxParser", "dmlp reserved parsing problem", t.isofile);
	}
}, Ma = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "OpusSpecificBox";
	}
	static {
		this.fourcc = "dOps";
	}
	parse(t) {
		if (this.Version = t.readUint8(), this.OutputChannelCount = t.readUint8(), this.PreSkip = t.readUint16(), this.InputSampleRate = t.readUint32(), this.OutputGain = t.readInt16(), this.ChannelMappingFamily = t.readUint8(), this.ChannelMappingFamily !== 0) {
			this.StreamCount = t.readUint8(), this.CoupledCount = t.readUint8(), this.ChannelMapping = [];
			for (let e = 0; e < this.OutputChannelCount; e++) this.ChannelMapping[e] = t.readUint8();
		}
	}
	write(t) {
		if (this.size = 11, this.ChannelMappingFamily !== 0 && (this.size += 2 + this.OutputChannelCount), this.writeHeader(t), t.writeUint8(this.Version), t.writeUint8(this.OutputChannelCount), t.writeUint16(this.PreSkip), t.writeUint32(this.InputSampleRate), t.writeInt16(this.OutputGain), t.writeUint8(this.ChannelMappingFamily), this.ChannelMappingFamily !== 0) {
			t.writeUint8(this.StreamCount), t.writeUint8(this.CoupledCount);
			for (let e = 0; e < this.OutputChannelCount; e++) t.writeUint8(this.ChannelMapping[e]);
		}
	}
}, Da = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintrepeatedBytesSent";
	}
	static {
		this.fourcc = "drep";
	}
	parse(t) {
		this.bytessent = t.readUint64();
	}
}, Oa = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "EditListBox";
	}
	static {
		this.fourcc = "elst";
	}
	parse(t) {
		this.parseFullHeader(t), this.entries = [];
		const e = t.readUint32();
		for (let i = 0; i < e; i++) {
			const s = {
				segment_duration: this.version === 1 ? t.readUint64() : t.readUint32(),
				media_time: this.version === 1 ? t.readInt64() : t.readInt32(),
				media_rate_integer: t.readInt16(),
				media_rate_fraction: t.readInt16()
			};
			this.entries.push(s);
		}
	}
	write(t) {
		const e = this.entries.some((i) => i.segment_duration > V || i.media_time > V) || this.version === 1;
		this.version = e ? 1 : 0, this.size = 4 + 12 * this.entries.length, this.size += e ? 8 * this.entries.length : 0, this.writeHeader(t), t.writeUint32(this.entries.length);
		for (let i = 0; i < this.entries.length; i++) {
			const s = this.entries[i];
			e ? (t.writeUint64(s.segment_duration), t.writeInt64(s.media_time)) : (t.writeUint32(s.segment_duration), t.writeInt32(s.media_time)), t.writeInt16(s.media_rate_integer), t.writeInt16(s.media_rate_fraction);
		}
	}
}, Y = class extends p {
	parse(t) {
		this.parseFullHeader(t), this.group_id = t.readUint32(), this.num_entities_in_group = t.readUint32(), this.entity_ids = [];
		for (let e = 0; e < this.num_entities_in_group; e++) {
			const i = t.readUint32();
			this.entity_ids.push(i);
		}
	}
}, La = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Auto exposure bracketing";
	}
	static {
		this.fourcc = "aebr";
	}
}, Ra = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Flash exposure information";
	}
	static {
		this.fourcc = "afbr";
	}
}, Na = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Album collection";
	}
	static {
		this.fourcc = "albc";
	}
}, Ha = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Alternative entity";
	}
	static {
		this.fourcc = "altr";
	}
}, Va = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Burst image";
	}
	static {
		this.fourcc = "brst";
	}
}, Ga = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Depth of field bracketing";
	}
	static {
		this.fourcc = "dobr";
	}
}, ja = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Equivalent entity";
	}
	static {
		this.fourcc = "eqiv";
	}
}, Wa = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Favorites collection";
	}
	static {
		this.fourcc = "favc";
	}
}, $a = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Focus bracketing";
	}
	static {
		this.fourcc = "fobr";
	}
}, qa = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Image item with an audio track";
	}
	static {
		this.fourcc = "iaug";
	}
}, Ya = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Panorama";
	}
	static {
		this.fourcc = "pano";
	}
}, Qa = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Slideshow";
	}
	static {
		this.fourcc = "slid";
	}
}, Xa = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Stereo";
	}
	static {
		this.fourcc = "ster";
	}
}, Ka = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Time-synchronized capture";
	}
	static {
		this.fourcc = "tsyn";
	}
}, Ja = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "White balance bracketing";
	}
	static {
		this.fourcc = "wbbr";
	}
}, Za = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Progressive rendering";
	}
	static {
		this.fourcc = "prgr";
	}
}, to = class extends Y {
	constructor(...t) {
		super(...t), this.box_name = "Image pyramid";
	}
	static {
		this.fourcc = "pymd";
	}
	parse(t) {
		this.parseFullHeader(t), this.group_id = t.readUint32(), this.num_entities_in_group = t.readUint32(), this.entity_ids = [];
		for (let e = 0; e < this.num_entities_in_group; e++) {
			const i = t.readUint32();
			this.entity_ids.push(i);
		}
		this.tile_size_x = t.readUint16(), this.tile_size_y = t.readUint16(), this.layer_binning = [], this.tiles_in_layer_column_minus1 = [], this.tiles_in_layer_row_minus1 = [];
		for (let e = 0; e < this.num_entities_in_group; e++) this.layer_binning[e] = t.readUint16(), this.tiles_in_layer_row_minus1[e] = t.readUint16(), this.tiles_in_layer_column_minus1[e] = t.readUint16();
	}
}, eo = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "FieldHandlingBox";
	}
	static {
		this.fourcc = "fiel";
	}
	parse(t) {
		this.fieldCount = t.readUint8(), this.fieldOrdering = t.readUint8();
	}
}, io = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "OriginalFormatBox";
	}
	static {
		this.fourcc = "frma";
	}
	parse(t) {
		this.data_format = t.readString(4);
	}
}, so = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "ImageMirror";
	}
	static {
		this.fourcc = "imir";
	}
	parse(t) {
		const e = t.readUint8();
		this.reserved = e >> 7, this.axis = e & 1;
	}
}, ro = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ItemPropertyAssociationBox";
	}
	static {
		this.fourcc = "ipma";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		this.associations = [];
		for (let i = 0; i < e; i++) {
			const s = this.version < 1 ? t.readUint16() : t.readUint32(), r = [], n = t.readUint8();
			for (let a = 0; a < n; a++) {
				const o = t.readUint8();
				r.push({
					essential: (o & 128) >> 7 === 1,
					property_index: this.flags & 1 ? (o & 127) << 8 | t.readUint8() : o & 127
				});
			}
			this.associations.push({
				id: s,
				props: r
			});
		}
	}
}, no = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "ImageRotation";
	}
	static {
		this.fourcc = "irot";
	}
	parse(t) {
		this.angle = t.readUint8() & 3;
	}
}, ao = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ImageSpatialExtentsProperty";
	}
	static {
		this.fourcc = "ispe";
	}
	parse(t) {
		this.parseFullHeader(t), this.image_width = t.readUint32(), this.image_height = t.readUint32();
	}
}, oo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TAITimestampBox";
	}
	static {
		this.fourcc = "itai";
	}
	parse(t) {
		this.TAI_timestamp = t.readUint64();
		const e = t.readUint8();
		this.sychronization_state = e >> 7 & 1, this.timestamp_generation_failure = e >> 6 & 1, this.timestamp_is_modified = e >> 5 & 1;
	}
}, ho = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "KindBox";
	}
	static {
		this.fourcc = "kind";
	}
	parse(t) {
		this.parseFullHeader(t), this.schemeURI = t.readCString(), this.isEndOfBox(t) || (this.value = t.readCString());
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = this.schemeURI.length + 1 + (this.value ? this.value.length + 1 : 0), this.writeHeader(t), t.writeCString(this.schemeURI), this.value && t.writeCString(this.value);
	}
}, lo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "LevelAssignmentBox";
	}
	static {
		this.fourcc = "leva";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint8();
		this.levels = [];
		for (let i = 0; i < e; i++) {
			const s = {};
			this.levels[i] = s, s.track_ID = t.readUint32();
			const r = t.readUint8();
			switch (s.padding_flag = r >> 7, s.assignment_type = r & 127, s.assignment_type) {
				case 0:
					s.grouping_type = t.readString(4);
					break;
				case 1:
					s.grouping_type = t.readString(4), s.grouping_type_parameter = t.readUint32();
					break;
				case 2: break;
				case 3: break;
				case 4:
					s.sub_track_id = t.readUint32();
					break;
				default: f.warn("BoxParser", `Unknown level assignment type: ${s.assignment_type}`);
			}
		}
	}
}, co = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "LHEVCConfigurationBox";
	}
	static {
		this.fourcc = "lhvC";
	}
	parse(t) {
		this.configurationVersion = t.readUint8(), this.min_spatial_segmentation_idc = t.readUint16() & 4095, this.parallelismType = t.readUint8() & 3;
		let e = t.readUint8();
		this.numTemporalLayers = (e & 13) >> 3, this.temporalIdNested = (e & 4) >> 2, this.lengthSizeMinusOne = e & 3, this.nalu_arrays = [];
		const i = t.readUint8();
		for (let s = 0; s < i; s++) {
			const r = [];
			this.nalu_arrays.push(r), e = t.readUint8(), r.completeness = (e & 128) >> 7, r.nalu_type = e & 63;
			const n = t.readUint16();
			for (let a = 0; a < n; a++) {
				const o = t.readUint16();
				r.push({ data: t.readUint8Array(o) });
			}
		}
	}
}, fo = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "LayerSelectorProperty";
	}
	static {
		this.fourcc = "lsel";
	}
	parse(t) {
		this.layer_id = t.readUint16();
	}
}, uo = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintmaxrate";
	}
	static {
		this.fourcc = "maxr";
	}
	parse(t) {
		this.period = t.readUint32(), this.bytes = t.readUint32();
	}
}, Xt = class {
	constructor(t, e) {
		this.x = t, this.y = e;
	}
	toString() {
		return "(" + this.x + "," + this.y + ")";
	}
}, is = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "MasteringDisplayColourVolumeBox";
	}
	static {
		this.fourcc = "mdcv";
	}
	parse(t) {
		this.display_primaries = [], this.display_primaries[0] = new Xt(t.readUint16(), t.readUint16()), this.display_primaries[1] = new Xt(t.readUint16(), t.readUint16()), this.display_primaries[2] = new Xt(t.readUint16(), t.readUint16()), this.white_point = new Xt(t.readUint16(), t.readUint16()), this.max_display_mastering_luminance = t.readUint32(), this.min_display_mastering_luminance = t.readUint32();
	}
}, po = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "MovieFragmentRandomAccessOffsetBox";
	}
	static {
		this.fourcc = "mfro";
	}
	parse(t) {
		this.parseFullHeader(t), this._size = t.readUint32();
	}
}, ss = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "NominalDiffuseWhite";
	}
	static {
		this.fourcc = "ndwt";
	}
	parse_body(t) {
		this.diffuse_white_luminance = t.readUint32();
	}
	parse(t) {
		this.parseFullHeader(t), this.parse_body(t);
	}
}, rs = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "ReferenceViewingEnvironment";
	}
	static {
		this.fourcc = "reve";
	}
	parse(t) {
		this.surround_luminance = t.readUint32(), this.surround_light_x = t.readUint16(), this.surround_light_y = t.readUint16(), this.periphery_luminance = t.readUint32(), this.periphery_light_x = t.readUint16(), this.periphery_light_y = t.readUint16();
	}
}, _o = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "MinimizedImageBox";
	}
	static {
		this.fourcc = "mini";
	}
	parse(t) {
		if (t.enterBitMode(), this.version = t.readBits(2), this.explicit_codec_types_flag = t.readFlag(), this.float_flag = t.readFlag(), this.full_range_flag = t.readFlag(), this.alpha_flag = t.readFlag(), this.explicit_cicp_flag = t.readFlag(), this.hdr_flag = t.readFlag(), this.icc_flag = t.readFlag(), this.exif_flag = t.readFlag(), this.xmp_flag = t.readFlag(), this.chroma_subsampling = t.readBits(2), this.orientation_minus1 = t.readBits(3), this.large_dimensions_flag = t.readFlag(), this.width_minus1 = t.readBits(this.large_dimensions_flag ? 15 : 7), this.height_minus1 = t.readBits(this.large_dimensions_flag ? 15 : 7), (this.chroma_subsampling === 1 || this.chroma_subsampling === 2) && (this.chroma_is_horizontally_centered = t.readFlag()), this.chroma_subsampling === 1 && (this.chroma_is_vertically_centered = t.readFlag()), this.float_flag ? this.bit_depth = 1 << t.readBits(2) + 4 : this.bit_depth = t.readFlag() ? t.readBits(3) + 9 : 8, this.alpha_flag && (this.alpha_is_premultiplied = t.readFlag()), this.explicit_cicp_flag ? (this.colour_primaries = t.readBits(8), this.transfer_characteristics = t.readBits(8), this.matrix_coefficients = t.readBits(8)) : (this.colour_primaries = this.icc_flag ? 2 : 1, this.transfer_characteristics = this.icc_flag ? 2 : 13, this.matrix_coefficients = this.chroma_subsampling === 0 ? 2 : 6), this.explicit_codec_types_flag ? (this.infe_type = t.readString(4), this.codec_config_type = t.readString(4)) : (this.infe_type = "[deduced from ftyp minor_version]", this.codec_config_type = "[deduced from ftyp minor_version]"), this.hdr_flag) {
			this.gainmap_flag = t.readFlag(), this.gainmap_flag && (t.readFlag() ? (this.gainmap_width_minus1 = this.width_minus1, this.gainmap_height_minus1 = this.height_minus1) : (this.gainmap_width_minus1 = t.readBits(this.large_dimensions_flag ? 15 : 7), this.gainmap_height_minus1 = t.readBits(this.large_dimensions_flag ? 15 : 7)), this.gainmap_matrix_coefficients = t.readBits(8), this.gainmap_full_range_flag = t.readFlag(), this.gainmap_chroma_subsampling = t.readBits(2), (this.gainmap_chroma_subsampling === 1 || this.gainmap_chroma_subsampling === 2) && (this.gainmap_chroma_is_horizontally_centered = t.readFlag()), this.gainmap_chroma_subsampling === 1 && (this.gainmap_chroma_is_vertically_centered = t.readFlag()), this.gainmap_float_flag = t.readFlag(), this.gainmap_float_flag ? this.gainmap_bit_depth = 1 << t.readBits(2) + 4 : this.gainmap_bit_depth = t.readFlag() ? t.readBits(3) + 9 : 8, this.tmap_icc_flag = t.readFlag(), this.tmap_explicit_cicp_flag = t.readFlag(), this.tmap_explicit_cicp_flag ? (this.tmap_colour_primaries = t.readBits(8), this.tmap_transfer_characteristics = t.readBits(8), this.tmap_matrix_coefficients = t.readBits(8), this.tmap_full_range_flag = t.readFlag()) : (this.tmap_colour_primaries = 1, this.tmap_transfer_characteristics = 13, this.tmap_matrix_coefficients = 6, this.tmap_full_range_flag = !0));
			const e = (i) => {
				const s = t.readFlag(), r = t.readFlag(), n = t.readFlag(), a = t.readFlag(), o = t.readFlag(), l = t.readFlag();
				if (s) {
					const h = new es();
					h.parse(t), i.addBox(h);
				}
				if (r) {
					const h = new is();
					h.parse(t), i.addBox(h);
				}
				if (n) {
					const h = new ts();
					h.parse(t), i.addBox(h);
				}
				if (a) {
					const h = new Zi();
					h.parse(t), i.addBox(h);
				}
				if (o) {
					const h = new rs();
					h.parse(t), i.addBox(h);
				}
				if (l) {
					const h = new ss();
					h.parse_body(t), i.addBox(h);
				}
			};
			if (e(this), this.gainmap_flag) {
				const i = new _();
				i.type = "tmap", i.box_name = "tmap", e(i), i.boxes && this.addBox(i);
			}
		}
		(this.icc_flag || this.exif_flag || this.xmp_flag || this.hdr_flag && this.gainmap_flag) && (this.large_metadata_flag = t.readFlag()), this.large_codec_config_flag = t.readFlag(), this.large_item_data_flag = t.readFlag(), this.icc_flag && (this.icc_data_size_minus1 = t.readBits(this.large_metadata_flag ? 20 : 10)), this.hdr_flag && this.gainmap_flag && this.tmap_icc_flag && (this.tmap_icc_data_size_minus1 = t.readBits(this.large_metadata_flag ? 20 : 10)), this.hdr_flag && this.gainmap_flag && (this.gainmap_metadata_size = t.readBits(this.large_metadata_flag ? 20 : 10)), this.hdr_flag && this.gainmap_flag && (this.gainmap_item_data_size = t.readBits(this.large_item_data_flag ? 28 : 15)), this.hdr_flag && this.gainmap_flag && this.gainmap_item_data_size > 0 && (this.gainmap_item_codec_config_size = t.readBits(this.large_codec_config_flag ? 12 : 3)), this.main_item_codec_config_size = t.readBits(this.large_codec_config_flag ? 12 : 3), this.main_item_data_size_minus1 = t.readBits(this.large_item_data_flag ? 28 : 15), this.alpha_flag && (this.alpha_item_data_size = t.readBits(this.large_item_data_flag ? 28 : 15)), this.alpha_flag && this.alpha_item_data_size > 0 && (this.alpha_item_codec_config_size = t.readBits(this.large_codec_config_flag ? 12 : 3)), (this.exif_flag || this.xmp_flag) && (this.exif_xmp_compressed_flag = t.readFlag()), this.exif_flag && (this.exif_data_size_minus1 = t.readBits(this.large_metadata_flag ? 20 : 10)), this.xmp_flag && (this.xmp_data_size_minus1 = t.readBits(this.large_metadata_flag ? 20 : 10)), t.exitBitMode();
	}
}, mo = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "MHAConfigurationBox";
	}
	static {
		this.fourcc = "mhaC";
	}
	parse(t) {
		if (this.configurationVersion = t.readUint8(), this.configurationVersion !== 1) {
			f.error("BoxParser", "mhaC version " + this.configurationVersion + " not supported", t.isofile);
			return;
		}
		this.mpegh3daProfileLevelIndication = t.readUint8(), this.referenceChannelLayout = t.readUint8(), this.mpegh3daConfigLength = t.readUint16(), this.mpegh3daConfig = t.readUint8Array(this.mpegh3daConfigLength);
	}
}, go = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "MaskConfigurationProperty";
	}
	static {
		this.fourcc = "mskC";
	}
	parse(t) {
		this.parseFullHeader(t), this.bits_per_pixel = t.readUint8();
	}
}, xo = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintPacketsSent";
	}
	static {
		this.fourcc = "npck";
	}
	parse(t) {
		this.packetssent = t.readUint32();
	}
}, bo = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintPacketsSent";
	}
	static {
		this.fourcc = "nump";
	}
	parse(t) {
		this.packetssent = t.readUint64();
	}
}, yo = class {
	constructor(t, e) {
		this.pad1 = t, this.pad2 = e;
	}
}, vo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "PaddingBitsBox";
	}
	static {
		this.fourcc = "padb";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		this.padbits = [];
		for (let i = 0; i < Math.floor((e + 1) / 2); i++) {
			const s = t.readUint8(), r = (s & 112) >> 4, n = s & 7;
			this.padbits.push(new yo(r, n));
		}
	}
}, wo = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "PixelAspectRatioBox";
	}
	static {
		this.fourcc = "pasp";
	}
	parse(t) {
		this.hSpacing = t.readUint32(), this.vSpacing = t.readUint32();
	}
}, Bo = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "CuePayloadBox";
	}
	static {
		this.fourcc = "payl";
	}
	parse(t) {
		this.text = t.readString(this.size - this.hdr_size);
	}
}, So = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintpayloadID";
	}
	static {
		this.fourcc = "payt";
	}
	parse(t) {
		this.payloadID = t.readUint32();
		const e = t.readUint8();
		this.rtpmap_string = t.readString(e);
	}
}, Uo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ProgressiveDownloadInfoBox", this.rate = [], this.initial_delay = [];
	}
	static {
		this.fourcc = "pdin";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = (this.size - this.hdr_size) / 8;
		for (let i = 0; i < e; i++) this.rate[i] = t.readUint32(), this.initial_delay[i] = t.readUint32();
	}
}, zo = class extends _ {}, ko = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "PixelInformationProperty";
	}
	static {
		this.fourcc = "pixi";
	}
	parse(t) {
		this.parseFullHeader(t), this.num_channels = t.readUint8();
		const e = [];
		for (let i = 0; i < this.num_channels; i++) e[i] = new zo(), e[i].depth = t.readUint8();
		if (this.flags & 1) {
			t.enterBitMode();
			for (let i = 0; i < this.num_channels; i++) {
				e[i].channel_idc = t.readBits(3), e[i].reserved = t.readBits(1), e[i].component_format = t.readBits(2);
				const s = t.readFlag(), r = t.readFlag();
				s && (e[i].subsampling_type = t.readBits(4), e[i].subsampling_location = t.readBits(4)), r && (e[i].channel_label = t.readCString());
			}
			t.exitBitMode();
		}
		for (let i = 0; i < this.num_channels; i++) this.addEntry(e[i]);
	}
}, Eo = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintlargestpacket";
	}
	static {
		this.fourcc = "pmax";
	}
	parse(t) {
		this.bytes = t.readUint32();
	}
}, Co = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ProgressiveDerivedImageItemInformationProperty";
	}
	static {
		this.fourcc = "prdi";
	}
	parse(t) {
		if (this.parseFullHeader(t), this.step_count = t.readUint16(), this.item_count = [], this.flags & 2) for (let e = 0; e < this.step_count; e++) this.item_count[e] = t.readUint16();
	}
}, Io = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ProjectionFormatBox";
	}
	static {
		this.fourcc = "prfr";
	}
	parse(t) {
		this.parseFullHeader(t), this.projection_type = t.readUint8() & 31;
	}
}, To = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ProducerReferenceTimeBox";
	}
	static {
		this.fourcc = "prft";
	}
	parse(t) {
		this.parseFullHeader(t), this.ref_track_id = t.readUint32(), this.ntp_timestamp = t.readUint64(), this.version === 0 ? this.media_time = t.readUint32() : this.media_time = t.readUint64();
	}
}, Fo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ProtectionSystemSpecificHeaderBox";
	}
	static {
		this.fourcc = "pssh";
	}
	parse(t) {
		if (this.parseFullHeader(t), this.system_id = Ut(t), this.kid = [], this.version > 0) {
			const i = t.readUint32();
			for (let s = 0; s < i; s++) this.kid[s] = Ut(t);
		}
		const e = t.readUint32();
		e > 0 && (this.protection_data = t.readUint8Array(e));
	}
}, Ao = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackCleanApertureDimensionsBox";
	}
	static {
		this.fourcc = "clef";
	}
	parse(t) {
		this.parseFullHeader(t), this.width = t.readUint32(), this.height = t.readUint32();
	}
};
function Po(t, e) {
	if (t === Lt.Types.UTF8) return new TextDecoder("utf-8").decode(e);
	const i = new DataView(e.buffer);
	if (t === Lt.Types.BE_UNSIGNED_INT) {
		if (e.length === 1) return i.getUint8(0);
		if (e.length === 2) return i.getUint16(0, !1);
		if (e.length === 4) return i.getUint32(0, !1);
		if (e.length === 8) return i.getBigUint64(0, !1);
		throw new Error("Unsupported ITIF_TYPE_BE_UNSIGNED_INT length " + e.length);
	} else if (t === Lt.Types.BE_SIGNED_INT) {
		if (e.length === 1) return i.getInt8(0);
		if (e.length === 2) return i.getInt16(0, !1);
		if (e.length === 4) return i.getInt32(0, !1);
		if (e.length === 8) return i.getBigInt64(0, !1);
		throw new Error("Unsupported ITIF_TYPE_BE_SIGNED_INT length " + e.length);
	} else if (t === Lt.Types.BE_FLOAT32) return i.getFloat32(0, !1);
	f.warn("DataBox", "Unsupported or unimplemented itif data type: " + t);
}
var Lt = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "DataBox";
	}
	static {
		this.fourcc = "data";
	}
	static {
		this.Types = {
			RESERVED: 0,
			UTF8: 1,
			UTF16: 2,
			SJIS: 3,
			UTF8_SORT: 4,
			UTF16_SORT: 5,
			JPEG: 13,
			PNG: 14,
			BE_SIGNED_INT: 21,
			BE_UNSIGNED_INT: 22,
			BE_FLOAT32: 23,
			BE_FLOAT64: 24,
			BMP: 27,
			QT_ATOM: 28,
			BE_SIGNED_INT8: 65,
			BE_SIGNED_INT16: 66,
			BE_SIGNED_INT32: 67,
			BE_FLOAT32_POINT: 70,
			BE_FLOAT32_DIMENSIONS: 71,
			BE_FLOAT32_RECT: 72,
			BE_SIGNED_INT64: 74,
			BE_UNSIGNED_INT8: 75,
			BE_UNSIGNED_INT16: 76,
			BE_UNSIGNED_INT32: 77,
			BE_UNSIGNED_INT64: 78,
			BE_FLOAT64_AFFINE_TRANSFORM: 79
		};
	}
	parse(t) {
		this.valueType = t.readUint32(), this.country = t.readUint16(), this.country > 255 && (t.seek(t.getPosition() - 2), this.countryString = t.readString(2)), this.language = t.readUint16(), this.language > 255 && (t.seek(t.getPosition() - 2), this.parseLanguage(t)), this.raw = t.readUint8Array(this.size - this.hdr_size - 8), this.value = Po(this.valueType, this.raw);
	}
}, Mo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackEncodedPixelsDimensionsBox";
	}
	static {
		this.fourcc = "enof";
	}
	parse(t) {
		this.parseFullHeader(t), this.width = t.readUint32(), this.height = t.readUint32();
	}
}, Do = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "IlstBox";
	}
	static {
		this.fourcc = "ilst";
	}
	parse(t) {
		this.list = {};
		let e = this.size - this.hdr_size;
		for (; e > 0;) {
			const i = t.readUint32(), s = t.readUint32(), r = lt(t, !1, i - 8);
			r.code === 1 && (this.list[s] = r.box), e -= i;
		}
	}
}, Oo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "KeysBox";
	}
	static {
		this.fourcc = "keys";
	}
	parse(t) {
		this.parseFullHeader(t), this.count = t.readUint32(), this.keys = {};
		for (let e = 0; e < this.count; e++) {
			const i = t.readUint32();
			this.keys[e + 1] = t.readString(i - 4);
		}
	}
}, Lo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackProductionApertureDimensionsBox";
	}
	static {
		this.fourcc = "prof";
	}
	parse(t) {
		this.parseFullHeader(t), this.width = t.readUint32(), this.height = t.readUint32();
	}
}, Ro = class extends E {
	constructor(...t) {
		super(...t), this.box_name = "TrackApertureModeDimensionsBox", this.clefs = [], this.profs = [], this.enofs = [], this.subBoxNames = [
			"clef",
			"prof",
			"enof"
		];
	}
	static {
		this.fourcc = "tapt";
	}
}, No = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "rtpmoviehintinformation";
	}
	static {
		this.fourcc = "rtp ";
	}
	parse(t) {
		this.descriptionformat = t.readString(4), this.sdptext = t.readString(this.size - this.hdr_size - 4);
	}
}, Ho = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SampleAuxiliaryInformationOffsetsBox";
	}
	static {
		this.fourcc = "saio";
	}
	parse(t) {
		this.parseFullHeader(t), this.flags & 1 && (this.aux_info_type = t.readString(4), this.aux_info_type_parameter = t.readUint32()), this.entry_count = t.readUint32(), this.offset = [];
		for (let e = 0; e < this.entry_count; e++) this.version === 0 ? this.offset[e] = t.readUint32() : this.offset[e] = t.readUint64();
	}
}, Vo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SampleAuxiliaryInformationSizesBox";
	}
	static {
		this.fourcc = "saiz";
	}
	parse(t) {
		if (this.parseFullHeader(t), this.flags & 1 && (this.aux_info_type = t.readString(4), this.aux_info_type_parameter = t.readUint32()), this.default_sample_info_size = t.readUint8(), this.sample_count = t.readUint32(), this.sample_info_size = [], this.default_sample_info_size === 0) for (let e = 0; e < this.sample_count; e++) this.sample_info_size[e] = t.readUint8();
	}
}, Go = class {
	constructor(t, e) {
		this.bad_pixel_row = t, this.bad_pixel_column = e;
	}
	toString() {
		return "[row: " + this.bad_pixel_row + ", column: " + this.bad_pixel_column + "]";
	}
}, jo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SensorBadPixelsMapBox";
	}
	static {
		this.fourcc = "sbpm";
	}
	parse(t) {
		this.parseFullHeader(t), this.component_count = t.readUint16(), this.component_index = [];
		for (let i = 0; i < this.component_count; i++) this.component_index.push(t.readUint16());
		const e = t.readUint8();
		this.correction_applied = (e & 128) === 128, this.num_bad_rows = t.readUint32(), this.num_bad_cols = t.readUint32(), this.num_bad_pixels = t.readUint32(), this.bad_rows = [], this.bad_columns = [], this.bad_pixels = [];
		for (let i = 0; i < this.num_bad_rows; i++) this.bad_rows.push(t.readUint32());
		for (let i = 0; i < this.num_bad_cols; i++) this.bad_columns.push(t.readUint32());
		for (let i = 0; i < this.num_bad_pixels; i++) {
			const s = t.readUint32(), r = t.readUint32();
			this.bad_pixels.push(new Go(s, r));
		}
	}
}, Wo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SchemeTypeBox";
	}
	static {
		this.fourcc = "schm";
	}
	parse(t) {
		this.parseFullHeader(t), this.scheme_type = t.readString(4), this.scheme_version = t.readUint32(), this.flags & 1 && (this.scheme_uri = t.readString(this.size - this.hdr_size - 8));
	}
}, $o = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "rtptracksdphintinformation";
	}
	static {
		this.fourcc = "sdp ";
	}
	parse(t) {
		this.sdptext = t.readString(this.size - this.hdr_size);
	}
}, qo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SampleEncryptionBox";
	}
	static {
		this.fourcc = "senc";
	}
}, Yo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SMPTE2086MasteringDisplayMetadataBox";
	}
	static {
		this.fourcc = "SmDm";
	}
	parse(t) {
		this.parseFullHeader(t), this.primaryRChromaticity_x = t.readUint16(), this.primaryRChromaticity_y = t.readUint16(), this.primaryGChromaticity_x = t.readUint16(), this.primaryGChromaticity_y = t.readUint16(), this.primaryBChromaticity_x = t.readUint16(), this.primaryBChromaticity_y = t.readUint16(), this.whitePointChromaticity_x = t.readUint16(), this.whitePointChromaticity_y = t.readUint16(), this.luminanceMax = t.readUint32(), this.luminanceMin = t.readUint32();
	}
}, Qo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SamplingRateBox";
	}
	static {
		this.fourcc = "srat";
	}
	parse(t) {
		this.parseFullHeader(t), this.sampling_rate = t.readUint32();
	}
}, Xo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "DegradationPriorityBox";
	}
	static {
		this.fourcc = "stdp";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = (this.size - this.hdr_size) / 2;
		this.priority = [];
		for (let i = 0; i < e; i++) this.priority[i] = t.readUint16();
	}
}, Ko = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SubTrackInformationBox";
	}
	static {
		this.fourcc = "stri";
	}
	parse(t) {
		this.parseFullHeader(t), this.switch_group = t.readUint16(), this.alternate_group = t.readUint16(), this.sub_track_id = t.readUint32();
		const e = (this.size - this.hdr_size - 8) / 4;
		this.attribute_list = [];
		for (let i = 0; i < e; i++) this.attribute_list[i] = t.readUint32();
	}
}, Jo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SubTrackSampleGroupBox";
	}
	static {
		this.fourcc = "stsg";
	}
	parse(t) {
		this.parseFullHeader(t), this.grouping_type = t.readUint32();
		const e = t.readUint16();
		this.group_description_index = [];
		for (let i = 0; i < e; i++) this.group_description_index[i] = t.readUint32();
	}
}, Zo = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "ShadowSyncSampleBox";
	}
	static {
		this.fourcc = "stsh";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		if (this.shadowed_sample_numbers = [], this.sync_sample_numbers = [], this.version === 0) for (let i = 0; i < e; i++) this.shadowed_sample_numbers.push(t.readUint32()), this.sync_sample_numbers.push(t.readUint32());
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 4 + 8 * this.shadowed_sample_numbers.length, this.writeHeader(t), t.writeUint32(this.shadowed_sample_numbers.length);
		for (let e = 0; e < this.shadowed_sample_numbers.length; e++) t.writeUint32(this.shadowed_sample_numbers[e]), t.writeUint32(this.sync_sample_numbers[e]);
	}
}, th = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SyncSampleBox";
	}
	static {
		this.fourcc = "stss";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		if (this.version === 0) {
			this.sample_numbers = [];
			for (let i = 0; i < e; i++) this.sample_numbers.push(t.readUint32());
		}
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = 4 + 4 * this.sample_numbers.length, this.writeHeader(t), t.writeUint32(this.sample_numbers.length), t.writeUint32Array(this.sample_numbers);
	}
}, eh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "StereoVideoBox";
	}
	static {
		this.fourcc = "stvi";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		this.single_view_allowed = e & 3, this.stereo_scheme = t.readUint32();
		const i = t.readUint32();
		for (this.stereo_indication_type = t.readString(i), this.boxes = []; t.getPosition() < this.start + this.size;) {
			const s = lt(t, !1, this.size - (t.getPosition() - this.start));
			if (s.code === 1) {
				const r = s.box;
				this.boxes.push(r), this[r.type] = r;
			} else return;
		}
	}
}, ih = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "CompactSampleSizeBox";
	}
	static {
		this.fourcc = "stz2";
	}
	parse(t) {
		if (this.parseFullHeader(t), this.sample_sizes = [], this.version === 0) {
			this.reserved = t.readUint24(), this.field_size = t.readUint8();
			const e = t.readUint32();
			if (this.field_size === 4) for (let i = 0; i < e; i += 2) {
				const s = t.readUint8();
				this.sample_sizes[i] = s >> 4 & 15, this.sample_sizes[i + 1] = s & 15;
			}
			else if (this.field_size === 8) for (let i = 0; i < e; i++) this.sample_sizes[i] = t.readUint8();
			else if (this.field_size === 16) for (let i = 0; i < e; i++) this.sample_sizes[i] = t.readUint16();
			else f.error("BoxParser", "Error in length field in stz2 box", t.isofile);
		}
	}
}, sh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "SubSampleInformationBox";
	}
	static {
		this.fourcc = "subs";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint32();
		this.entries = [];
		let i;
		for (let s = 0; s < e; s++) {
			const r = {};
			if (this.entries[s] = r, r.sample_delta = t.readUint32(), r.subsamples = [], i = t.readUint16(), i > 0) for (let n = 0; n < i; n++) {
				const a = {};
				r.subsamples.push(a), this.version === 1 ? a.size = t.readUint32() : a.size = t.readUint16(), a.priority = t.readUint8(), a.discardable = t.readUint8(), a.codec_specific_parameters = t.readUint32();
			}
		}
	}
}, rh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TAIClockInfoBox";
	}
	static {
		this.fourcc = "taic";
	}
	parse(t) {
		this.time_uncertainty = t.readUint64(), this.clock_resolution = t.readUint32(), this.clock_drift_rate = t.readInt32();
		const e = t.readUint8();
		this.clock_type = (e & 192) >> 6;
	}
}, nh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackEncryptionBox";
	}
	static {
		this.fourcc = "tenc";
	}
	parse(t) {
		if (this.parseFullHeader(t), t.readUint8(), this.version === 0) t.readUint8();
		else {
			const e = t.readUint8();
			this.default_crypt_byte_block = e >> 4 & 15, this.default_skip_byte_block = e & 15;
		}
		this.default_isProtected = t.readUint8(), this.default_Per_Sample_IV_Size = t.readUint8(), this.default_KID = Ut(t), this.default_isProtected === 1 && this.default_Per_Sample_IV_Size === 0 && (this.default_constant_IV_size = t.readUint8(), this.default_constant_IV = t.readUint8Array(this.default_constant_IV_size));
	}
}, ah = class {}, oh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackFragmentRandomAccessBox";
	}
	static {
		this.fourcc = "tfra";
	}
	parse(t) {
		this.parseFullHeader(t), this.track_ID = t.readUint32(), t.readUint24();
		const e = t.readUint8();
		this.length_size_of_traf_num = e >> 4 & 3, this.length_size_of_trun_num = e >> 2 & 3, this.length_size_of_sample_num = e & 3, this.entries = [];
		const i = t.readUint32();
		for (let s = 0; s < i; s++) {
			const r = new ah();
			this.version === 1 ? (r.time = t.readUint64(), r.moof_offset = t.readUint64()) : (r.time = t.readUint32(), r.moof_offset = t.readUint32()), r.traf_number = t["readUint" + 8 * (this.length_size_of_traf_num + 1)](), r.trun_number = t["readUint" + 8 * (this.length_size_of_trun_num + 1)](), r.sample_delta = t["readUint" + 8 * (this.length_size_of_sample_num + 1)](), this.entries.push(r);
		}
	}
}, hh = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintmaxrelativetime";
	}
	static {
		this.fourcc = "tmax";
	}
	parse(t) {
		this.time = t.readUint32();
	}
}, lh = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintminrelativetime";
	}
	static {
		this.fourcc = "tmin";
	}
	parse(t) {
		this.time = t.readUint32();
	}
}, dh = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintBytesSent";
	}
	static {
		this.fourcc = "totl";
	}
	parse(t) {
		this.bytessent = t.readUint32();
	}
}, ch = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintBytesSent";
	}
	static {
		this.fourcc = "tpay";
	}
	parse(t) {
		this.bytessent = t.readUint32();
	}
}, fh = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintBytesSent";
	}
	static {
		this.fourcc = "tpyl";
	}
	parse(t) {
		this.bytessent = t.readUint64();
	}
}, uh = class extends Ps {
	static {
		this.fourcc = "msrc";
	}
}, ph = class ns extends _ {
	constructor(...e) {
		super(...e), this.box_name = "TrackReferenceBox", this.references = [];
	}
	static {
		this.fourcc = "tref";
	}
	static {
		this.allowed_types = [
			"hint",
			"cdsc",
			"font",
			"hind",
			"vdep",
			"vplx",
			"subt",
			"thmb",
			"auxl",
			"cdtg",
			"shsc",
			"aest"
		];
	}
	parse(e) {
		for (; e.getPosition() < this.start + this.size;) {
			const i = lt(e, !0, this.size - (e.getPosition() - this.start));
			if (i.code === 1) {
				ns.allowed_types.includes(i.type) || f.warn("BoxParser", `Unknown track reference type: '${i.type}'`);
				const s = new Os(i.type, i.size, i.hdr_size, i.start);
				s.write === _.prototype.write && s.type !== "mdat" && (f.info("BoxParser", "TrackReference " + s.type + " box writing not yet implemented, keeping unparsed data in memory for later write"), s.parseDataAndRewind(e)), s.parse(e), this.references.push(s);
			} else return;
		}
	}
}, _h = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackExtensionPropertiesBox";
	}
	static {
		this.fourcc = "trep";
	}
	parse(t) {
		for (this.parseFullHeader(t), this.track_ID = t.readUint32(), this.boxes = []; t.getPosition() < this.start + this.size;) {
			const e = lt(t, !1, this.size - (t.getPosition() - this.start));
			if (e.code === 1) {
				const i = e.box;
				this.boxes.push(i);
			} else return;
		}
	}
}, mh = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "hintBytesSent";
	}
	static {
		this.fourcc = "trpy";
	}
	parse(t) {
		this.bytessent = t.readUint64();
	}
}, gh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TrackSelectionBox";
	}
	static {
		this.fourcc = "tsel";
	}
	parse(t) {
		this.parseFullHeader(t), this.switch_group = t.readUint32();
		const e = (this.size - this.hdr_size - 4) / 4;
		this.attribute_list = [];
		for (let i = 0; i < e; i++) this.attribute_list[i] = t.readUint32();
	}
}, xh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "TextConfigBox";
	}
	static {
		this.fourcc = "txtc";
	}
	parse(t) {
		this.parseFullHeader(t), this.config = t.readCString();
	}
}, bh = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "TypeCombinationBox";
	}
	static {
		this.fourcc = "tyco";
	}
	parse(t) {
		const e = (this.size - this.hdr_size) / 4;
		this.compatible_brands = [];
		for (let i = 0; i < e; i++) this.compatible_brands[i] = t.readString(4);
	}
}, yh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "UserDescriptionProperty";
	}
	static {
		this.fourcc = "udes";
	}
	parse(t) {
		this.parseFullHeader(t), this.lang = t.readCString(), this.name = t.readCString(), this.description = t.readCString(), this.tags = t.readCString();
	}
}, vh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "AccessibilityTextProperty";
	}
	static {
		this.fourcc = "altt";
	}
	parse(t) {
		this.parseFullHeader(t), this.alt_text = t.readCString(), this.alt_lang = t.readCString();
	}
}, wh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "UncompressedFrameConfigBox";
	}
	static {
		this.fourcc = "uncC";
	}
	parse(t) {
		if (this.parseFullHeader(t), this.profile = t.readString(4), this.version !== 1) {
			if (this.version === 0) {
				this.component_count = t.readUint32(), this.component_index = [], this.component_bit_depth_minus_one = [], this.component_format = [], this.component_align_size = [];
				for (let i = 0; i < this.component_count; i++) this.component_index.push(t.readUint16()), this.component_bit_depth_minus_one.push(t.readUint8()), this.component_format.push(t.readUint8()), this.component_align_size.push(t.readUint8());
				this.sampling_type = t.readUint8(), this.interleave_type = t.readUint8(), this.block_size = t.readUint8();
				const e = t.readUint8();
				this.component_little_endian = e >> 7 & 1, this.block_pad_lsb = e >> 6 & 1, this.block_little_endian = e >> 5 & 1, this.block_reversed = e >> 4 & 1, this.pad_unknown = e >> 3 & 1, this.pixel_size = t.readUint32(), this.row_align_size = t.readUint32(), this.tile_align_size = t.readUint32(), this.num_tile_cols_minus_one = t.readUint32(), this.num_tile_rows_minus_one = t.readUint32();
			}
		}
	}
}, Bh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "DataEntryUrnBox";
	}
	static {
		this.fourcc = "urn ";
	}
	parse(t) {
		this.parseFullHeader(t), this.name = t.readCString(), this.size - this.hdr_size - this.name.length - 1 > 0 && (this.location = t.readCString());
	}
	write(t) {
		this.version = 0, this.flags = 0, this.size = this.name.length + 1 + (this.location ? this.location.length + 1 : 0), this.writeHeader(t), t.writeCString(this.name), this.location && t.writeCString(this.location);
	}
}, Sh = class extends _ {
	constructor(...t) {
		super(...t), this.box_name = "WebVTTConfigurationBox";
	}
	static {
		this.fourcc = "vttC";
	}
	parse(t) {
		this.text = t.readString(this.size - this.hdr_size);
	}
}, Uh = class extends p {
	constructor(...t) {
		super(...t), this.box_name = "VvcNALUConfigBox";
	}
	static {
		this.fourcc = "vvnC";
	}
	parse(t) {
		this.parseFullHeader(t);
		const e = t.readUint8();
		this.lengthSizeMinusOne = e & 3;
	}
}, zh = class extends L {
	static {
		this.grouping_type = "alst";
	}
	parse(t) {
		const e = t.readUint16();
		this.first_output_sample = t.readUint16(), this.sample_offset = [];
		for (let s = 0; s < e; s++) this.sample_offset[s] = t.readUint32();
		const i = this.description_length - 4 - 4 * e;
		this.num_output_samples = [], this.num_total_samples = [];
		for (let s = 0; s < i / 4; s++) this.num_output_samples[s] = t.readUint16(), this.num_total_samples[s] = t.readUint16();
	}
}, kh = class extends L {
	static {
		this.grouping_type = "avll";
	}
	parse(t) {
		this.layerNumber = t.readUint8(), this.accurateStatisticsFlag = t.readUint8(), this.avgBitRate = t.readUint16(), this.avgFrameRate = t.readUint16();
	}
}, Eh = class extends L {
	static {
		this.grouping_type = "avss";
	}
	parse(t) {
		this.subSequenceIdentifier = t.readUint16(), this.layerNumber = t.readUint8();
		const e = t.readUint8();
		this.durationFlag = e >> 7, this.avgRateFlag = e >> 6 & 1, this.durationFlag && (this.duration = t.readUint32()), this.avgRateFlag && (this.accurateStatisticsFlag = t.readUint8(), this.avgBitRate = t.readUint16(), this.avgFrameRate = t.readUint16()), this.dependency = [];
		const i = t.readUint8();
		for (let s = 0; s < i; s++) this.dependency.push({
			subSeqDirectionFlag: t.readUint8(),
			layerNumber: t.readUint8(),
			subSequenceIdentifier: t.readUint16()
		});
	}
}, Ch = class extends L {
	static {
		this.grouping_type = "dtrt";
	}
	parse(t) {
		f.warn("BoxParser", "Sample Group type: " + this.grouping_type + " not fully parsed");
	}
}, Ih = class extends L {
	static {
		this.grouping_type = "mvif";
	}
	parse(t) {
		f.warn("BoxParser", "Sample Group type: " + this.grouping_type + " not fully parsed");
	}
}, Th = class extends L {
	static {
		this.grouping_type = "prol";
	}
	parse(t) {
		this.roll_distance = t.readInt16();
	}
}, Fh = class extends L {
	static {
		this.grouping_type = "rap ";
	}
	parse(t) {
		const e = t.readUint8();
		this.num_leading_samples_known = e >> 7, this.num_leading_samples = e & 127;
	}
}, Ah = class extends L {
	static {
		this.grouping_type = "rash";
	}
	parse(t) {
		if (this.operation_point_count = t.readUint16(), this.description_length !== 2 + (this.operation_point_count === 1 ? 2 : this.operation_point_count * 6) + 9) f.warn("BoxParser", "Mismatch in " + this.grouping_type + " sample group length"), this.data = t.readUint8Array(this.description_length - 2);
		else {
			if (this.operation_point_count === 1) this.target_rate_share = t.readUint16();
			else {
				this.target_rate_share = [], this.available_bitrate = [];
				for (let e = 0; e < this.operation_point_count; e++) this.available_bitrate[e] = t.readUint32(), this.target_rate_share[e] = t.readUint16();
			}
			this.maximum_bitrate = t.readUint32(), this.minimum_bitrate = t.readUint32(), this.discard_priority = t.readUint8();
		}
	}
}, Ph = class extends L {
	static {
		this.grouping_type = "roll";
	}
	parse(t) {
		this.roll_distance = t.readInt16();
	}
}, Mh = class extends L {
	static {
		this.grouping_type = "scif";
	}
	parse(t) {
		f.warn("BoxParser", "Sample Group type: " + this.grouping_type + " not fully parsed");
	}
}, Dh = class extends L {
	static {
		this.grouping_type = "scnm";
	}
	parse(t) {
		f.warn("BoxParser", "Sample Group type: " + this.grouping_type + " not fully parsed");
	}
}, Oh = class extends L {
	static {
		this.grouping_type = "seig";
	}
	parse(t) {
		this.reserved = t.readUint8();
		const e = t.readUint8();
		this.crypt_byte_block = e >> 4, this.skip_byte_block = e & 15, this.isProtected = t.readUint8(), this.Per_Sample_IV_Size = t.readUint8(), this.KID = Ut(t), this.constant_IV_size = 0, this.constant_IV = 0, this.isProtected === 1 && this.Per_Sample_IV_Size === 0 && (this.constant_IV_size = t.readUint8(), this.constant_IV = t.readUint8Array(this.constant_IV_size));
	}
}, Lh = class extends L {
	static {
		this.grouping_type = "stsa";
	}
	parse(t) {
		f.warn("BoxParser", "Sample Group type: " + this.grouping_type + " not fully parsed");
	}
}, Rh = class extends L {
	static {
		this.grouping_type = "sync";
	}
	parse(t) {
		const e = t.readUint8();
		this.NAL_unit_type = e & 63;
	}
}, Nh = class extends L {
	static {
		this.grouping_type = "tele";
	}
	parse(t) {
		const e = t.readUint8();
		this.level_independently_decodable = e >> 7;
	}
}, Hh = class extends L {
	static {
		this.grouping_type = "tsas";
	}
	parse(t) {
		f.warn("BoxParser", "Sample Group type: " + this.grouping_type + " not fully parsed");
	}
}, Vh = class extends L {
	static {
		this.grouping_type = "tscl";
	}
	parse(t) {
		f.warn("BoxParser", "Sample Group type: " + this.grouping_type + " not fully parsed");
	}
}, Gh = class extends L {
	static {
		this.grouping_type = "vipr";
	}
	parse(t) {
		f.warn("BoxParser", "Sample Group type: " + this.grouping_type + " not fully parsed");
	}
}, as = class extends _ {
	static {
		this.fourcc = "uuid";
	}
}, Dt = class extends p {
	static {
		this.fourcc = "uuid";
	}
}, jh = class extends Dt {
	constructor(...t) {
		super(...t), this.box_name = "LiveServerManifestBox";
	}
	static {
		this.uuid = "a5d40b30e81411ddba2f0800200c9a66";
	}
	parse(t) {
		this.parseFullHeader(t), this.LiveServerManifest = t.readString(this.size - this.hdr_size).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
	}
}, Wh = class extends Dt {
	constructor(...t) {
		super(...t), this.box_name = "PiffProtectionSystemSpecificHeaderBox";
	}
	static {
		this.uuid = "d08a4f1810f34a82b6c832d8aba183d3";
	}
	parse(t) {
		this.parseFullHeader(t), this.system_id = Ut(t);
		const e = t.readUint32();
		e > 0 && (this.data = t.readUint8Array(e));
	}
}, $h = class extends Dt {
	constructor(...t) {
		super(...t), this.box_name = "PiffSampleEncryptionBox";
	}
	static {
		this.uuid = "a2394f525a9b4f14a2446c427c648df4";
	}
}, qh = class extends Dt {
	constructor(...t) {
		super(...t), this.box_name = "PiffTrackEncryptionBox";
	}
	static {
		this.uuid = "8974dbce7be74c5184f97148f9882554";
	}
	parse(t) {
		this.parseFullHeader(t), this.default_AlgorithmID = t.readUint24(), this.default_IV_size = t.readUint8(), this.default_KID = Ut(t);
	}
}, Yh = class extends Dt {
	constructor(...t) {
		super(...t), this.box_name = "TfrfBox";
	}
	static {
		this.uuid = "d4807ef2ca3946958e5426cb9e46a79f";
	}
	parse(t) {
		this.parseFullHeader(t), this.fragment_count = t.readUint8(), this.entries = [];
		for (let e = 0; e < this.fragment_count; e++) {
			let i, s;
			this.version === 1 ? (i = t.readUint64(), s = t.readUint64()) : (i = t.readUint32(), s = t.readUint32()), this.entries.push({
				absolute_time: i,
				absolute_duration: s
			});
		}
	}
}, Qh = class extends Dt {
	constructor(...t) {
		super(...t), this.box_name = "TfxdBox";
	}
	static {
		this.uuid = "6d1d9b0542d544e680e2141daff757b2";
	}
	parse(t) {
		this.parseFullHeader(t), this.version === 1 ? (this.absolute_time = t.readUint64(), this.duration = t.readUint64()) : (this.absolute_time = t.readUint32(), this.duration = t.readUint32());
	}
}, Xh = class extends as {
	constructor(...t) {
		super(...t), this.box_name = "ItemContentIDProperty";
	}
	static {
		this.uuid = "261ef3741d975bbaacbd9d2c8ea73522";
	}
	parse(t) {
		this.content_id = t.readCString();
	}
}, Kh = class extends as {
	constructor(...t) {
		super(...t), this.box_name = "ItemComponentContentIDProperty";
	}
	static {
		this.uuid = "9db9dd6e373c5a4e811021fc83a911fd";
	}
	parse(t) {
		this.number_of_components = t.readUint32(), this.content_ids = [];
		for (let e = 0; e < this.number_of_components; e++) {
			const i = t.readCString();
			this.content_ids.push(i);
		}
	}
};
Gs(di({
	CoLLBox: () => ga,
	ItemComponentContentIDPropertyBox: () => Kh,
	ItemContentIDPropertyBox: () => Xh,
	OpusSampleEntry: () => Sn,
	SmDmBox: () => Yo,
	a1lxBox: () => na,
	a1opBox: () => aa,
	a3asSampleEntry: () => Tn,
	ac_3SampleEntry: () => yn,
	ac_4SampleEntry: () => vn,
	aebrBox: () => La,
	afbrBox: () => Ra,
	albcBox: () => Na,
	alstSampleGroupEntry: () => zh,
	altrBox: () => Ha,
	alttBox: () => vh,
	amveBox: () => Zi,
	auxCBox: () => oa,
	av01SampleEntry: () => Yr,
	av1CBox: () => Er,
	av3aSampleEntry: () => In,
	av3cBox: () => Ar,
	avc1SampleEntry: () => jr,
	avc2SampleEntry: () => Wr,
	avc3SampleEntry: () => $r,
	avc4SampleEntry: () => qr,
	avcCBox: () => ui,
	avllSampleGroupEntry: () => kh,
	avs3SampleEntry: () => Qr,
	avssSampleGroupEntry: () => Eh,
	brstBox: () => Va,
	btrtBox: () => ha,
	bxmlBox: () => Js,
	cclvBox: () => ts,
	ccstBox: () => la,
	cdefBox: () => da,
	clapBox: () => ca,
	clefBox: () => Ao,
	clliBox: () => es,
	cmexBox: () => fa,
	cminBox: () => ua,
	cmpCBox: () => pa,
	cmpdBox: () => _a,
	co64Box: () => ma,
	colrBox: () => Gr,
	coviBox: () => ya,
	cprtBox: () => va,
	cschBox: () => wa,
	cslgBox: () => Ba,
	cttsBox: () => Sa,
	cuvvBox: () => ka,
	dOpsBox: () => Ma,
	dac3Box: () => Ea,
	dataBox: () => Lt,
	dav1SampleEntry: () => Xr,
	dca3Box: () => Or,
	dec3Box: () => Ca,
	dfLaBox: () => Ia,
	dimmBox: () => Ta,
	dinfBox: () => xi,
	dmax: () => Fa,
	dmedBox: () => Aa,
	dmlpBox: () => Pa,
	dobrBox: () => Ga,
	drefBox: () => wi,
	drepBox: () => Da,
	dtrtSampleGroupEntry: () => Ch,
	dvh1SampleEntry: () => an,
	dvheSampleEntry: () => on,
	ec_3SampleEntry: () => wn,
	edtsBox: () => tr,
	elngBox: () => Bi,
	elstBox: () => Oa,
	emsgBox: () => Xn,
	encaSampleEntry: () => An,
	encmSampleEntry: () => Ln,
	encsSampleEntry: () => Mn,
	enctSampleEntry: () => On,
	encuSampleEntry: () => Pn,
	encvSampleEntry: () => Fn,
	enofBox: () => Mo,
	eqivBox: () => ja,
	esdsBox: () => Lr,
	etypBox: () => gr,
	fLaCSampleEntry: () => Cn,
	favcBox: () => Wa,
	fielBox: () => eo,
	fobrBox: () => $a,
	freeBox: () => Ys,
	frmaBox: () => io,
	ftypBox: () => Si,
	grplBox: () => _r,
	hdlrBox: () => Ui,
	hev1SampleEntry: () => Zr,
	hev2SampleEntry: () => tn,
	hinfBox: () => nr,
	hmhdBox: () => pi,
	hntiBox: () => rr,
	hvc1SampleEntry: () => Kr,
	hvc2SampleEntry: () => Jr,
	hvcCBox: () => zi,
	hvt1SampleEntry: () => en,
	iaugBox: () => qa,
	idatBox: () => qs,
	iinfBox: () => yr,
	ilocBox: () => vr,
	ilstBox: () => Do,
	imirBox: () => so,
	infeBox: () => br,
	iodsBox: () => Xs,
	ipcoBox: () => pr,
	ipmaBox: () => ro,
	iproBox: () => Zs,
	iprpBox: () => ur,
	irefBox: () => Br,
	irotBox: () => no,
	ispeBox: () => ao,
	itaiBox: () => oo,
	j2kHBox: () => mr,
	j2kiSampleEntry: () => pn,
	keysBox: () => Oo,
	kindBox: () => ho,
	levaBox: () => lo,
	lhe1SampleEntry: () => sn,
	lhv1SampleEntry: () => rn,
	lhvCBox: () => co,
	lselBox: () => fo,
	lvc1SampleEntry: () => nn,
	lvcCBox: () => Nr,
	m4aeSampleEntry: () => bn,
	maxrBox: () => uo,
	mdatBox: () => te,
	mdcvBox: () => is,
	mdhdBox: () => ki,
	mdiaBox: () => mi,
	mecoBox: () => sr,
	mehdBox: () => Ei,
	metaBox: () => Ur,
	mettSampleEntry: () => zr,
	metxSampleEntry: () => kr,
	mfhdBox: () => Ii,
	mfraBox: () => ir,
	mfroBox: () => po,
	mha1SampleEntry: () => Un,
	mha2SampleEntry: () => zn,
	mhaCBox: () => mo,
	mhm1SampleEntry: () => kn,
	mhm2SampleEntry: () => En,
	minfBox: () => gi,
	miniBox: () => _o,
	mjp2SampleEntry: () => _n,
	mjpgSampleEntry: () => mn,
	mlpaSampleEntry: () => Bn,
	moofBox: () => yi,
	moovBox: () => ie,
	mp4aSampleEntry: () => Pi,
	mp4sSampleEntry: () => Dn,
	mp4vSampleEntry: () => xn,
	mskCBox: () => go,
	msrcTrackGroupTypeBox: () => uh,
	mvexBox: () => Ce,
	mvhdBox: () => Ti,
	mvifSampleGroupEntry: () => Ih,
	ndwtBox: () => ss,
	nmhdBox: () => ee,
	npckBox: () => xo,
	numpBox: () => bo,
	padbBox: () => vo,
	panoBox: () => Ya,
	paspBox: () => wo,
	paylBox: () => Bo,
	paytBox: () => So,
	pdinBox: () => Uo,
	piffLsmBox: () => jh,
	piffPsshBox: () => Wh,
	piffSencBox: () => $h,
	piffTencBox: () => qh,
	piffTfrfBox: () => Yh,
	piffTfxdBox: () => Qh,
	pitmBox: () => Sr,
	pixiBox: () => ko,
	pmaxBox: () => Eo,
	povdBox: () => xr,
	prdiBox: () => Co,
	prfrBox: () => Io,
	prftBox: () => To,
	prgrBox: () => Za,
	profBox: () => Lo,
	prolSampleGroupEntry: () => Th,
	psshBox: () => Fo,
	pymdBox: () => to,
	rapSampleGroupEntry: () => Fh,
	rashSampleGroupEntry: () => Ah,
	resvSampleEntry: () => Rn,
	reveBox: () => rs,
	rinfBox: () => lr,
	rollSampleGroupEntry: () => Ph,
	rtp_Box: () => No,
	saioBox: () => Ho,
	saizBox: () => Vo,
	sbgpBox: () => jn,
	sbpmBox: () => jo,
	sbttSampleEntry: () => Nn,
	schiBox: () => dr,
	schmBox: () => Wo,
	scifSampleGroupEntry: () => Mh,
	scnmSampleGroupEntry: () => Dh,
	sdp_Box: () => $o,
	sdtpBox: () => Wn,
	seigSampleGroupEntry: () => Oh,
	sencBox: () => qo,
	sgpdBox: () => $n,
	sidxBox: () => qn,
	sinfBox: () => hr,
	skipBox: () => Qs,
	slidBox: () => Qa,
	smhdBox: () => Di,
	sratBox: () => Qo,
	ssixBox: () => Kn,
	stblBox: () => bi,
	stcoBox: () => Oi,
	stdpBox: () => Xo,
	sterBox: () => Xa,
	sthdBox: () => Li,
	stppSampleEntry: () => Mi,
	strdBox: () => or,
	striBox: () => Ko,
	strkBox: () => ar,
	stsaSampleGroupEntry: () => Lh,
	stscBox: () => Ri,
	stsdBox: () => Ni,
	stsgBox: () => Jo,
	stshBox: () => Zo,
	stssBox: () => th,
	stszBox: () => Hi,
	sttsBox: () => Vi,
	stviBox: () => eh,
	stxtSampleEntry: () => Hn,
	stypBox: () => Jn,
	stz2Box: () => ih,
	subsBox: () => sh,
	syncSampleGroupEntry: () => Rh,
	taicBox: () => rh,
	taptBox: () => Ro,
	teleSampleGroupEntry: () => Nh,
	tencBox: () => nh,
	tfdtBox: () => Gi,
	tfhdBox: () => ji,
	tfraBox: () => oh,
	tkhdBox: () => Wi,
	tmaxBox: () => hh,
	tminBox: () => lh,
	totlBox: () => dh,
	tpayBox: () => ch,
	tpylBox: () => fh,
	trafBox: () => vi,
	trakBox: () => _i,
	trefBox: () => ph,
	trepBox: () => _h,
	trexBox: () => Ie,
	trgrBox: () => cr,
	trpyBox: () => mh,
	trunBox: () => $i,
	tsasSampleGroupEntry: () => Hh,
	tsclSampleGroupEntry: () => Vh,
	tselBox: () => gh,
	tsynBox: () => Ka,
	tx3gSampleEntry: () => Vn,
	txtcBox: () => xh,
	tycoBox: () => bh,
	udesBox: () => yh,
	udtaBox: () => fr,
	uncCBox: () => wh,
	uncvSampleEntry: () => gn,
	urlBox: () => qi,
	urnBox: () => Bh,
	viprSampleGroupEntry: () => Gh,
	vmhdBox: () => Yi,
	vp08SampleEntry: () => fn,
	vp09SampleEntry: () => un,
	vpcCBox: () => Hr,
	vttCBox: () => Sh,
	vttcBox: () => er,
	vvc1SampleEntry: () => hn,
	vvcCBox: () => Vr,
	vvcNSampleEntry: () => cn,
	vvi1SampleEntry: () => ln,
	vvnCBox: () => Uh,
	vvs1SampleEntry: () => dn,
	waveBox: () => Rr,
	wbbrBox: () => Ja,
	wvttSampleEntry: () => Gn,
	xmlBox: () => Ks
}));
js(Zn);
var Ge = (t, e, i) => {
	if (!e.has(t)) throw TypeError("Cannot " + i);
}, d = (t, e, i) => (Ge(t, e, "read from private field"), i ? i.call(t) : e.get(t)), B = (t, e, i) => {
	if (e.has(t)) throw TypeError("Cannot add the same private member more than once");
	e instanceof WeakSet ? e.add(t) : e.set(t, i);
}, W = (t, e, i, s) => (Ge(t, e, "write to private field"), s ? s.call(t, i) : e.set(t, i), i), Jh = (t, e, i, s) => ({
	set _(r) {
		W(t, e, r, i);
	},
	get _() {
		return d(t, e, s);
	}
}), z = (t, e, i) => (Ge(t, e, "access private method"), i), k = /* @__PURE__ */ new Uint8Array(8), ht = new DataView(k.buffer), H = (t) => [(t % 256 + 256) % 256], I = (t) => (ht.setUint16(0, t, !1), [k[0], k[1]]), Zh = (t) => (ht.setInt16(0, t, !1), [k[0], k[1]]), os = (t) => (ht.setUint32(0, t, !1), [
	k[1],
	k[2],
	k[3]
]), g = (t) => (ht.setUint32(0, t, !1), [
	k[0],
	k[1],
	k[2],
	k[3]
]), tl = (t) => (ht.setInt32(0, t, !1), [
	k[0],
	k[1],
	k[2],
	k[3]
]), kt = (t) => (ht.setUint32(0, Math.floor(t / 2 ** 32), !1), ht.setUint32(4, t, !1), [
	k[0],
	k[1],
	k[2],
	k[3],
	k[4],
	k[5],
	k[6],
	k[7]
]), je = (t) => (ht.setInt16(0, 256 * t, !1), [k[0], k[1]]), at = (t) => (ht.setInt32(0, 2 ** 16 * t, !1), [
	k[0],
	k[1],
	k[2],
	k[3]
]), ke = (t) => (ht.setInt32(0, 2 ** 30 * t, !1), [
	k[0],
	k[1],
	k[2],
	k[3]
]), et = (t, e = !1) => {
	let i = Array(t.length).fill(null).map((s, r) => t.charCodeAt(r));
	return e && i.push(0), i;
}, ce = (t) => t && t[t.length - 1], We = (t) => {
	let e;
	for (let i of t) (!e || i.presentationTimestamp > e.presentationTimestamp) && (e = i);
	return e;
}, ot = (t, e, i = !0) => {
	let s = t * e;
	return i ? Math.round(s) : s;
}, hs = (t) => {
	let e = t * (Math.PI / 180), i = Math.cos(e), s = Math.sin(e);
	return [
		i,
		s,
		0,
		-s,
		i,
		0,
		0,
		0,
		1
	];
}, ls = hs(0), ds = (t) => [
	at(t[0]),
	at(t[1]),
	ke(t[2]),
	at(t[3]),
	at(t[4]),
	ke(t[5]),
	at(t[6]),
	at(t[7]),
	ke(t[8])
], Vt = (t) => !t || typeof t != "object" ? t : Array.isArray(t) ? t.map(Vt) : Object.fromEntries(Object.entries(t).map(([e, i]) => [e, Vt(i)])), Pt = (t) => t >= 0 && t < 2 ** 32, R = (t, e, i) => ({
	type: t,
	contents: e && new Uint8Array(e.flat(10)),
	children: i
}), P = (t, e, i, s, r) => R(t, [
	H(e),
	os(i),
	s ?? []
], r), el = (t) => {
	let e = 512;
	return t.fragmented ? R("ftyp", [
		et("iso5"),
		g(e),
		et("iso5"),
		et("iso6"),
		et("mp41")
	]) : R("ftyp", [
		et("isom"),
		g(e),
		et("isom"),
		t.holdsAvc ? et("avc1") : [],
		et("mp41")
	]);
}, Te = (t) => ({
	type: "mdat",
	largeSize: t
}), il = (t) => ({
	type: "free",
	size: t
}), re = (t, e, i = !1) => R("moov", null, [
	sl(e, t),
	...t.map((s) => rl(s, e)),
	i ? Ml(t) : null
]), sl = (t, e) => {
	let i = ot(Math.max(0, ...e.filter((a) => a.samples.length > 0).map((a) => {
		const o = We(a.samples);
		return o.presentationTimestamp + o.duration;
	})), Pe), s = Math.max(...e.map((a) => a.id)) + 1, r = !Pt(t) || !Pt(i), n = r ? kt : g;
	return P("mvhd", +r, 0, [
		n(t),
		n(t),
		g(Pe),
		n(i),
		at(1),
		je(1),
		Array(10).fill(0),
		ds(ls),
		Array(24).fill(0),
		g(s)
	]);
}, rl = (t, e) => R("trak", null, [nl(t, e), al(t, e)]), nl = (t, e) => {
	let i = We(t.samples), s = ot(i ? i.presentationTimestamp + i.duration : 0, Pe), r = !Pt(e) || !Pt(s), n = r ? kt : g, a;
	return t.info.type === "video" ? a = typeof t.info.rotation == "number" ? hs(t.info.rotation) : t.info.rotation : a = ls, P("tkhd", +r, 3, [
		n(e),
		n(e),
		g(t.id),
		g(0),
		n(s),
		Array(8).fill(0),
		I(0),
		I(0),
		je(t.info.type === "audio" ? 1 : 0),
		I(0),
		ds(a),
		at(t.info.type === "video" ? t.info.width : 0),
		at(t.info.type === "video" ? t.info.height : 0)
	]);
}, al = (t, e) => R("mdia", null, [
	ol(t, e),
	hl(t.info.type === "video" ? "vide" : "soun"),
	ll(t)
]), ol = (t, e) => {
	let i = We(t.samples), s = ot(i ? i.presentationTimestamp + i.duration : 0, t.timescale), r = !Pt(e) || !Pt(s), n = r ? kt : g;
	return P("mdhd", +r, 0, [
		n(e),
		n(e),
		g(t.timescale),
		n(s),
		I(21956),
		I(0)
	]);
}, hl = (t) => P("hdlr", 0, 0, [
	et("mhlr"),
	et(t),
	g(0),
	g(0),
	g(0),
	et("mp4-muxer-hdlr", !0)
]), ll = (t) => R("minf", null, [
	t.info.type === "video" ? dl() : cl(),
	fl(),
	_l(t)
]), dl = () => P("vmhd", 0, 1, [
	I(0),
	I(0),
	I(0),
	I(0)
]), cl = () => P("smhd", 0, 0, [I(0), I(0)]), fl = () => R("dinf", null, [ul()]), ul = () => P("dref", 0, 0, [g(1)], [pl()]), pl = () => P("url ", 0, 1), _l = (t) => {
	const e = t.compositionTimeOffsetTable.length > 1 || t.compositionTimeOffsetTable.some((i) => i.sampleCompositionTimeOffset !== 0);
	return R("stbl", null, [
		ml(t),
		Cl(t),
		Il(t),
		Tl(t),
		Fl(t),
		Al(t),
		e ? Pl(t) : null
	]);
}, ml = (t) => P("stsd", 0, 0, [g(1)], [t.info.type === "video" ? gl(Wl[t.info.codec], t) : zl(ql[t.info.codec], t)]), gl = (t, e) => R(t, [
	Array(6).fill(0),
	I(1),
	I(0),
	I(0),
	Array(12).fill(0),
	I(e.info.width),
	I(e.info.height),
	g(4718592),
	g(4718592),
	g(0),
	I(1),
	Array(32).fill(0),
	I(24),
	Zh(65535)
], [$l[e.info.codec](e), e.info.decoderConfig.colorSpace ? vl(e) : null]), xl = {
	bt709: 1,
	bt470bg: 5,
	smpte170m: 6
}, bl = {
	bt709: 1,
	smpte170m: 6,
	"iec61966-2-1": 13
}, yl = {
	rgb: 0,
	bt709: 1,
	bt470bg: 5,
	smpte170m: 6
}, vl = (t) => R("colr", [
	et("nclx"),
	I(xl[t.info.decoderConfig.colorSpace.primaries]),
	I(bl[t.info.decoderConfig.colorSpace.transfer]),
	I(yl[t.info.decoderConfig.colorSpace.matrix]),
	H((t.info.decoderConfig.colorSpace.fullRange ? 1 : 0) << 7)
]), wl = (t) => t.info.decoderConfig && R("avcC", [...new Uint8Array(t.info.decoderConfig.description)]), Bl = (t) => t.info.decoderConfig && R("hvcC", [...new Uint8Array(t.info.decoderConfig.description)]), Sl = (t) => {
	if (!t.info.decoderConfig) return null;
	let e = t.info.decoderConfig;
	if (!e.colorSpace) throw new Error("'colorSpace' is required in the decoder config for VP9.");
	let i = e.codec.split("."), s = Number(i[1]), r = Number(i[2]), n = (Number(i[3]) << 4) + Number(e.colorSpace.fullRange);
	return P("vpcC", 1, 0, [
		H(s),
		H(r),
		H(n),
		H(2),
		H(2),
		H(2),
		I(0)
	]);
}, Ul = () => R("av1C", [
	129,
	0,
	0,
	0
]), zl = (t, e) => R(t, [
	Array(6).fill(0),
	I(1),
	I(0),
	I(0),
	g(0),
	I(e.info.numberOfChannels),
	I(16),
	I(0),
	I(0),
	at(e.info.sampleRate)
], [Yl[e.info.codec](e)]), kl = (t) => {
	let e = new Uint8Array(t.info.decoderConfig.description);
	return P("esds", 0, 0, [
		g(58753152),
		H(32 + e.byteLength),
		I(1),
		H(0),
		g(75530368),
		H(18 + e.byteLength),
		H(64),
		H(21),
		os(0),
		g(130071),
		g(130071),
		g(92307584),
		H(e.byteLength),
		...e,
		g(0x6808080),
		H(1),
		H(2)
	]);
}, El = (t) => {
	let e = 3840, i = 0;
	const s = t.info.decoderConfig?.description;
	if (s) {
		if (s.byteLength < 18) throw new TypeError("Invalid decoder description provided for Opus; must be at least 18 bytes long.");
		const r = ArrayBuffer.isView(s) ? new DataView(s.buffer, s.byteOffset, s.byteLength) : new DataView(s);
		e = r.getUint16(10, !0), i = r.getInt16(14, !0);
	}
	return R("dOps", [
		H(0),
		H(t.info.numberOfChannels),
		I(e),
		g(t.info.sampleRate),
		je(i),
		H(0)
	]);
}, Cl = (t) => P("stts", 0, 0, [g(t.timeToSampleTable.length), t.timeToSampleTable.map((e) => [g(e.sampleCount), g(e.sampleDelta)])]), Il = (t) => {
	if (t.samples.every((i) => i.type === "key")) return null;
	let e = [...t.samples.entries()].filter(([, i]) => i.type === "key");
	return P("stss", 0, 0, [g(e.length), e.map(([i]) => g(i + 1))]);
}, Tl = (t) => P("stsc", 0, 0, [g(t.compactlyCodedChunkTable.length), t.compactlyCodedChunkTable.map((e) => [
	g(e.firstChunk),
	g(e.samplesPerChunk),
	g(1)
])]), Fl = (t) => P("stsz", 0, 0, [
	g(0),
	g(t.samples.length),
	t.samples.map((e) => g(e.size))
]), Al = (t) => t.finalizedChunks.length > 0 && ce(t.finalizedChunks).offset >= 2 ** 32 ? P("co64", 0, 0, [g(t.finalizedChunks.length), t.finalizedChunks.map((e) => kt(e.offset))]) : P("stco", 0, 0, [g(t.finalizedChunks.length), t.finalizedChunks.map((e) => g(e.offset))]), Pl = (t) => P("ctts", 0, 0, [g(t.compositionTimeOffsetTable.length), t.compositionTimeOffsetTable.map((e) => [g(e.sampleCount), g(e.sampleCompositionTimeOffset)])]), Ml = (t) => R("mvex", null, t.map(Dl)), Dl = (t) => P("trex", 0, 0, [
	g(t.id),
	g(1),
	g(0),
	g(0),
	g(0)
]), li = (t, e) => R("moof", null, [Ol(t), ...e.map(Ll)]), Ol = (t) => P("mfhd", 0, 0, [g(t)]), cs = (t) => {
	let e = 0, i = 0, s = t.type === "delta";
	return i |= +s, s ? e |= 1 : e |= 2, e << 24 | i << 16 | 0;
}, Ll = (t) => R("traf", null, [
	Rl(t),
	Nl(t),
	Hl(t)
]), Rl = (t) => {
	let e = 0;
	e |= 8, e |= 16, e |= 32, e |= 131072;
	let i = t.currentChunk.samples[1] ?? t.currentChunk.samples[0], s = {
		duration: i.timescaleUnitsToNextSample,
		size: i.size,
		flags: cs(i)
	};
	return P("tfhd", 0, e, [
		g(t.id),
		g(s.duration),
		g(s.size),
		g(s.flags)
	]);
}, Nl = (t) => P("tfdt", 1, 0, [kt(ot(t.currentChunk.startTimestamp, t.timescale))]), Hl = (t) => {
	let e = t.currentChunk.samples.map((x) => x.timescaleUnitsToNextSample), i = t.currentChunk.samples.map((x) => x.size), s = t.currentChunk.samples.map(cs), r = t.currentChunk.samples.map((x) => ot(x.presentationTimestamp - x.decodeTimestamp, t.timescale)), n = new Set(e), a = new Set(i), o = new Set(s), l = new Set(r), h = o.size === 2 && s[0] !== s[1], c = n.size > 1, u = a.size > 1, m = !h && o.size > 1, v = l.size > 1 || [...l].some((x) => x !== 0), y = 0;
	return y |= 1, y |= 4 * +h, y |= 256 * +c, y |= 512 * +u, y |= 1024 * +m, y |= 2048 * +v, P("trun", 1, y, [
		g(t.currentChunk.samples.length),
		g(t.currentChunk.offset - t.currentChunk.moofOffset || 0),
		h ? g(s[0]) : [],
		t.currentChunk.samples.map((x, T) => [
			c ? g(e[T]) : [],
			u ? g(i[T]) : [],
			m ? g(s[T]) : [],
			v ? tl(r[T]) : []
		])
	]);
}, Vl = (t) => R("mfra", null, [...t.map(Gl), jl()]), Gl = (t, e) => P("tfra", 1, 0, [
	g(t.id),
	g(63),
	g(t.finalizedChunks.length),
	t.finalizedChunks.map((i) => [
		kt(ot(i.startTimestamp, t.timescale)),
		kt(i.moofOffset),
		g(e + 1),
		g(1),
		g(1)
	])
]), jl = () => P("mfro", 0, 0, [g(0)]), Wl = {
	avc: "avc1",
	hevc: "hvc1",
	vp9: "vp09",
	av1: "av01"
}, $l = {
	avc: wl,
	hevc: Bl,
	vp9: Sl,
	av1: Ul
}, ql = {
	aac: "mp4a",
	opus: "Opus"
}, Yl = {
	aac: kl,
	opus: El
}, be = class {}, fs = class extends be {
	constructor() {
		super(...arguments), this.buffer = null;
	}
}, us = class extends be {
	constructor(t) {
		if (super(), this.options = t, typeof t != "object") throw new TypeError("StreamTarget requires an options object to be passed to its constructor.");
		if (t.onData) {
			if (typeof t.onData != "function") throw new TypeError("options.onData, when provided, must be a function.");
			if (t.onData.length < 2) throw new TypeError("options.onData, when provided, must be a function that takes in at least two arguments (data and position). Ignoring the position argument, which specifies the byte offset at which the data is to be written, can lead to broken outputs.");
		}
		if (t.chunked !== void 0 && typeof t.chunked != "boolean") throw new TypeError("options.chunked, when provided, must be a boolean.");
		if (t.chunkSize !== void 0 && (!Number.isInteger(t.chunkSize) || t.chunkSize < 1024)) throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.");
	}
}, Ql = class extends be {
	constructor(t, e) {
		if (super(), this.stream = t, this.options = e, !(t instanceof FileSystemWritableFileStream)) throw new TypeError("FileSystemWritableFileStreamTarget requires a FileSystemWritableFileStream instance.");
		if (e !== void 0 && typeof e != "object") throw new TypeError("FileSystemWritableFileStreamTarget's options, when provided, must be an object.");
		if (e && e.chunkSize !== void 0 && (!Number.isInteger(e.chunkSize) || e.chunkSize <= 0)) throw new TypeError("options.chunkSize, when provided, must be a positive integer");
	}
}, bt, It, ps = class {
	constructor() {
		this.pos = 0, B(this, bt, /* @__PURE__ */ new Uint8Array(8)), B(this, It, new DataView(d(this, bt).buffer)), this.offsets = /* @__PURE__ */ new WeakMap();
	}
	seek(t) {
		this.pos = t;
	}
	writeU32(t) {
		d(this, It).setUint32(0, t, !1), this.write(d(this, bt).subarray(0, 4));
	}
	writeU64(t) {
		d(this, It).setUint32(0, Math.floor(t / 2 ** 32), !1), d(this, It).setUint32(4, t, !1), this.write(d(this, bt).subarray(0, 8));
	}
	writeAscii(t) {
		for (let e = 0; e < t.length; e++) d(this, It).setUint8(e % 8, t.charCodeAt(e)), e % 8 === 7 && this.write(d(this, bt));
		t.length % 8 !== 0 && this.write(d(this, bt).subarray(0, t.length % 8));
	}
	writeBox(t) {
		if (this.offsets.set(t, this.pos), t.contents && !t.children) this.writeBoxHeader(t, t.size ?? t.contents.byteLength + 8), this.write(t.contents);
		else {
			let e = this.pos;
			if (this.writeBoxHeader(t, 0), t.contents && this.write(t.contents), t.children) for (let r of t.children) r && this.writeBox(r);
			let i = this.pos, s = t.size ?? i - e;
			this.seek(e), this.writeBoxHeader(t, s), this.seek(i);
		}
	}
	writeBoxHeader(t, e) {
		this.writeU32(t.largeSize ? 1 : e), this.writeAscii(t.type), t.largeSize && this.writeU64(e);
	}
	measureBoxHeader(t) {
		return 8 + (t.largeSize ? 8 : 0);
	}
	patchBox(t) {
		let e = this.pos;
		this.seek(this.offsets.get(t)), this.writeBox(t), this.seek(e);
	}
	measureBox(t) {
		if (t.contents && !t.children) return this.measureBoxHeader(t) + t.contents.byteLength;
		{
			let e = this.measureBoxHeader(t);
			if (t.contents && (e += t.contents.byteLength), t.children) for (let i of t.children) i && (e += this.measureBox(i));
			return e;
		}
	}
};
bt = /* @__PURE__ */ new WeakMap();
It = /* @__PURE__ */ new WeakMap();
var ne, St, qt, Rt, ae, Fe, Xl = class extends ps {
	constructor(t) {
		super(), B(this, ae), B(this, ne, void 0), B(this, St, new ArrayBuffer(2 ** 16)), B(this, qt, new Uint8Array(d(this, St))), B(this, Rt, 0), W(this, ne, t);
	}
	write(t) {
		z(this, ae, Fe).call(this, this.pos + t.byteLength), d(this, qt).set(t, this.pos), this.pos += t.byteLength, W(this, Rt, Math.max(d(this, Rt), this.pos));
	}
	finalize() {
		z(this, ae, Fe).call(this, this.pos), d(this, ne).buffer = d(this, St).slice(0, Math.max(d(this, Rt), this.pos));
	}
};
ne = /* @__PURE__ */ new WeakMap();
St = /* @__PURE__ */ new WeakMap();
qt = /* @__PURE__ */ new WeakMap();
Rt = /* @__PURE__ */ new WeakMap();
ae = /* @__PURE__ */ new WeakSet();
Fe = function(t) {
	let e = d(this, St).byteLength;
	for (; e < t;) e *= 2;
	if (e === d(this, St).byteLength) return;
	let i = new ArrayBuffer(e), s = new Uint8Array(i);
	s.set(d(this, qt), 0), W(this, St, i), W(this, qt, s);
};
var Kl = 2 ** 24, Jl = 2, Gt, yt, Nt, pt, Z, fe, Ae, $e, _s, qe, ms, jt, ue, Ye = class extends ps {
	constructor(t) {
		super(), B(this, fe), B(this, $e), B(this, qe), B(this, jt), B(this, Gt, void 0), B(this, yt, []), B(this, Nt, void 0), B(this, pt, void 0), B(this, Z, []), W(this, Gt, t), W(this, Nt, t.options?.chunked ?? !1), W(this, pt, t.options?.chunkSize ?? Kl);
	}
	write(t) {
		d(this, yt).push({
			data: t.slice(),
			start: this.pos
		}), this.pos += t.byteLength;
	}
	flush() {
		if (d(this, yt).length === 0) return;
		let t = [], e = [...d(this, yt)].sort((i, s) => i.start - s.start);
		t.push({
			start: e[0].start,
			size: e[0].data.byteLength
		});
		for (let i = 1; i < e.length; i++) {
			let s = t[t.length - 1], r = e[i];
			r.start <= s.start + s.size ? s.size = Math.max(s.size, r.start + r.data.byteLength - s.start) : t.push({
				start: r.start,
				size: r.data.byteLength
			});
		}
		for (let i of t) {
			i.data = new Uint8Array(i.size);
			for (let s of d(this, yt)) i.start <= s.start && s.start < i.start + i.size && i.data.set(s.data, s.start - i.start);
			d(this, Nt) ? (z(this, fe, Ae).call(this, i.data, i.start), z(this, jt, ue).call(this)) : d(this, Gt).options.onData?.(i.data, i.start);
		}
		d(this, yt).length = 0;
	}
	finalize() {
		d(this, Nt) && z(this, jt, ue).call(this, !0);
	}
};
Gt = /* @__PURE__ */ new WeakMap();
yt = /* @__PURE__ */ new WeakMap();
Nt = /* @__PURE__ */ new WeakMap();
pt = /* @__PURE__ */ new WeakMap();
Z = /* @__PURE__ */ new WeakMap();
fe = /* @__PURE__ */ new WeakSet();
Ae = function(t, e) {
	let i = d(this, Z).findIndex((o) => o.start <= e && e < o.start + d(this, pt));
	i === -1 && (i = z(this, qe, ms).call(this, e));
	let s = d(this, Z)[i], r = e - s.start, n = t.subarray(0, Math.min(d(this, pt) - r, t.byteLength));
	s.data.set(n, r);
	let a = {
		start: r,
		end: r + n.byteLength
	};
	if (z(this, $e, _s).call(this, s, a), s.written[0].start === 0 && s.written[0].end === d(this, pt) && (s.shouldFlush = !0), d(this, Z).length > Jl) {
		for (let o = 0; o < d(this, Z).length - 1; o++) d(this, Z)[o].shouldFlush = !0;
		z(this, jt, ue).call(this);
	}
	n.byteLength < t.byteLength && z(this, fe, Ae).call(this, t.subarray(n.byteLength), e + n.byteLength);
};
$e = /* @__PURE__ */ new WeakSet();
_s = function(t, e) {
	let i = 0, s = t.written.length - 1, r = -1;
	for (; i <= s;) {
		let n = Math.floor(i + (s - i + 1) / 2);
		t.written[n].start <= e.start ? (i = n + 1, r = n) : s = n - 1;
	}
	for (t.written.splice(r + 1, 0, e), (r === -1 || t.written[r].end < e.start) && r++; r < t.written.length - 1 && t.written[r].end >= t.written[r + 1].start;) t.written[r].end = Math.max(t.written[r].end, t.written[r + 1].end), t.written.splice(r + 1, 1);
};
qe = /* @__PURE__ */ new WeakSet();
ms = function(t) {
	let e = {
		start: Math.floor(t / d(this, pt)) * d(this, pt),
		data: new Uint8Array(d(this, pt)),
		written: [],
		shouldFlush: !1
	};
	return d(this, Z).push(e), d(this, Z).sort((i, s) => i.start - s.start), d(this, Z).indexOf(e);
};
jt = /* @__PURE__ */ new WeakSet();
ue = function(t = !1) {
	for (let e = 0; e < d(this, Z).length; e++) {
		let i = d(this, Z)[e];
		if (!(!i.shouldFlush && !t)) {
			for (let s of i.written) d(this, Gt).options.onData?.(i.data.subarray(s.start, s.end), i.start + s.start);
			d(this, Z).splice(e--, 1);
		}
	}
};
var Zl = class extends Ye {
	constructor(t) {
		super(new us({
			onData: (e, i) => t.stream.write({
				type: "write",
				data: e,
				position: i
			}),
			chunked: !0,
			chunkSize: t.options?.chunkSize
		}));
	}
}, Pe = 1e3, td = [
	"avc",
	"hevc",
	"vp9",
	"av1"
], ed = ["aac", "opus"], id = 0x7c25b080, sd = [
	"strict",
	"offset",
	"cross-track-offset"
], b, w, pe, J, $, j, Tt, Ft, Qe, vt, wt, Wt, Me, gs, De, xs, Xe, bs, Oe, ys, Ke, vs, oe, Le, nt, ut, Je, ws, $t, _e, me, Ze, Mt, Yt, he, Re, rd = class {
	constructor(t) {
		if (B(this, Me), B(this, De), B(this, Xe), B(this, Oe), B(this, Ke), B(this, oe), B(this, nt), B(this, Je), B(this, $t), B(this, me), B(this, Mt), B(this, he), B(this, b, void 0), B(this, w, void 0), B(this, pe, void 0), B(this, J, void 0), B(this, $, null), B(this, j, null), B(this, Tt, Math.floor(Date.now() / 1e3) + id), B(this, Ft, []), B(this, Qe, 1), B(this, vt, []), B(this, wt, []), B(this, Wt, !1), z(this, Me, gs).call(this, t), t.video = Vt(t.video), t.audio = Vt(t.audio), t.fastStart = Vt(t.fastStart), this.target = t.target, W(this, b, {
			firstTimestampBehavior: "strict",
			...t
		}), t.target instanceof fs) W(this, w, new Xl(t.target));
		else if (t.target instanceof us) W(this, w, new Ye(t.target));
		else if (t.target instanceof Ql) W(this, w, new Zl(t.target));
		else throw new Error(`Invalid target: ${t.target}`);
		z(this, Oe, ys).call(this), z(this, De, xs).call(this);
	}
	addVideoChunk(t, e, i, s) {
		if (!(t instanceof EncodedVideoChunk)) throw new TypeError("addVideoChunk's first argument (sample) must be of type EncodedVideoChunk.");
		if (e && typeof e != "object") throw new TypeError("addVideoChunk's second argument (meta), when provided, must be an object.");
		if (i !== void 0 && (!Number.isFinite(i) || i < 0)) throw new TypeError("addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number.");
		if (s !== void 0 && !Number.isFinite(s)) throw new TypeError("addVideoChunk's fourth argument (compositionTimeOffset), when provided, must be a real number.");
		let r = new Uint8Array(t.byteLength);
		t.copyTo(r), this.addVideoChunkRaw(r, t.type, i ?? t.timestamp, t.duration, e, s);
	}
	addVideoChunkRaw(t, e, i, s, r, n) {
		if (!(t instanceof Uint8Array)) throw new TypeError("addVideoChunkRaw's first argument (data) must be an instance of Uint8Array.");
		if (e !== "key" && e !== "delta") throw new TypeError("addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'.");
		if (!Number.isFinite(i) || i < 0) throw new TypeError("addVideoChunkRaw's third argument (timestamp) must be a non-negative real number.");
		if (!Number.isFinite(s) || s < 0) throw new TypeError("addVideoChunkRaw's fourth argument (duration) must be a non-negative real number.");
		if (r && typeof r != "object") throw new TypeError("addVideoChunkRaw's fifth argument (meta), when provided, must be an object.");
		if (n !== void 0 && !Number.isFinite(n)) throw new TypeError("addVideoChunkRaw's sixth argument (compositionTimeOffset), when provided, must be a real number.");
		if (z(this, he, Re).call(this), !d(this, b).video) throw new Error("No video track declared.");
		if (typeof d(this, b).fastStart == "object" && d(this, $).samples.length === d(this, b).fastStart.expectedVideoChunks) throw new Error(`Cannot add more video chunks than specified in 'fastStart' (${d(this, b).fastStart.expectedVideoChunks}).`);
		let a = z(this, oe, Le).call(this, d(this, $), t, e, i, s, r, n);
		if (d(this, b).fastStart === "fragmented" && d(this, j)) {
			for (; d(this, wt).length > 0 && d(this, wt)[0].decodeTimestamp <= a.decodeTimestamp;) {
				let o = d(this, wt).shift();
				z(this, nt, ut).call(this, d(this, j), o);
			}
			a.decodeTimestamp <= d(this, j).lastDecodeTimestamp ? z(this, nt, ut).call(this, d(this, $), a) : d(this, vt).push(a);
		} else z(this, nt, ut).call(this, d(this, $), a);
	}
	addAudioChunk(t, e, i) {
		if (!(t instanceof EncodedAudioChunk)) throw new TypeError("addAudioChunk's first argument (sample) must be of type EncodedAudioChunk.");
		if (e && typeof e != "object") throw new TypeError("addAudioChunk's second argument (meta), when provided, must be an object.");
		if (i !== void 0 && (!Number.isFinite(i) || i < 0)) throw new TypeError("addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number.");
		let s = new Uint8Array(t.byteLength);
		t.copyTo(s), this.addAudioChunkRaw(s, t.type, i ?? t.timestamp, t.duration, e);
	}
	addAudioChunkRaw(t, e, i, s, r) {
		if (!(t instanceof Uint8Array)) throw new TypeError("addAudioChunkRaw's first argument (data) must be an instance of Uint8Array.");
		if (e !== "key" && e !== "delta") throw new TypeError("addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'.");
		if (!Number.isFinite(i) || i < 0) throw new TypeError("addAudioChunkRaw's third argument (timestamp) must be a non-negative real number.");
		if (!Number.isFinite(s) || s < 0) throw new TypeError("addAudioChunkRaw's fourth argument (duration) must be a non-negative real number.");
		if (r && typeof r != "object") throw new TypeError("addAudioChunkRaw's fifth argument (meta), when provided, must be an object.");
		if (z(this, he, Re).call(this), !d(this, b).audio) throw new Error("No audio track declared.");
		if (typeof d(this, b).fastStart == "object" && d(this, j).samples.length === d(this, b).fastStart.expectedAudioChunks) throw new Error(`Cannot add more audio chunks than specified in 'fastStart' (${d(this, b).fastStart.expectedAudioChunks}).`);
		let n = z(this, oe, Le).call(this, d(this, j), t, e, i, s, r);
		if (d(this, b).fastStart === "fragmented" && d(this, $)) {
			for (; d(this, vt).length > 0 && d(this, vt)[0].decodeTimestamp <= n.decodeTimestamp;) {
				let a = d(this, vt).shift();
				z(this, nt, ut).call(this, d(this, $), a);
			}
			n.decodeTimestamp <= d(this, $).lastDecodeTimestamp ? z(this, nt, ut).call(this, d(this, j), n) : d(this, wt).push(n);
		} else z(this, nt, ut).call(this, d(this, j), n);
	}
	finalize() {
		if (d(this, Wt)) throw new Error("Cannot finalize a muxer more than once.");
		if (d(this, b).fastStart === "fragmented") {
			for (let e of d(this, vt)) z(this, nt, ut).call(this, d(this, $), e);
			for (let e of d(this, wt)) z(this, nt, ut).call(this, d(this, j), e);
			z(this, me, Ze).call(this, !1);
		} else d(this, $) && z(this, $t, _e).call(this, d(this, $)), d(this, j) && z(this, $t, _e).call(this, d(this, j));
		let t = [d(this, $), d(this, j)].filter(Boolean);
		if (d(this, b).fastStart === "in-memory") {
			let e;
			for (let s = 0; s < 2; s++) {
				let r = re(t, d(this, Tt)), n = d(this, w).measureBox(r);
				e = d(this, w).measureBox(d(this, J));
				let a = d(this, w).pos + n + e;
				for (let o of d(this, Ft)) {
					o.offset = a;
					for (let { data: l } of o.samples) a += l.byteLength, e += l.byteLength;
				}
				if (a < 2 ** 32) break;
				e >= 2 ** 32 && (d(this, J).largeSize = !0);
			}
			let i = re(t, d(this, Tt));
			d(this, w).writeBox(i), d(this, J).size = e, d(this, w).writeBox(d(this, J));
			for (let s of d(this, Ft)) for (let r of s.samples) d(this, w).write(r.data), r.data = null;
		} else if (d(this, b).fastStart === "fragmented") {
			let e = d(this, w).pos, i = Vl(t);
			d(this, w).writeBox(i);
			let s = d(this, w).pos - e;
			d(this, w).seek(d(this, w).pos - 4), d(this, w).writeU32(s);
		} else {
			let e = d(this, w).offsets.get(d(this, J)), i = d(this, w).pos - e;
			d(this, J).size = i, d(this, J).largeSize = i >= 2 ** 32, d(this, w).patchBox(d(this, J));
			let s = re(t, d(this, Tt));
			if (typeof d(this, b).fastStart == "object") {
				d(this, w).seek(d(this, pe)), d(this, w).writeBox(s);
				let r = e - d(this, w).pos;
				d(this, w).writeBox(il(r));
			} else d(this, w).writeBox(s);
		}
		z(this, Mt, Yt).call(this), d(this, w).finalize(), W(this, Wt, !0);
	}
};
b = /* @__PURE__ */ new WeakMap();
w = /* @__PURE__ */ new WeakMap();
pe = /* @__PURE__ */ new WeakMap();
J = /* @__PURE__ */ new WeakMap();
$ = /* @__PURE__ */ new WeakMap();
j = /* @__PURE__ */ new WeakMap();
Tt = /* @__PURE__ */ new WeakMap();
Ft = /* @__PURE__ */ new WeakMap();
Qe = /* @__PURE__ */ new WeakMap();
vt = /* @__PURE__ */ new WeakMap();
wt = /* @__PURE__ */ new WeakMap();
Wt = /* @__PURE__ */ new WeakMap();
Me = /* @__PURE__ */ new WeakSet();
gs = function(t) {
	if (typeof t != "object") throw new TypeError("The muxer requires an options object to be passed to its constructor.");
	if (!(t.target instanceof be)) throw new TypeError("The target must be provided and an instance of Target.");
	if (t.video) {
		if (!td.includes(t.video.codec)) throw new TypeError(`Unsupported video codec: ${t.video.codec}`);
		if (!Number.isInteger(t.video.width) || t.video.width <= 0) throw new TypeError(`Invalid video width: ${t.video.width}. Must be a positive integer.`);
		if (!Number.isInteger(t.video.height) || t.video.height <= 0) throw new TypeError(`Invalid video height: ${t.video.height}. Must be a positive integer.`);
		const e = t.video.rotation;
		if (typeof e == "number" && ![
			0,
			90,
			180,
			270
		].includes(e)) throw new TypeError(`Invalid video rotation: ${e}. Has to be 0, 90, 180 or 270.`);
		if (Array.isArray(e) && (e.length !== 9 || e.some((i) => typeof i != "number"))) throw new TypeError(`Invalid video transformation matrix: ${e.join()}`);
		if (t.video.frameRate !== void 0 && (!Number.isInteger(t.video.frameRate) || t.video.frameRate <= 0)) throw new TypeError(`Invalid video frame rate: ${t.video.frameRate}. Must be a positive integer.`);
	}
	if (t.audio) {
		if (!ed.includes(t.audio.codec)) throw new TypeError(`Unsupported audio codec: ${t.audio.codec}`);
		if (!Number.isInteger(t.audio.numberOfChannels) || t.audio.numberOfChannels <= 0) throw new TypeError(`Invalid number of audio channels: ${t.audio.numberOfChannels}. Must be a positive integer.`);
		if (!Number.isInteger(t.audio.sampleRate) || t.audio.sampleRate <= 0) throw new TypeError(`Invalid audio sample rate: ${t.audio.sampleRate}. Must be a positive integer.`);
	}
	if (t.firstTimestampBehavior && !sd.includes(t.firstTimestampBehavior)) throw new TypeError(`Invalid first timestamp behavior: ${t.firstTimestampBehavior}`);
	if (typeof t.fastStart == "object") {
		if (t.video) {
			if (t.fastStart.expectedVideoChunks === void 0) throw new TypeError("'fastStart' is an object but is missing property 'expectedVideoChunks'.");
			if (!Number.isInteger(t.fastStart.expectedVideoChunks) || t.fastStart.expectedVideoChunks < 0) throw new TypeError("'expectedVideoChunks' must be a non-negative integer.");
		}
		if (t.audio) {
			if (t.fastStart.expectedAudioChunks === void 0) throw new TypeError("'fastStart' is an object but is missing property 'expectedAudioChunks'.");
			if (!Number.isInteger(t.fastStart.expectedAudioChunks) || t.fastStart.expectedAudioChunks < 0) throw new TypeError("'expectedAudioChunks' must be a non-negative integer.");
		}
	} else if (![
		!1,
		"in-memory",
		"fragmented"
	].includes(t.fastStart)) throw new TypeError("'fastStart' option must be false, 'in-memory', 'fragmented' or an object.");
	if (t.minFragmentDuration !== void 0 && (!Number.isFinite(t.minFragmentDuration) || t.minFragmentDuration < 0)) throw new TypeError("'minFragmentDuration' must be a non-negative number.");
};
De = /* @__PURE__ */ new WeakSet();
xs = function() {
	if (d(this, w).writeBox(el({
		holdsAvc: d(this, b).video?.codec === "avc",
		fragmented: d(this, b).fastStart === "fragmented"
	})), W(this, pe, d(this, w).pos), d(this, b).fastStart === "in-memory") W(this, J, Te(!1));
	else if (d(this, b).fastStart !== "fragmented") {
		if (typeof d(this, b).fastStart == "object") {
			let t = z(this, Xe, bs).call(this);
			d(this, w).seek(d(this, w).pos + t);
		}
		W(this, J, Te(!0)), d(this, w).writeBox(d(this, J));
	}
	z(this, Mt, Yt).call(this);
};
Xe = /* @__PURE__ */ new WeakSet();
bs = function() {
	if (typeof d(this, b).fastStart != "object") return;
	let t = 0, e = [d(this, b).fastStart.expectedVideoChunks, d(this, b).fastStart.expectedAudioChunks];
	for (let i of e) i && (t += 8 * Math.ceil(2 / 3 * i), t += 4 * i, t += 12 * Math.ceil(2 / 3 * i), t += 4 * i, t += 8 * i);
	return t += 4096, t;
};
Oe = /* @__PURE__ */ new WeakSet();
ys = function() {
	if (d(this, b).video && W(this, $, {
		id: 1,
		info: {
			type: "video",
			codec: d(this, b).video.codec,
			width: d(this, b).video.width,
			height: d(this, b).video.height,
			rotation: d(this, b).video.rotation ?? 0,
			decoderConfig: null
		},
		timescale: d(this, b).video.frameRate ?? 57600,
		samples: [],
		finalizedChunks: [],
		currentChunk: null,
		firstDecodeTimestamp: void 0,
		lastDecodeTimestamp: -1,
		timeToSampleTable: [],
		compositionTimeOffsetTable: [],
		lastTimescaleUnits: null,
		lastSample: null,
		compactlyCodedChunkTable: []
	}), d(this, b).audio && (W(this, j, {
		id: d(this, b).video ? 2 : 1,
		info: {
			type: "audio",
			codec: d(this, b).audio.codec,
			numberOfChannels: d(this, b).audio.numberOfChannels,
			sampleRate: d(this, b).audio.sampleRate,
			decoderConfig: null
		},
		timescale: d(this, b).audio.sampleRate,
		samples: [],
		finalizedChunks: [],
		currentChunk: null,
		firstDecodeTimestamp: void 0,
		lastDecodeTimestamp: -1,
		timeToSampleTable: [],
		compositionTimeOffsetTable: [],
		lastTimescaleUnits: null,
		lastSample: null,
		compactlyCodedChunkTable: []
	}), d(this, b).audio.codec === "aac")) {
		let t = z(this, Ke, vs).call(this, 2, d(this, b).audio.sampleRate, d(this, b).audio.numberOfChannels);
		d(this, j).info.decoderConfig = {
			codec: d(this, b).audio.codec,
			description: t,
			numberOfChannels: d(this, b).audio.numberOfChannels,
			sampleRate: d(this, b).audio.sampleRate
		};
	}
};
Ke = /* @__PURE__ */ new WeakSet();
vs = function(t, e, i) {
	let s = [
		96e3,
		88200,
		64e3,
		48e3,
		44100,
		32e3,
		24e3,
		22050,
		16e3,
		12e3,
		11025,
		8e3,
		7350
	].indexOf(e), r = i, n = "";
	n += t.toString(2).padStart(5, "0"), n += s.toString(2).padStart(4, "0"), s === 15 && (n += e.toString(2).padStart(24, "0")), n += r.toString(2).padStart(4, "0");
	let a = Math.ceil(n.length / 8) * 8;
	n = n.padEnd(a, "0");
	let o = new Uint8Array(n.length / 8);
	for (let l = 0; l < n.length; l += 8) o[l / 8] = parseInt(n.slice(l, l + 8), 2);
	return o;
};
oe = /* @__PURE__ */ new WeakSet();
Le = function(t, e, i, s, r, n, a) {
	let o = s / 1e6, l = (s - (a ?? 0)) / 1e6, h = r / 1e6, c = z(this, Je, ws).call(this, o, l, t);
	return o = c.presentationTimestamp, l = c.decodeTimestamp, n?.decoderConfig && (t.info.decoderConfig === null ? t.info.decoderConfig = n.decoderConfig : Object.assign(t.info.decoderConfig, n.decoderConfig)), {
		presentationTimestamp: o,
		decodeTimestamp: l,
		duration: h,
		data: e,
		size: e.byteLength,
		type: i,
		timescaleUnitsToNextSample: ot(h, t.timescale)
	};
};
nt = /* @__PURE__ */ new WeakSet();
ut = function(t, e) {
	d(this, b).fastStart !== "fragmented" && t.samples.push(e);
	const i = ot(e.presentationTimestamp - e.decodeTimestamp, t.timescale);
	if (t.lastTimescaleUnits !== null) {
		let r = ot(e.decodeTimestamp, t.timescale, !1), n = Math.round(r - t.lastTimescaleUnits);
		if (t.lastTimescaleUnits += n, t.lastSample.timescaleUnitsToNextSample = n, d(this, b).fastStart !== "fragmented") {
			let a = ce(t.timeToSampleTable);
			a.sampleCount === 1 ? (a.sampleDelta = n, a.sampleCount++) : a.sampleDelta === n ? a.sampleCount++ : (a.sampleCount--, t.timeToSampleTable.push({
				sampleCount: 2,
				sampleDelta: n
			}));
			const o = ce(t.compositionTimeOffsetTable);
			o.sampleCompositionTimeOffset === i ? o.sampleCount++ : t.compositionTimeOffsetTable.push({
				sampleCount: 1,
				sampleCompositionTimeOffset: i
			});
		}
	} else t.lastTimescaleUnits = 0, d(this, b).fastStart !== "fragmented" && (t.timeToSampleTable.push({
		sampleCount: 1,
		sampleDelta: ot(e.duration, t.timescale)
	}), t.compositionTimeOffsetTable.push({
		sampleCount: 1,
		sampleCompositionTimeOffset: i
	}));
	t.lastSample = e;
	let s = !1;
	if (!t.currentChunk) s = !0;
	else {
		let r = e.presentationTimestamp - t.currentChunk.startTimestamp;
		if (d(this, b).fastStart === "fragmented") {
			let n = d(this, $) ?? d(this, j);
			const a = d(this, b).minFragmentDuration ?? 1;
			t === n && e.type === "key" && r >= a && (s = !0, z(this, me, Ze).call(this));
		} else s = r >= .5;
	}
	s && (t.currentChunk && z(this, $t, _e).call(this, t), t.currentChunk = {
		startTimestamp: e.presentationTimestamp,
		samples: []
	}), t.currentChunk.samples.push(e);
};
Je = /* @__PURE__ */ new WeakSet();
ws = function(t, e, i) {
	const s = d(this, b).firstTimestampBehavior === "strict", r = i.lastDecodeTimestamp === -1;
	if (s && r && e !== 0) throw new Error(`The first chunk for your media track must have a timestamp of 0 (received DTS=${e}).Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of thedocument, which is probably what you want.

If you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.
`);
	if (d(this, b).firstTimestampBehavior === "offset" || d(this, b).firstTimestampBehavior === "cross-track-offset") {
		i.firstDecodeTimestamp === void 0 && (i.firstDecodeTimestamp = e);
		let n;
		d(this, b).firstTimestampBehavior === "offset" ? n = i.firstDecodeTimestamp : n = Math.min(d(this, $)?.firstDecodeTimestamp ?? 1 / 0, d(this, j)?.firstDecodeTimestamp ?? 1 / 0), e -= n, t -= n;
	}
	if (e < i.lastDecodeTimestamp) throw new Error(`Timestamps must be monotonically increasing (DTS went from ${i.lastDecodeTimestamp * 1e6} to ${e * 1e6}).`);
	return i.lastDecodeTimestamp = e, {
		presentationTimestamp: t,
		decodeTimestamp: e
	};
};
$t = /* @__PURE__ */ new WeakSet();
_e = function(t) {
	if (d(this, b).fastStart === "fragmented") throw new Error("Can't finalize individual chunks if 'fastStart' is set to 'fragmented'.");
	if (t.currentChunk) {
		if (t.finalizedChunks.push(t.currentChunk), d(this, Ft).push(t.currentChunk), (t.compactlyCodedChunkTable.length === 0 || ce(t.compactlyCodedChunkTable).samplesPerChunk !== t.currentChunk.samples.length) && t.compactlyCodedChunkTable.push({
			firstChunk: t.finalizedChunks.length,
			samplesPerChunk: t.currentChunk.samples.length
		}), d(this, b).fastStart === "in-memory") {
			t.currentChunk.offset = 0;
			return;
		}
		t.currentChunk.offset = d(this, w).pos;
		for (let e of t.currentChunk.samples) d(this, w).write(e.data), e.data = null;
		z(this, Mt, Yt).call(this);
	}
};
me = /* @__PURE__ */ new WeakSet();
Ze = function(t = !0) {
	if (d(this, b).fastStart !== "fragmented") throw new Error("Can't finalize a fragment unless 'fastStart' is set to 'fragmented'.");
	let e = [d(this, $), d(this, j)].filter((o) => o && o.currentChunk);
	if (e.length === 0) return;
	let i = Jh(this, Qe)._++;
	if (i === 1) {
		let o = re(e, d(this, Tt), !0);
		d(this, w).writeBox(o);
	}
	let s = d(this, w).pos, r = li(i, e);
	d(this, w).writeBox(r);
	{
		let o = Te(!1), l = 0;
		for (let c of e) for (let u of c.currentChunk.samples) l += u.size;
		let h = d(this, w).measureBox(o) + l;
		h >= 2 ** 32 && (o.largeSize = !0, h = d(this, w).measureBox(o) + l), o.size = h, d(this, w).writeBox(o);
	}
	for (let o of e) {
		o.currentChunk.offset = d(this, w).pos, o.currentChunk.moofOffset = s;
		for (let l of o.currentChunk.samples) d(this, w).write(l.data), l.data = null;
	}
	let n = d(this, w).pos;
	d(this, w).seek(d(this, w).offsets.get(r));
	let a = li(i, e);
	d(this, w).writeBox(a), d(this, w).seek(n);
	for (let o of e) o.finalizedChunks.push(o.currentChunk), d(this, Ft).push(o.currentChunk), o.currentChunk = null;
	t && z(this, Mt, Yt).call(this);
};
Mt = /* @__PURE__ */ new WeakSet();
Yt = function() {
	d(this, w) instanceof Ye && d(this, w).flush();
};
he = /* @__PURE__ */ new WeakSet();
Re = function() {
	if (d(this, Wt)) throw new Error("Cannot add new video or audio chunks after the file has been finalized.");
};
function nd(t, e, i, s = 23, r = 1920, n = 1080, a = 30, o = 128e3, l = 1) {
	const h = Math.max(.1, t), c = o === 0 ? 0 : Math.max(32e3, Math.min(32e4, o)), u = e ?? (i ? i * 1024 * 1024 : void 0);
	if (u && u > 0) {
		const T = u * l * 8 / h - c;
		return {
			videoBitrateBps: Math.max(1e5, Math.round(T)),
			audioBitrateBps: c
		};
	}
	const m = Math.max(18, Math.min(32, s)), v = r * n * a, y = .07 * Math.pow(2, (23 - m) / 6), x = Math.round(v * y);
	return {
		videoBitrateBps: Math.max(15e4, Math.min(25e6, x)),
		audioBitrateBps: c
	};
}
function ad(t, e, i = "original") {
	const s = Math.max(16, Number.isFinite(t) ? t : 1920), r = Math.max(16, Number.isFinite(e) ? e : 1080), n = 4096;
	if (i === "original" || !i) {
		let u = s, m = r;
		if (u > n || m > n) {
			const v = Math.min(n / u, n / m);
			u = Math.round(u * v), m = Math.round(m * v);
		}
		return {
			width: Math.max(16, Kt(u)),
			height: Math.max(16, Kt(m))
		};
	}
	let a = s, o = r;
	i === "1080p" ? (a = 1920, o = 1080) : i === "720p" ? (a = 1280, o = 720) : i === "480p" ? (a = 854, o = 480) : i === "50pct" ? (a = Math.round(s * .5), o = Math.round(r * .5)) : typeof i == "object" && (a = i.width, o = i.height);
	const l = Math.min(1, Math.min(a / s, o / r));
	let h = Kt(Math.round(s * l)), c = Kt(Math.round(r * l));
	return h > n && (h = n), c > n && (c = n), {
		width: Math.max(16, h),
		height: Math.max(16, c)
	};
}
function Kt(t) {
	return !Number.isFinite(t) || t <= 0 ? 16 : Math.floor(t / 2) * 2;
}
function od(t) {
	if (!Number.isFinite(t) || t < 0) return "calculating...";
	if (t < 60) return `${Math.round(t)}s`;
	const e = Math.floor(t / 60), i = Math.round(t % 60);
	return `${e.toString().padStart(2, "0")}:${i.toString().padStart(2, "0")}`;
}
function Bs() {
	return typeof VideoEncoder < "u" && typeof VideoDecoder < "u";
}
function hd(t, e) {
	try {
		const i = t.getTrackById(e);
		if (!i?.mdia?.minf?.stbl?.stsd?.entries) return;
		for (const s of i.mdia.minf.stbl.stsd.entries) if (s.avcC) {
			const r = new Q(void 0, 0, Q.BIG_ENDIAN);
			return s.avcC.write(r), new Uint8Array(r.buffer, 8);
		}
	} catch {
		return;
	}
}
async function ld(t, e, i) {
	if (!Bs()) throw new Error("WebCodecs API is not supported in this runtime environment.");
	return new Promise((s, r) => {
		const n = Qn();
		let a = null, o = null, l = null, h = null, c = null, u = null, m = null, v = 1920, y = 1080, x = e.fps || 30, T = 1;
		const A = !!(e.muteAudio || e.audioBitrate === 0);
		let O = 0, F = 0, U = 0, D = !1, dt = performance.now(), mt = -1;
		const K = 1e6 / x;
		let it = !1, S = null, ct = null;
		const st = () => {
			S && (clearInterval(S), S = null), ct && (clearTimeout(ct), ct = null);
			try {
				l && l.state !== "closed" && l.close();
			} catch {}
			try {
				h && h.state !== "closed" && h.close();
			} catch {}
			u && (u.width = 0, u.height = 0, u = null, m = null);
		}, Ss = async () => {
			if (!it) {
				it = !0, S && (clearInterval(S), S = null), ct && (clearTimeout(ct), ct = null);
				try {
					if (l?.state === "configured" && await l.flush(), h?.state === "configured" && await h.flush(), c) {
						c.finalize();
						const N = c.target.buffer;
						st(), s({
							buffer: N,
							width: v,
							height: y,
							duration: T
						});
					} else st(), r(/* @__PURE__ */ new Error("Muxer was not initialized"));
				} catch (N) {
					st(), r(N);
				}
			}
		}, ye = (N = 3e4) => {
			ct && clearTimeout(ct), !it && (ct = setTimeout(() => {
				it || (st(), r(/* @__PURE__ */ new Error("WebCodecs processing stalled, falling back to standard engine.")));
			}, N));
		};
		ye(3e4), n.onError = (N) => {
			st(), r(new Error(typeof N == "string" ? N : N?.message || "MP4 demuxing error"));
		}, n.onReady = (N) => {
			try {
				if (a = N.videoTracks?.[0], !a) return st(), r(/* @__PURE__ */ new Error("No video track found in MP4 file"));
				o = N.audioTracks?.[0], T = Math.max(.1, N.duration / N.timescale), O = a.nb_samples || Math.round(T * x);
				const gt = a.video?.width || a.track_width || 1920, Ct = a.video?.height || a.track_height || 1080, G = ad(gt, Ct, e.resolution);
				v = G.width, y = G.height;
				const Qt = e.targetBytes || e.targetSizeMB ? .965 : 1, { videoBitrateBps: Us } = nd(T, e.targetBytes, e.targetSizeMB, e.crf ?? 23, v, y, x, A ? 0 : e.audioBitrate ?? 128e3, Qt);
				u = new OffscreenCanvas(v, y), m = u.getContext("2d"), m.imageSmoothingEnabled = !0, m.imageSmoothingQuality = "high";
				c = new rd({
					target: new fs(),
					video: {
						codec: "avc",
						width: v,
						height: y,
						frameRate: x
					},
					audio: !A && o?.codec?.startsWith("mp4a") ? {
						codec: "aac",
						numberOfChannels: o.audio?.channel_count || 2,
						sampleRate: o.audio?.sample_rate || 44100
					} : void 0,
					fastStart: "in-memory",
					firstTimestampBehavior: "offset"
				}), h = new VideoEncoder({
					output: (tt, we) => {
						try {
							c && c.addVideoChunk(tt, we);
						} catch {}
					},
					error: (tt) => {
						st(), r(/* @__PURE__ */ new Error(`VideoEncoder error: ${tt.message}`));
					}
				});
				const ve = {
					codec: "avc1.4d002a",
					width: v,
					height: y,
					bitrate: Us,
					framerate: x,
					latencyMode: "quality",
					bitrateMode: "variable",
					hardwareAcceleration: "prefer-hardware"
				};
				try {
					h.configure(ve);
				} catch {
					try {
						h.configure({
							...ve,
							codec: "avc1.42001f"
						});
					} catch {
						h.configure({
							...ve,
							codec: "avc1.42001f",
							hardwareAcceleration: "no-preference"
						});
					}
				}
				l = new VideoDecoder({
					output: (tt) => {
						try {
							if (it || (ye(3e4), mt >= 0 && tt.timestamp - mt < K * .85)) return;
							if (m && u && h && h.state === "configured") {
								m.drawImage(tt, 0, 0, v, y);
								const we = F % (x * 2) === 0, Be = new VideoFrame(u, {
									timestamp: tt.timestamp,
									duration: tt.duration ?? void 0
								});
								try {
									h.encode(Be, { keyFrame: we });
								} catch {} finally {
									Be.close();
								}
								mt = tt.timestamp, F++;
								const Es = performance.now(), Cs = Math.max(.001, (Es - dt) / 1e3), Se = Math.round(F / Cs * 10) / 10, Is = Math.max(0, O - F), Ts = od(Se > 0 ? Is / Se : 0);
								i({
									type: "progress",
									percent: Math.min(99, Math.max(1, Math.round(F / Math.max(1, O) * 100))),
									fps: Se,
									timeRemaining: Ts,
									stage: "Compressing..."
								});
							}
						} finally {
							tt.close();
						}
					},
					error: (tt) => {
						st(), r(/* @__PURE__ */ new Error(`VideoDecoder error: ${tt.message}`));
					}
				});
				const ks = hd(n, a.id);
				l.configure({
					codec: a.codec,
					description: ks || void 0,
					codedWidth: gt,
					codedHeight: Ct,
					hardwareAcceleration: "prefer-hardware"
				}), n.setExtractionOptions(a.id, null, { nbSamples: 100 }), o && n.setExtractionOptions(o.id, null, { nbSamples: 100 }), n.start();
			} catch (gt) {
				st(), r(gt);
			}
		}, n.onSamples = (N, gt, Ct) => {
			try {
				if (ye(3e4), a && N === a.id && l && l.state === "configured") {
					U += Ct.length;
					for (const G of Ct) {
						const Qt = new EncodedVideoChunk({
							type: G.is_sync ? "key" : "delta",
							timestamp: 1e6 * G.cts / G.timescale,
							duration: 1e6 * G.duration / G.timescale,
							data: G.data
						});
						l.decode(Qt);
					}
				} else if (!A && o && N === o.id && c) for (const G of Ct) try {
					c.addAudioChunkRaw(G.data, G.is_sync ? "key" : "delta", 1e6 * G.cts / G.timescale, 1e6 * G.duration / G.timescale);
				} catch {}
			} catch (G) {
				st(), r(G);
			}
		};
		const ti = t;
		ti.fileStart = 0, n.appendBuffer(ti), n.flush(), D = !0, U > 0 && (O = U), S = setInterval(async () => {
			if (it) return;
			const N = !l || l.decodeQueueSize === 0, gt = !h || h.encodeQueueSize === 0;
			(D && N && gt && F > 0 || O > 0 && F >= O && gt) && await Ss();
		}, 100);
	});
}
function dd(t = "", e = "") {
	const i = t.toLowerCase(), s = e.toLowerCase();
	return i.endsWith(".mp4") || i.endsWith(".m4v") || i.endsWith(".mov") || s.includes("video/mp4") || s.includes("video/mp4v-es") || s.includes("video/quicktime");
}
async function cd(t) {
	return t instanceof ArrayBuffer ? t : await t.arrayBuffer();
}
self.onmessage = async (t) => {
	const e = t.data, i = e.fileName || "video.mp4", s = e.mimeType || "video/mp4";
	try {
		const r = await cd(e.file), n = r.byteLength, a = (U) => {
			self.postMessage(U);
		};
		let o = null, l = "webcodecs", h = 1920, c = 1080, u = e.durationSeconds || 1;
		const m = (e.format || "mp4").toLowerCase(), v = e.trimStart !== void 0 && e.trimStart > 0 || e.trimEnd !== void 0 && e.trimEnd > 0, y = !!e.customCliFlags;
		if (e.enginePreference !== "ffmpeg" && !v && !y && !e.normalizeAudio && (!e.codec || e.codec === "h264") && m === "mp4" && Bs() && dd(i, s)) try {
			a({
				type: "progress",
				percent: 0,
				fps: 0,
				timeRemaining: "Starting...",
				stage: "Compressing..."
			});
			const D = await ld(r.slice(0), e, a);
			o = new Blob([D.buffer], { type: "video/mp4" }), l = "webcodecs", h = D.width, c = D.height, u = D.duration;
		} catch {}
		if (!o) {
			a({
				type: "progress",
				percent: 0,
				fps: 0,
				timeRemaining: "Starting...",
				stage: "Compressing..."
			});
			const { transcodeWithFFmpeg: U } = await import("./ffmpeg-engine-C-ai1vkc.js"), D = await U(new Uint8Array(r), i, e, a), dt = {
				mp4: "video/mp4",
				webm: "video/webm",
				mkv: "video/x-matroska",
				avi: "video/x-msvideo",
				mov: "video/quicktime",
				gif: "image/gif",
				mp3: "audio/mpeg",
				wav: "audio/wav"
			}[m] || "video/mp4";
			o = new Blob([D.data.buffer], { type: dt }), l = "ffmpeg", u = D.duration;
		}
		const x = o.size, T = n > 0 ? x / n : 1, A = Math.max(0, Math.round((1 - T) * 100)), O = i.replace(/\.[^/.]+$/, "") + `_compressed.${m}`, F = {
			type: "done",
			blob: o,
			fileName: O,
			originalSize: n,
			compressedSize: x,
			compressionRatio: Math.round(T * 1e3) / 1e3,
			savedPercent: A,
			duration: u,
			engineUsed: l,
			width: h,
			height: c
		};
		self.postMessage(F);
	} catch (r) {
		const n = {
			type: "error",
			error: r?.message || "An unknown error occurred during video transcoding."
		};
		self.postMessage(n);
	}
};
export { od as n, nd as t };
