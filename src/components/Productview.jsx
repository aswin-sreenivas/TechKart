import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

function Productview() {
  const { id } = useParams();
  const nav = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [wished, setWished] = useState(false);
  const [wishing, setWishing] = useState(false);

  // ADD TO CART FUNCTION
  const addToCart = async () => {
    try {
      // GET LOGGED-IN USER
      const currentUser = JSON.parse(localStorage.getItem("user"));

      if (!currentUser) {
        alert("Please login first");
        nav("/login");
        return;
      }

      setAdding(true);

      const response = await axios.get(
        `http://localhost:3000/users/${currentUser.id}`
      );

      const user = response.data;
      const cart = user.cart || [];

      const existing = cart.find(
        (item) => String(item.id) === String(product.id)
      );

      if (existing) {
        existing.quantity += quantity;
      } else {
        cart.push({
          ...product,
          quantity: quantity,
        });
      }

      const updateResponse = await axios.patch(
        `http://localhost:3000/users/${user.id}`,
        { cart: cart }
      );

      // UPDATE LOCAL STORAGE
      localStorage.setItem("user", JSON.stringify(updateResponse.data));

      alert("Product added to cart successfully!");
    } catch (error) {
      console.log("Add to cart error:", error);
      alert("Unable to add product to cart.");
    } finally {
      setAdding(false);
    }
  };

  // ADD / REMOVE WISHLIST
  const toggleWishlist = async () => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user"));

      if (!currentUser) {
        alert("Please login first");
        nav("/login");
        return;
      }

      setWishing(true);

      const response = await axios.get(
        `http://localhost:3000/users/${currentUser.id}`
      );

      const user = response.data;
      const wishlist = user.wishlist || [];

      const isSaved = wishlist.some(
        (item) => String(item.id) === String(product.id)
      );

      const updatedWishlist = isSaved
        ? wishlist.filter((item) => String(item.id) !== String(product.id))
        : [...wishlist, product];

      const updateResponse = await axios.patch(
        `http://localhost:3000/users/${user.id}`,
        { wishlist: updatedWishlist }
      );

      localStorage.setItem("user", JSON.stringify(updateResponse.data));

      setWished(!isSaved);
    } catch (error) {
      console.log("Wishlist error:", error);
      alert("Unable to update wishlist.");
    } finally {
      setWishing(false);
    }
  };

  // FETCH PRODUCT
  useEffect(() => {
    setLoading(true);
    setProduct(null);
    setQuantity(1);

    axios
      .get(`http://localhost:3000/products/${id}`)
      .then((response) => {
        setProduct(response.data);
      })
      .catch((error) => {
        console.log("Product fetching error:", error);
        setProduct(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  // WISHLIST STATE (once the product is loaded)
  useEffect(() => {
    if (!product) return;

    const saved = JSON.parse(localStorage.getItem("user"));
    setWished(
      (saved?.wishlist || []).some(
        (item) => String(item.id) === String(product.id)
      )
    );
  }, [product]);

  // LOADING
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7fc]">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-24 text-center">
          <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">Loading product...</p>
        </div>
      </div>
    );
  }

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <div className="min-h-screen bg-[#f5f7fc]">
        <Navbar />

        <div className="max-w-md mx-auto px-5 py-24 text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Product not found
          </h1>

          <p className="text-slate-500 mt-2">
            This product is unavailable.
          </p>

          <Link
            to="/"
            className="inline-flex mt-7 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition shadow-lg shadow-blue-600/20"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const price = Number(product.price) || 0;
  const totalPrice = price * quantity;

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fc]">
      <Navbar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* BREADCRUMB */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm mb-6 min-w-0"
        >
          <Link to="/" className="text-blue-600 hover:underline shrink-0">
            Home
          </Link>

          <span className="text-slate-300">/</span>

          <span className="text-slate-500 shrink-0">{product.category}</span>

          <span className="text-slate-300">/</span>

          <span className="text-slate-800 font-medium truncate">
            {product.name}
          </span>
        </nav>

        {/* PRODUCT DETAILS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start bg-white rounded-2xl border border-slate-200 p-5 md:p-8">
          {/* PRODUCT IMAGE */}
          <div className="bg-slate-50 rounded-2xl flex items-center justify-center h-80 md:h-[460px] p-6">
            <img
              src={product.image}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src =
                  "https://placehold.co/600x500?text=Product+Image";
              }}
              className="w-full h-full object-contain"
            />
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="flex flex-col">
            <p className="text-blue-600 font-semibold text-sm">
              {product.category}
            </p>

            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight mt-1.5">
              {product.name}
            </h1>

            <p className="text-slate-500 leading-7 mt-4">
              {product.description ||
                "Explore this product and discover its features."}
            </p>

            {/* PRICE */}
            <div className="mt-6">
              <p className="text-3xl font-extrabold text-slate-900">
                ₹{price.toLocaleString("en-IN")}
              </p>
              <p className="text-sm text-green-600 mt-1 font-medium">
                Available for purchase
              </p>
            </div>

            <div className="border-t border-slate-200 my-6"></div>

            {/* QUANTITY + TOTAL */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-800 mb-2">
                  Quantity
                </p>

                <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity === 1}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 text-xl font-bold transition disabled:opacity-40 disabled:hover:bg-slate-50 disabled:hover:text-slate-700"
                  >
                    −
                  </button>

                  <span className="w-12 text-center text-base font-bold text-slate-800">
                    {quantity}
                  </span>

                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 text-xl font-bold transition"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm text-slate-500 mb-1">Total price</p>
                <p className="text-2xl font-extrabold text-blue-600">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              <button
                onClick={addToCart}
                disabled={adding}
                className="bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-bold transition shadow-lg shadow-blue-600/20 disabled:opacity-50"
              >
                {adding ? "Adding..." : "Add to cart"}
              </button>

              <button
                onClick={toggleWishlist}
                disabled={wishing}
                aria-pressed={wished}
                className={`py-3.5 rounded-xl font-bold border-2 transition disabled:opacity-50 ${
                  wished
                    ? "border-red-200 bg-red-50 text-red-500 hover:bg-red-100"
                    : "border-blue-600 text-blue-600 hover:bg-blue-50"
                }`}
              >
                {wished ? "♥ Saved to wishlist" : "♡ Add to wishlist"}
              </button>
            </div>

            {/* EXTRA INFORMATION */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="font-semibold text-slate-800 text-sm">
                  Secure shopping
                </p>
                <p className="text-slate-500 text-xs mt-1">
                  Shop with confidence
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4">
                <p className="font-semibold text-slate-800 text-sm">
                  Quality products
                </p>
                <p className="text-slate-500 text-xs mt-1">
                  Explore our collection
                </p>
              </div>
            </div>
          </div>
        </div>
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

export default Productview;
