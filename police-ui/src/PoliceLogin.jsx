import { useState } from "react";
import axios from "axios";

export default function PoliceLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    try {
      const res = await axios.post("http://localhost:8000/auth/police/login", {
        username,
        password
      });

      localStorage.setItem("token", res.data.token);
      alert("Login success!");
      window.location.href = "/dashboard";
    } catch (err) {
      alert("Invalid credentials");
    }
  };

  return (
    <div style={{ width: 300, margin: "100px auto" }}>
      <h2>Police Login</h2>

      <input
        placeholder="Username"
        onChange={e => setUsername(e.target.value)}
      />
      <br />

      <input
        type="password"
        placeholder="Password"
        onChange={e => setPassword(e.target.value)}
      />
      <br />

      <button onClick={login}>Login</button>
    </div>
  );
}

