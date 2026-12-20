import { useNavigate } from "react-router-dom";

function Dashboard() {
  const nav = useNavigate();

  function handleLogout() {
    localStorage.removeItem("user");
    alert("Logged out successfully!");
    nav("/login");
  }

  const stats = [
    {
      title: "Total Products",
      value: "50",
      icon: "📦",
      color: "blue",
      description: "Products available",
      path: "/admin/products"
    },
    {
      title: "Total Users",
      value: "4",
      icon: "👥",
      color: "green",
      description: "Registered customers"
    },
    {
      title: "Total Orders",
      value: "0",
      icon: "🛒",
      color: "purple",
      description: "Orders received"
    },
    {
      title: "Total Revenue",
      value: "₹0",
      icon: "₹",
      color: "orange",
      description: "Total earnings"
    }
  ];

  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600"
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 p-5 sm:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
            TechKart Administration
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your store and monitor your business.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 rounded-xl bg-red-50 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
        >
          Logout →
        </button>

      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((item, index) => (
          <div
            key={index}
            onClick={() => item.path && nav(item.path)}
            className={`group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
              item.path ? "cursor-pointer" : ""
            }`}
          >

            <div className="mb-5 flex items-center justify-between">

              <div className="text-sm font-semibold text-slate-500">
                {item.title}
              </div>

              <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${colors[item.color]}`}>
                {item.icon}
              </div>

            </div>

            <h2 className="text-3xl font-bold text-slate-800">
              {item.value}
            </h2>

            <div className="mt-2 flex items-center justify-between">

              <p className="text-sm text-slate-400">
                {item.description}
              </p>

              {item.path && (
                <span className="text-sm font-semibold text-blue-600 group-hover:translate-x-1 transition">
                  View →
                </span>
              )}

            </div>

          </div>
        ))}

      </div>

      {/* Recent Activity */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-2 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Recent Activity
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Latest updates from your store
            </p>
          </div>

          <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
            Activity Log
          </span>

        </div>

        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">

          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-2xl">
            📋
          </div>

          <h3 className="font-semibold text-slate-700">
            No activity yet
          </h3>

          <p className="mt-2 max-w-sm text-sm text-slate-400">
            Your recent orders, registrations and store updates will appear here.
          </p>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;