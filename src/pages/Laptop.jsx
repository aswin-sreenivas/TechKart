import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";

function Laptop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH LAPTOP PRODUCTS
  useEffect(() => {
    axios
      .get("http://localhost:3000/products")
      .then((response) => {
        console.log("PRODUCT DATA:", response.data);

        const filteredProducts = response.data.filter(
          (item) => item.category === "Laptops"
        );

        setProducts(filteredProducts);
      })
      .catch((err) => {
        console.log("API ERROR:", err);
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#f5f7fc]">
      <Navbar />

      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14">
        {/* PAGE HEADER */}
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              Laptops
            </h1>

            <p className="text-slate-500 mt-1.5 text-sm md:text-base">
              Explore powerful laptops for work, gaming and everyday use.
            </p>
          </div>

          {!loading && !error && (
            <p className="shrink-0 text-sm text-slate-500">
              {products.length} {products.length === 1 ? "product" : "products"}
            </p>
          )}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="bg-white border border-slate-200 rounded-2xl py-20 text-center">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">
              Loading laptop products...
            </p>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-center">
            Unable to load products: {error}
          </div>
        )}

        {/* PRODUCT GRID */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && products.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl px-6 py-16 text-center">
            <h2 className="text-2xl font-extrabold text-slate-900">
              No laptops found
            </h2>

            <p className="text-slate-500 mt-2">
              There are no laptop products available right now.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Laptop;
