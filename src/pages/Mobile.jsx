
import { useEffect, useState } from 'react'
import axios from 'axios'
import Navbar from '../components/Navbar'
import ProductCard from '../components/ProductCard'

function Mobile() {

  const [products, setProducts] = useState([])

  useEffect(() => {

    axios.get("http://localhost:3000/products")
      .then((response) => {

        const mobileProducts = response.data.filter(
          (item) => item.category === "Mobiles"
        )

        setProducts(mobileProducts)

      })
      .catch((error) => {
        console.log("Error fetching mobiles:", error)
      })

  }, [])

  return (
    <div className="min-h-screen bg-gray-100">

      <Navbar />

      <div className="p-8">

        <h1 className="text-3xl font-bold mb-2">
          Mobiles
        </h1>

        <p className="text-gray-500 mb-8">
          Explore our latest smartphones
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}

        </div>

        {products.length === 0 && (
          <p className="text-gray-500">
            No mobile products found.
          </p>
        )}

      </div>

    </div>
  )
}

export default Mobile
