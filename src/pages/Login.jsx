
import { useState } from "react";
import "../styles/Login.css";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function Login() {

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const nav = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();

    try {

      const response = await axios.get("http://localhost:3000/users");

      const user = response.data.find(
        (user) =>
          user.email === formData.email &&
          user.password === formData.password
      );

      if (user) {

        localStorage.setItem("user", JSON.stringify(user));

        alert("Login successful!");

        // ROLE-BASED REDIRECTION
        
        if (user.Role === "admin") {
          nav("/admin");
        }
        else if (user.Role === "user") {
          nav("/");
        }
        else {
          alert("Invalid user role");
        }

      } else {
        alert("Invalid email or password");
      }

    } catch (error) {

      console.log(error);
      alert("Login failed");

    }
  }

  return (
    <div className="register-container">
      <div className="register-box">

        <h2 className="brand-title">TechKart</h2>
        <p>Login To Get Started</p>

        <form onSubmit={handleLogin}>

          <input
            type="email"
            placeholder="Enter Email"
            value={formData.email}
            onChange={(e) =>
              setFormData({
                ...formData,
                email: e.target.value
              })
            }
            required
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={formData.password}
            onChange={(e) =>
              setFormData({
                ...formData,
                password: e.target.value
              })
            }
            required
          />

          <button type="submit">Login</button>

          <p>
            Don't have an account?
            <Link to="/register"> Register</Link>
          </p>

        </form>

      </div>
    </div>
  );
}

export default Login;
