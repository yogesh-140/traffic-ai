import React, { useState } from "react";
import {
  Box,
  Card,
  TextField,
  Typography,
  Button,
  AppBar,
  Toolbar,
  Stack,
  Divider
} from "@mui/material";

const API = "http://localhost:8000";

export default function Login() {
  const [role, setRole] = useState("citizen"); // citizen | police
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    const url =
      role === "citizen"
        ? `${API}/auth/citizen/login`
        : `${API}/auth/police/login`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      window.location.href =
        role === "citizen" ? "/citizen" : "/";
    } else {
      alert("Invalid credentials");
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc" }}>
      
      {/* NAVBAR (Parivahan style) */}
      <AppBar position="static" sx={{ bgcolor: "#0f172a" }}>
        <Toolbar>
          <Typography fontWeight={800} sx={{ flexGrow: 1 }}>
            Parivahan Sewa (Demo)
          </Typography>
          <Stack direction="row" spacing={3}>
            <Typography>Home</Typography>
            <Typography>Citizen</Typography>
            <Typography>Police</Typography>
            <Typography>Services</Typography>
            <Typography>About</Typography>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* LOGIN CARD */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          mt: 8
        }}
      >
        <Card sx={{ width: 460, p: 4, borderRadius: 3 }}>
          <Typography variant="h5" fontWeight={800} textAlign="center">
            National Traffic System
          </Typography>

          <Typography
            variant="body2"
            textAlign="center"
            color="gray"
            mb={3}
          >
            Ministry of Road Transport & Highways
          </Typography>

          {/* ROLE SWITCH */}
          <Stack direction="row" spacing={2} mb={3}>
            <Button
              fullWidth
              variant={role === "citizen" ? "contained" : "outlined"}
              onClick={() => setRole("citizen")}
            >
              Citizen Login
            </Button>
           
          </Stack>

          <Divider sx={{ mb: 3 }} />

          <TextField
            label="Email / Username"
            fullWidth
            sx={{ mb: 2 }}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            label="Password"
            type="password"
            fullWidth
            sx={{ mb: 3 }}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            fullWidth
            sx={{
              bgcolor: "#2563eb",
              color: "white",
              py: 1.5,
              fontWeight: 700,
              "&:hover": { bgcolor: "#1d4ed8" }
            }}
            onClick={handleLogin}
          >
            Login as {role.toUpperCase()}
          </Button>

          <Typography
            variant="caption"
            display="block"
            textAlign="center"
            mt={2}
            color="gray"
          >
            This is a demo system similar to Parivahan
          </Typography>
        </Card>
      
      </Box>
    </Box>
    
  );
}
