import { NavLink, useNavigate } from "react-router-dom";

function Sidebar() {

  const nav = useNavigate();

  function handleLogout() {
    localStorage.removeItem("user");
    nav("/login");
  }

  const links = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: "📊"
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: "📦"
    },
    {
      name: "Users",
      path: "/admin/users",
      icon: "👥"
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: "🛒"
    }
  ];

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col">

      {/* Logo */}
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-2xl font-bold text-blue-400">
          TechKart
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Admin Panel
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">

        {links.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}

      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-700">

        <button
          onClick={handleLogout}
          className="w-full text-left px-4 py-3 rounded-lg text-red-400 hover:bg-slate-800 transition"
        >
          Logout
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;