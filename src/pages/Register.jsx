
import { useState } from "react";
import "../styles/Login.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Register() {

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: ""
  });

    const nav = useNavigate();


  async function handleRegister(e) {
    e.preventDefault();

    console.log(formData);

    try {

      const userData = {
        name: formData.username,
        email: formData.email,
        password: formData.password,
        Cart: [],
        cart: [],
        wishlist: [],
        Role: "user",
        isblocked: false,
      };

      const response = await axios.post(
        "http://localhost:3000/users",
        userData
      );

      console.log("User registered", response.data);

      alert("User registered successfully!");

      nav('/login')

      setFormData({
        username: "",
        email: "",
        password: ""
      });

    } catch (error) {

      console.log(error);
      alert("Registration failed!");

    }
  }

  return (
    <div className="register-container">
      <div className="register-box">

        <h2 className="brand-title">TechKart</h2>
        <p>Register to get started</p>

        <form onSubmit={handleRegister}>

          <input
            type="text"
            placeholder="Enter Username"
            value={formData.username}
            onChange={(e) =>
              setFormData({
                ...formData,
                username: e.target.value
              })
            }
            required
          />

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

          <button type="submit">Register</button>

        </form>

      </div>
    </div>
  );
}

export default Register;
