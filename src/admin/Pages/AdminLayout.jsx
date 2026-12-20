import Navbar from "../components/navbar";
import Sidebar from "../components/sidebar";
import Dashboard from "./Dashboard";

function AdminLayout() {
  return (
    <div className="flex flex-col min-h-screen">

      {/* Navbar */}
      <Navbar />

      <div className="flex flex-row flex-1">

        {/* Sidebar */}
        <Sidebar />

        {/* Dashboard Content */}
        <div className="flex-1 p-6">
          <Dashboard />
        </div>

      </div>

    </div>
  );
}

export default AdminLayout;