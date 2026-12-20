import { Navigate } from "react-router-dom";

function Adminroute({ children }) {

  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.Role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default Adminroute;