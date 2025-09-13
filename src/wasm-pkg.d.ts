// src/wasm-pkg.d.ts
declare module "/wasm_pkg/rust_wasm_client_rest_api.js" {
  export default function init(wasmPath?: string): Promise<void>;
  export function get_products(): Promise<any>;
  export function get_product(id: number): Promise<any>;
  export function create_product(product: any): Promise<any>;
  export function update_product(product: any): Promise<any>;
  export function delete_product(id: number): Promise<any>;
}