import { useState } from "react";
import { Box, TextField, Button, Typography } from "@mui/material";

const API = "http://" + window.location.hostname + ":8000";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);

  const sendOtp = async () => {
    await fetch(`${API}/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone })
    });
    setSent(true);
    alert("OTP sent (check backend console)");
  };

  const verifyOtp = async () => {
    const res = await fetch(`${API}/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, otp })
    });

    const data = await res.json();
    localStorage.setItem("token", data.token);
    window.location.href = "/";
  };

  return (
    <Box sx={{ mt: 10, textAlign: "center" }}>
      <Typography variant="h5">Citizen Login</Typography>

      <TextField
        label="Phone Number"
        value={phone}
        onChange={e => setPhone(e.target.value)}
        fullWidth
        sx={{ my: 2 }}
      />

      {sent && (
        <TextField
          label="OTP"
          value={otp}
          onChange={e => setOtp(e.target.value)}
          fullWidth
          sx={{ my: 2 }}
        />
      )}

      {!sent ? (
        <Button onClick={sendOtp} variant="contained">
          Send OTP
        </Button>
      ) : (
        <Button onClick={verifyOtp} variant="contained" color="success">
          Verify OTP
        </Button>
      )}
    </Box>
  );
}
