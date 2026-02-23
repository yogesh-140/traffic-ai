import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  TextField,
  Stack
} from "@mui/material";

const API = "http://" + window.location.hostname + ":8000";

export default function PoliceLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = async () => {
    setError("");
    const res = await fetch(`${API}/auth/police/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      window.location.href = "/";
    } else {
      setError("Invalid credentials");
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f1f5f9" }}>

      {/* ================= TOP NAVBAR ================= */}
      <AppBar position="static" sx={{ bgcolor: "#0f172a" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Parivahan Sewa
          </Typography>
          <Button color="inherit">Home</Button>
          <Button color="inherit">Services</Button>
          <Button color="inherit">Citizen</Button>
          <Button color="inherit">Police Login</Button>
          <Button color="inherit">Contact</Button>
        </Toolbar>
      </AppBar>

      {/* ================= BANNER ================= */}
      <Box
        sx={{
          bgcolor: "#1e293b",
          color: "white",
          py: 4,
          textAlign: "center"
        }}
      >
        <Typography variant="h4" fontWeight={700}>
          National Traffic Violation Monitoring System
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          Ministry of Road Transport & Highways, Government of India
        </Typography>
      </Box>

      {/* ================= LOGIN CARD ================= */}
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <Card sx={{ width: 400, boxShadow: 6 }}>
          <CardContent>
            <Typography
              variant="h6"
              fontWeight={700}
              textAlign="center"
              mb={3}
            >
              Police Officer Login
            </Typography>

            <Stack spacing={2}>
              <TextField
                label="Username"
                fullWidth
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {error && (
                <Typography color="error" fontSize={14}>
                  {error}
                </Typography>
              )}

              <Button
                variant="contained"
                size="large"
                sx={{ bgcolor: "#2563eb", py: 1.2 }}
                onClick={login}
              >
                LOGIN
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {/* ================= FOOTER ================= */}
      <Box
        sx={{
          mt: 8,
          py: 2,
          textAlign: "center",
          bgcolor: "#020617",
          color: "#94a3b8"
        }}
      >
        © 2026 Government of India | Parivahan‑Inspired Smart Traffic System
      </Box>
    </Box>
  );
}
