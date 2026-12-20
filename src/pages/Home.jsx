
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import "../styles/Home.css";

function Home() {

  const [products, setProducts] = useState([]);
  const [sortBy, setSortBy] = useState("default");

  const banners = [
    {
      title: "Big Tech Sale",
      subtitle: "Upgrade your technology",
      offer: "Up to 40% OFF",
      image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1400"
    },
    {
      title: "Gaming Zone",
      subtitle: "Level up your gaming",
      offer: "Starting ₹999",
      image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=1400"
    },
    {
      title: "Latest Smartphones",
      subtitle: "Discover the latest models",
      offer: "Explore Now",
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1400"
    }
  ];

  const categories = [
    { name: "Mobiles", image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400", link: "/mobile" },
    { name: "Laptops", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400", link: "/laptops" },
    { name: "Gaming", image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400", link: "/laptops" },
    { name: "Audio", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400", link: "/audio" },
    { name: "Watches", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400", link: "/watches" },
    { name: "Cameras", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400", link: "/cameras" },
    { name: "Tablets", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400", link: "/tablets" },
    { name: "Accessories", image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400", link: "/accessories" }
  ];

  useEffect(() => {
    axios.get("http://localhost:3000/products")
      .then((response) => {
        setProducts(response.data);
      })
      .catch((error) => {
        console.log("Product fetching error:", error);
      });
  }, []);

  // SORT PRODUCTS
  const sortedProducts = [...products].sort((a, b) => {

    switch (sortBy) {

      case "low-high":
        return Number(a.price) - Number(b.price);

      case "high-low":
        return Number(b.price) - Number(a.price);

      case "a-z":
        return a.title.localeCompare(b.title);

      case "z-a":
        return b.title.localeCompare(a.title);

      case "latest":
        return products.indexOf(b) - products.indexOf(a);

      default:
        return 0;
    }

  });

  const latestProducts = [...products].reverse();

  return (
    <div className="home">

      <Navbar />

      {/* HERO BANNERS */}
      <section className="banner-section">
        <div className="banner-scroll">

          {banners.map((banner, index) => (
            <div
              key={index}
              className="banner-card"
              style={{ backgroundImage: `url(${banner.image})` }}
            >
              <div className="banner-overlay"></div>

              <div className="banner-content">
                <h1>{banner.title}</h1>
                <p>{banner.subtitle}</p>
                <h2>{banner.offer}</h2>

                <Link to="/mobile" className="banner-button">
                  Shop Now
                </Link>
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* CATEGORIES */}
      <section className="px-4 md:px-8 py-8">

        <h2 className="text-2xl font-bold mb-6">
          Shop by Category
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-5">

          {categories.map((category) => (
            <Link
              to={category.link}
              key={category.name}
              className="bg-white rounded-xl p-3 shadow-sm hover:shadow-lg transition group text-center"
            >
              <div className="h-24 overflow-hidden rounded-lg bg-gray-100">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                />
              </div>

              <h4 className="font-semibold mt-3 text-sm">
                {category.name}
              </h4>
            </Link>
          ))}

        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="px-4 md:px-8 py-8">

        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">

          <h2 className="text-2xl font-bold">
            Featured Products
          </h2>

          <div className="flex items-center gap-3">

            <label className="text-sm font-semibold text-gray-600">
              Sort By:
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="default">Default</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
              <option value="a-z">Name: A to Z</option>
              <option value="z-a">Name: Z to A</option>
              <option value="latest">Latest Arrivals</option> 
            </select>

            <Link to="/mobile" className="text-blue-600 font-semibold">
              View All
            </Link>

          </div>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">

          {sortedProducts.slice(0, 10).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}

        </div>

      </section>

      {/* LATEST ARRIVALS */}
      <section className="px-4 md:px-8 py-8">

        <h2 className="text-2xl font-bold mb-6">
          Latest Arrivals
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">

          {latestProducts.slice(0, 10).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}

        </div>

      </section>

      {/* FOOTER */}
      <footer className="bg-gray-950 text-white mt-12 px-6 py-10 text-center">

        <h2 className="text-3xl font-bold">
          TechKart
        </h2>

        <p className="text-gray-400 mt-3">
          Your destination for the latest technology.
        </p>

        <p className="text-gray-500 mt-6 text-sm">
          © 2026 TechKart. All rights reserved.
        </p>

      </footer>

    </div>
  );
}

export default Home;
