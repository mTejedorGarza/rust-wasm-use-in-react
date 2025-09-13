import { useEffect, useState } from "react";

// Importamos funciones expuestas desde WASM
import initWasm, {
  get_products,
  create_product,
  update_product,
  delete_product,
} from "../public/wasm_pkg/rust_wasm_client_rest_api.js";

// Definimos el modelo de producto
interface Product {
  id: number;
  name: string;
  price: number;
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState({ id:0, name: "", price: 0.0});
  const [editing, setEditing] = useState<Product | null>(null);

  // Cargar productos al inicio
  useEffect(() => {
    const load = async () => {
      await initWasm(); // aseguramos que wasm esté listo
      await refreshProducts();
    };
    load();
  }, []);

  const refreshProducts = async () => {
    const result = await get_products();
    setProducts(result);
  };

  const handleCreate = async () => {
    if (!newProduct.name || newProduct.price <= 0) return;

    const product = {
      ...newProduct,
      id: await formatDateYYMMms(new Date().getTime()),
    };
    try{
      const createdProduct = await create_product(product);
      console.log("Producto creado:", createdProduct);
      setNewProduct({id: 0, name: "", price: 0.0 });
      await refreshProducts();
    }catch(e){
      console.error("Error al formatear la fecha:", e);
    }
  };

  const handleUpdate = async () => {
    if (!editing) return;

    await update_product(editing);
    setEditing(null);
    await refreshProducts();
  };

  const handleDelete = async (id: number) => {
    await delete_product(id);
    await refreshProducts();
  };

  const formatDateYYMMms = async (timestamp: number) => {
    const date = new Date(timestamp);
    const yy = date.getFullYear().toString().slice(-2);
    const MM = String(date.getMonth() + 1).padStart(2, '0');
    const ms = String(date.getMilliseconds()).padStart(3, '0');

    return Number(`${yy}${MM}${ms}`);
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>CRUD de Productos (WASM + React)</h1>

      {/* Crear producto */}
      <div style={{ marginBottom: "1rem" }}>
        <h2>Agregar producto</h2>
        <input
          type="number"
          placeholder="id"
          value={newProduct.id}
          onChange={(e) =>
            setNewProduct({ ...newProduct, id: Number(e.target.value) })
          }
        />
        <input
          type="text"
          placeholder="Nombre"
          value={newProduct.name}
          onChange={(e) =>
            setNewProduct({ ...newProduct, name: e.target.value })
          }
        />
        <input
          type="number"
          placeholder="Precio"
          value={newProduct.price}
          onChange={(e) =>
            setNewProduct({ ...newProduct, price: Number(e.target.value) })
          }
        />
        <button onClick={handleCreate}>Agregar</button>
      </div>

      {/* Editar producto */}
      {editing && (
        <div style={{ marginBottom: "1rem" }}>
          <h2>Editar producto</h2>
          <input
            type="text"
            value={editing.name}
            onChange={(e) =>
              setEditing({ ...editing, name: e.target.value })
            }
          />
          <input
            type="number"
            value={editing.price}
            onChange={(e) =>
              setEditing({ ...editing, price: Number(e.target.value) })
            }
          />
          <button onClick={handleUpdate}>Guardar</button>
          <button onClick={() => setEditing(null)}>Cancelar</button>
        </div>
      )}

      {/* Listado de productos */}
      <h2>Lista de productos</h2>
      {products.length === 0 ? (
        <p>No hay productos</p>
      ) : (
        <ul>
          {products.map((p) => (
            <li key={p.id}>
              {p.name} - ${p.price.toFixed(2)}{" "}
              <button onClick={() => setEditing(p)}>Editar</button>
              <button onClick={() => handleDelete(p.id)}>Eliminar</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
