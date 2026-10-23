// Nitro's build resolves `.wasm?module` imports to a compiled WebAssembly.Module.
declare module '*.wasm?module' {
  const wasmModule: WebAssembly.Module
  export default wasmModule
}
