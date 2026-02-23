import { useState } from "react";
import axios from "axios";

export default function CitizenOTP() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);

  const sendOtp = async () => {
    await axios.post("http://localhost:8000/auth/send-otp", { phone });
    alert("OTP sent (check backend console)");
    setStep(2);
  };

  const verifyOtp = async () => {
    const res = await axios.post("http://localhost:8000/auth/verify-otp", {
      phone,
      otp
    });

    localStorage.setItem("token", res.data.token);
    alert("Citizen logged in!");
  };

  return (
    <div style={{ width: 300, margin: "100px auto" }}>
      <h2>Citizen Login</h2>

      {step === 1 && (
        <>
          <input
            placeholder="Phone number"
            onChange={e => setPhone(e.target.value)}
          />
          <br />
          <button onClick={sendOtp}>Send OTP</button>
        </>
      )}

      {step === 2 && (
        <>
          <input
            placeholder="Enter OTP"
            onChange={e => setOtp(e.target.value)}
          />
          <br />
          <button onClick={verifyOtp}>Verify</button>
        </>
      )}
    </div>
  );
}
