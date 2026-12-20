import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

function Cart() {
  const nav = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentUser = JSON.parse(localStorage.getItem("user"));

  // FETCH CART
  useEffect(() => {
    const fetchCart = async () => {
      try {
        if (!currentUser) {
          setLoading(false);
          return;
        }

        const response = await axios.get(
          `http://localhost:3000/users/${currentUser.id}`
        );

        setCart(response.data.cart || []);
      } catch (err) {
        console.log(err);
        setError("Unable to load your cart.");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  // UPDATE CART
  const updateCart = async (updatedCart) => {
    try {
      const response = await axios.patch(
        `http://localhost:3000/users/${currentUser.id}`,
        { cart: updatedCart }
      );

      setCart(response.data.cart || []);

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...currentUser,
          cart: response.data.cart || [],
        })
      );
    } catch (err) {
      console.log(err);
      alert("Unable to update cart.");
    }
  };

  // INCREASE QUANTITY
  const increaseQuantity = (id) => {
    const updatedCart = cart.map((item) =>
      item.id === id ? { ...item, quantity: item.quantity + 1 } : item
    );

    updateCart(updatedCart);
  };

  // DECREASE QUANTITY
  const decreaseQuantity = (id) => {
    const updatedCart = cart
      .map((item) =>
        item.id === id ? { ...item, quantity: item.quantity - 1 } : item
      )
      .filter((item) => item.quantity > 0);

    updateCart(updatedCart);
  };

  // REMOVE PRODUCT
  const removeProduct = (id) => {
    updateCart(cart.filter((item) => item.id !== id));
  };

  // CALCULATIONS
  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

  // LOGIN CHECK
  if (!currentUser && !loading) {
    return (
      <div className="min-h-screen bg-[#f5f7fc]">
        <Navbar />

        <div className="max-w-md mx-auto px-5 py-28 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-blue-100 flex items-center justify-center text-3xl">
            🛒
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 mt-6">
            Login required
          </h1>

          <p className="text-slate-500 mt-2">
            Please log in to view your shopping cart.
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
      {/* MAIN CONTAINER */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-12">
        {/* HEADER */}
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              Shopping Cart
            </h1>
            <p className="text-slate-500 mt-1.5 text-sm md:text-base">
              Review your items before checkout.
            </p>
          </div>

          {cart.length > 0 && (
            <div className="shrink-0 flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
              <span className="text-slate-500 text-sm">Items</span>
              <span className="text-blue-600 font-extrabold text-lg leading-none">
                {totalItems}
              </span>
            </div>
          )}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="bg-white rounded-2xl py-20 text-center border border-slate-200">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">Loading your cart...</p>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-center">
            {error}
          </div>
        )}

        {/* EMPTY CART */}
        {!loading && !error && cart.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl px-6 py-16 md:py-20 text-center">
            <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center mx-auto">
              <span className="text-4xl">🛒</span>
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900 mt-6">
              Your cart is empty
            </h2>

            <p className="text-slate-500 mt-2 max-w-sm mx-auto">
              Add a product to see it here.
            </p>

            <Link
              to="/"
              className="inline-flex items-center justify-center mt-7 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition shadow-lg shadow-blue-600/20"
            >
              Continue shopping
            </Link>
          </div>
        )}

        {/* CART CONTENT */}
        {!loading && !error && cart.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 items-start">
            {/* PRODUCT LIST */}
            <section>
              <div className="flex items-center justify-between mb-4 px-1">
                <h2 className="font-bold text-slate-800 text-lg">Cart items</h2>
                <span className="text-sm text-slate-400">
                  {cart.length} {cart.length === 1 ? "product" : "products"}
                </span>
              </div>

              <div className="space-y-4">
                {cart.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-6"
                  >
                    {/* IMAGE */}
                    <Link
                      to={`/product/${item.id}`}
                      className="w-full sm:w-32 h-40 sm:h-32 shrink-0 bg-slate-50 rounded-xl flex items-center justify-center p-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </Link>

                    {/* DETAILS */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs text-blue-600 font-semibold">
                          {item.category}
                        </p>

                        <Link to={`/product/${item.id}`}>
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1 leading-snug line-clamp-2 hover:text-blue-600 transition">
                            {item.name}
                          </h3>
                        </Link>

                        <p className="text-sm text-slate-500 mt-1.5">
                          {formatPrice(item.price)} each
                        </p>
                      </div>

                      {/* QUANTITY */}
                      <div className="inline-flex items-center self-start border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 font-bold text-lg transition"
                        >
                          −
                        </button>

                        <span className="w-10 text-center text-sm font-bold text-slate-800">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => increaseQuantity(item.id)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 font-bold text-lg transition"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* TOTAL AND REMOVE */}
                    <div className="sm:w-32 flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0">
                      <div className="sm:text-right">
                        <p className="text-xs text-slate-400">Item total</p>
                        <p className="font-extrabold text-slate-900 text-lg mt-0.5">
                          {formatPrice(Number(item.price) * item.quantity)}
                        </p>
                      </div>

                      <button
                        onClick={() => removeProduct(item.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 -mr-3 rounded-lg text-sm font-semibold transition"
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <Link
                to="/"
                className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold text-sm mt-6"
              >
                <span>←</span>
                Continue shopping
              </Link>
            </section>

            {/* ORDER SUMMARY */}
            <aside className="lg:sticky lg:top-24">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Order summary
                  </h2>
                  <span className="text-slate-500 text-sm">
                    {totalItems} {totalItems === 1 ? "item" : "items"}
                  </span>
                </div>

                <dl className="space-y-4 mt-5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Subtotal</dt>
                    <dd className="font-bold text-slate-800">
                      {formatPrice(subtotal)}
                    </dd>
                  </div>

                  <div className="flex justify-between">
                    <dt className="text-slate-500">Delivery</dt>
                    <dd className="font-bold text-green-600">Free</dd>
                  </div>

                  <div className="flex justify-between">
                    <dt className="text-slate-500">Discount</dt>
                    <dd className="font-bold text-slate-800">₹0</dd>
                  </div>
                </dl>

                <div className="border-t border-dashed border-slate-200 mt-5 pt-5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900">Total</span>
                    <span className="text-2xl font-extrabold text-blue-600">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-1.5">
                    Inclusive of all listed product prices.
                  </p>
                </div>

                <button
                  onClick={() => alert("Checkout functionality coming soon!")}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl mt-6 transition shadow-lg shadow-blue-600/20"
                >
                  Proceed to checkout
                </button>

                <div className="flex items-center justify-center gap-2 mt-4 text-xs text-slate-400">
                  <span></span>
                  <span>Secure shopping</span>
                </div>
              </div>

              {/* DELIVERY INFO */}
              <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 flex items-center gap-3">
                <span className="text-xl"></span>
                <div>
                  <p className="text-sm font-bold text-blue-900">
                    
                  </p>
                  <p className="text-xs text-blue-700 mt-0.5">
                  </p>
                </div>
              </div>
            </aside>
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

export default Cart;
