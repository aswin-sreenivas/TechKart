import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function ProductCard({ product }) {
  const nav = useNavigate();
  const [adding, setAdding] = useState(false);
  const [wishing, setWishing] = useState(false);


  
  // INITIAL WISHLIST STATE (from the saved user)
  const [wished, setWished] = useState(() => {
    const saved = JSON.parse(localStorage.getItem("user"));
    return (saved?.wishlist || []).some(
      (item) => String(item.id) === String(product.id)
    );
  });



  // ADD TO CART
  const addToCart = async () => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user"));



      // CHECK LOGIN
      if (!currentUser) {
        alert("Please login first");
        nav("/login");
        return;
      }

      setAdding(true);

      // GET USER
      const response = await axios.get(
        `http://localhost:3000/users/${currentUser.id}`
      );

      const user = response.data;
      const cart = user.cart || [];

      // CHECK EXISTING PRODUCT
      const existing = cart.find(
        (item) => String(item.id) === String(product.id)
      );

      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          ...product,
          quantity: 1,
        });
      }

      // UPDATE DATABASE
      const updateResponse = await axios.patch(
        `http://localhost:3000/users/${user.id}`,
        { cart: cart }
      );

      // UPDATE LOCAL STORAGE
      localStorage.setItem("user", JSON.stringify(updateResponse.data));

      alert("Product added to cart!");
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

      // CHECK LOGIN
      if (!currentUser) {
        alert("Please login first");
        nav("/login");
        return;
      }

      setWishing(true);

      // GET USER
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

      // UPDATE DATABASE
      const updateResponse = await axios.patch(
        `http://localhost:3000/users/${user.id}`,
        { wishlist: updatedWishlist }
      );

      // UPDATE LOCAL STORAGE
      localStorage.setItem("user", JSON.stringify(updateResponse.data));

      setWished(!isSaved);
    } catch (error) {
      console.log("Wishlist error:", error);
      alert("Unable to update wishlist.");
    } finally {
      setWishing(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-lg hover:shadow-blue-900/5 transition duration-300">
      {/* PRODUCT IMAGE */}
      <div className="h-48 bg-slate-50 relative shrink-0">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain p-4"
          />
        </Link>

        {/* WISHLIST BUTTON */}
        <button
          onClick={toggleWishlist}
          disabled={wishing}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          title={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full bg-white border border-slate-200 text-xl leading-none transition disabled:opacity-50 ${
            wished ? "text-red-500" : "text-slate-400 hover:text-red-500"
          }`}
        >
          {wished ? "♥" : "♡"}
        </button>
      </div>

      {/* PRODUCT DETAILS */}
      <div className="flex-1 flex flex-col p-4">
        <p className="text-xs text-blue-600 font-semibold">
          {product.category}
        </p>

        <Link to={`/product/${product.id}`}>
          <h2 className="text-base font-bold text-slate-900 mt-1 leading-snug line-clamp-2 hover:text-blue-600 transition">
            {product.name}
          </h2>
        </Link>

        <p className="text-slate-500 text-sm mt-2 line-clamp-2">
          {product.description}
        </p>

        {/* PRICE + BUTTON stay pinned to the bottom so all cards line up */}
        <div className="mt-auto pt-4">
          <h3 className="text-xl font-extrabold text-slate-900">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </h3>

          <button
            onClick={addToCart}
            disabled={adding}
            className="w-full bg-blue-600 text-white py-2.5 rounded-xl mt-3 font-semibold hover:bg-blue-700 transition disabled:opacity-50"
          >
            {adding ? "Adding..." : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
