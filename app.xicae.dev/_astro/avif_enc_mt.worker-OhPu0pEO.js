var a = {}, s = !1;
function l(...e) {
	e.join(" ");
}
function o(...e) {
	var t = e.join(" ");
	postMessage({
		cmd: "alert",
		text: t,
		threadId: a._pthread_self()
	});
}
var i = l;
self.alert = o;
a.instantiateWasm = (e, t) => {
	var r = a.wasmModule;
	return a.wasmModule = null, t(new WebAssembly.Instance(r, e));
};
self.onunhandledrejection = (e) => {
	throw e.reason || e;
};
function n(e) {
	try {
		if (e.data.cmd === "load") {
			let t = [];
			self.onmessage = (r) => t.push(r), self.startWorker = (r) => {
				a = r, postMessage({ cmd: "loaded" });
				for (let d of t) n(d);
				self.onmessage = n;
			}, a.wasmModule = e.data.wasmModule;
			for (const r of e.data.handlers) a[r] = (...d) => {
				postMessage({
					cmd: "callHandler",
					handler: r,
					args: d
				});
			};
			a.wasmMemory = e.data.wasmMemory, a.buffer = a.wasmMemory.buffer, a.ENVIRONMENT_IS_PTHREAD = !0, (e.data.urlOrBlob ? import(e.data.urlOrBlob) : import("./avif_enc_mt-BCzkU9uY.js")).then((r) => r.default(a));
		} else if (e.data.cmd === "run") {
			a.__emscripten_thread_init(e.data.pthread_ptr, 0, 0, 1), a.__emscripten_thread_mailbox_await(e.data.pthread_ptr), a.establishStackSpace(), a.PThread.receiveObjectTransfer(e.data), a.PThread.threadInitTLS(), s || (a.__embind_initialize_bindings(), s = !0);
			try {
				a.invokeEntryPoint(e.data.start_routine, e.data.arg);
			} catch (t) {
				if (t != "unwind") throw t;
			}
		} else e.data.cmd === "cancel" ? a._pthread_self() && a.__emscripten_thread_exit(-1) : e.data.target === "setimmediate" || (e.data.cmd === "checkMailbox" ? s && a.checkMailbox() : e.data.cmd && (i(`worker.js received unknown command ${e.data.cmd}`), i(e.data)));
	} catch (t) {
		throw a.__emscripten_thread_crashed?.(), t;
	}
}
self.onmessage = n;
