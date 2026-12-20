import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

function Wishlist() {
  const nav = useNavigate();

  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentUser = JSON.parse(localStorage.getItem("user"));

  // FETCH WISHLIST (and cart, needed for "Move to cart")
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        if (!currentUser) {
          setLoading(false);
          return;
        }

        const response = await axios.get(
          `http://localhost:3000/users/${currentUser.id}`
        );

        setWishlist(response.data.wishlist || []);
        setCart(response.data.cart || []);
      } catch (err) {
        console.log(err);
        setError("Unable to load your wishlist.");
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  // SAVE CHANGES TO USER
  const updateUser = async (changes) => {
    try {
      const response = await axios.patch(
        `http://localhost:3000/users/${currentUser.id}`,
        changes
      );

      setWishlist(response.data.wishlist || []);
      setCart(response.data.cart || []);

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...currentUser,
          wishlist: response.data.wishlist || [],
          cart: response.data.cart || [],
        })
      );
    } catch (err) {
      console.log(err);
      alert("Unable to update wishlist.");
    }
  };

  // REMOVE FROM WISHLIST
  const removeItem = (id) => {
    updateUser({ wishlist: wishlist.filter((item) => item.id !== id) });
  };

  // MOVE TO CART
  const moveToCart = (item) => {
    const inCart = cart.some((c) => c.id === item.id);

    const updatedCart = inCart
      ? cart.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        )
      : [...cart, { ...item, quantity: 1 }];

    updateUser({
      cart: updatedCart,
      wishlist: wishlist.filter((w) => w.id !== item.id),
    });
  };

  const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

  // LOGIN CHECK
  if (!currentUser && !loading) {
    return (
      <div className="min-h-screen bg-[#f5f7fc]">
        <Navbar />

        <div className="max-w-md mx-auto px-5 py-28 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-blue-100 flex items-center justify-center text-3xl">
            ♡
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 mt-6">
            Login required
          </h1>

          <p className="text-slate-500 mt-2">
            Please log in to view your wishlist.
          </p>

          <button
            onClick={() => nav("/login")}
            className="mt-7 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-lg shadow-blue-600/20"
          >
            Login now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fc]">
      <Navbar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-12">
        {/* HEADER */}
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              Wishlist
            </h1>
            <p className="text-slate-500 mt-1.5 text-sm md:text-base">
              Products you've saved for later.
            </p>
          </div>

          {wishlist.length > 0 && (
            <div className="shrink-0 flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
              <span className="text-slate-500 text-sm">Saved</span>
              <span className="text-blue-600 font-extrabold text-lg leading-none">
                {wishlist.length}
              </span>
            </div>
          )}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="bg-white rounded-2xl py-20 text-center border border-slate-200">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">
              Loading your wishlist...
            </p>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-center">
            {error}
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && wishlist.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl px-6 py-16 md:py-20 text-center">
            <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center mx-auto">
              <span className="text-4xl">♡</span>
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900 mt-6">
              Your wishlist is empty
            </h2>

            <p className="text-slate-500 mt-2 max-w-sm mx-auto">
              Save a product to see it here.
            </p>

            <Link
              to="/"
              className="inline-flex items-center justify-center mt-7 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition shadow-lg shadow-blue-600/20"
            >
              Browse products
            </Link>
          </div>
        )}

        {/* WISHLIST GRID */}
        {!loading && !error && wishlist.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col"
              >
                <Link
                  to={`/product/${item.id}`}
                  className="h-44 bg-slate-50 rounded-xl flex items-center justify-center p-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </Link>

                <div className="flex-1 flex flex-col mt-4">
                  <p className="text-xs text-blue-600 font-semibold">
                    {item.category}
                  </p>

                  <Link to={`/product/${item.id}`}>
                    <h2 className="text-base font-bold text-slate-900 mt-1 leading-snug line-clamp-2 hover:text-blue-600 transition">
                      {item.name}
                    </h2>
                  </Link>

                  <p className="text-xl font-extrabold text-slate-900 mt-auto pt-3">
                    {formatPrice(item.price)}
                  </p>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => moveToCart(item)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-2.5 rounded-xl transition"
                  >
                    Move to cart
                  </button>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="px-4 py-2.5 text-sm font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 border border-slate-200 rounded-xl transition"
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-[#102b55] text-white mt-12">
        <div className="max-w-6xl mx-auto px-5 py-10 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight">
            TechKart<span className="text-blue-400">.</span>
          </h2>

          <p className="text-slate-300 text-sm mt-2">
            Your destination for the latest technology.
          </p>

          <div className="w-12 h-1 bg-blue-500 rounded-full mx-auto mt-5"></div>

          <p className="text-slate-400 text-xs mt-5">
            © 2026 TechKart. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Wishlist;
