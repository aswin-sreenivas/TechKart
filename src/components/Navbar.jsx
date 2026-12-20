
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Navbar.css";

function Navbar() {

  const nav = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem("user"));

  const [search, setSearch] = useState("");
  const [allProducts, setAllProducts] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:3000/products")
      .then((res) => {
        setAllProducts(res.data);
      })
      .catch((err) => {
        console.log("Search loading error:", err);
      });
  }, []);

  const filteredProducts = allProducts.filter((product) => {

    const keyword = search.toLowerCase().trim();

    return (
      String(product.title || product.name || "").toLowerCase().includes(keyword) ||
      String(product.category || "").toLowerCase().includes(keyword) ||
      String(product.brand || "").toLowerCase().includes(keyword)
    );

  });

  const handleLogout = () => {
    localStorage.removeItem("user");
    nav("/login");
  };

  const openProduct = (id) => {
    nav(`/product/${id}`);
    setSearch("");
  };

  return (
    <nav className="navbar">

      <div className="nav-logo">
        <Link to="/">TechKart</Link>
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/Mobile">Mobiles</Link>
        <Link to="/Laptop">Laptops</Link>
        <Link to="/Accessories">Accessories</Link>
      </div>

      <div className="nav-actions">

        {/* SEARCH */}
        <div className="nav-search">

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search.trim() !== "" && (

            <div className="search-results">

              {filteredProducts.length > 0 ? (

                filteredProducts.map((product) => (

                  <div
                    key={product.id}
                    className="search-item"
                    onClick={() => openProduct(product.id)}
                  >

                    <img
                      src={product.image}
                      alt={product.title || product.name}
                    />

                    <div>
                      <h4>{product.title || product.name}</h4>
                      <p>₹{product.price}</p>
                    </div>

                  </div>

                ))

              ) : (

                <p className="no-results">
                  No products found
                </p>

              )}

            </div>

          )}

        </div>

        {/* USER */}
        {currentUser ? (

          <div className="nav-user">

            <span className="welcome-user">
              Welcome, {currentUser.name}
            </span>

            <button
              className="nav-logout"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>

        ) : (

          <Link to="/login">Login</Link>

        )}

        <Link to="/cart">Cart</Link>
        <Link to="/wishlist">Wishlist</Link>

      </div>

    </nav>
  );
}

export default Navbar;
