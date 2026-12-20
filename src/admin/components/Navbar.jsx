
function Navbar() {

  const user = JSON.parse(localStorage.getItem("user")) || {};

  return (
    <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6">

      <h2 className="text-xl font-semibold text-gray-800">
        Admin Panel
      </h2>

      <div className="flex items-center gap-3">

        <div className="text-right">
          <p className="font-semibold text-gray-800">
            {user.name || user.username || "Admin"}
          </p>

          <p className="text-xs text-gray-500">
            {user.Role || "admin"}
          </p>
        </div>

        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
          {(user.name || user.username || "A").charAt(0).toUpperCase()}
        </div>

      </div>

    </header>
  );
}

export default Navbar;