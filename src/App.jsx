
import { Route, Routes } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Mobile from "./pages/Mobile";
import Laptop from "./pages/Laptop";
import Accessories from "./pages/Accessories";
import Cart from "./pages/Cart";
import Productview from "./components/Productview";
import Wishlist from "./pages/Wishlist";
import Adminroute from "./admin/Pages/Adminroute";
import AdminLayout from "./admin/Pages/AdminLayout";
import Dashboard from "./admin/Pages/Dashboard";
import ViewProducts from "./admin/Pages/ViewProducts";

function App() {
  return (
    <div>
      <Routes>

        {/* User Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/mobile" element={<Mobile />} />
        <Route path="/Laptop" element={<Laptop />} />
        <Route path="/Accessories" element={<Accessories />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/product/:id" element={<Productview />} />
        <Route path="/wishlist" element={<Wishlist />} />

        {/* Admin Routes */}
        <Route path="/admin/*" element={
          <Adminroute>
            <Dashboard />
          </Adminroute>
        } />


        <Route path="/admin/products" element={<ViewProducts/>} />



      </Routes>
    </div>
  );
}

export default App;
