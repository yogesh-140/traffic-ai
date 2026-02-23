import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Divider
} from "@mui/material";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

/* Backend */
const API = "http://" + window.location.hostname + ":8000";

export default function App() {
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(false);

  /*  LOAD VIOLATIONS */
  const loadViolations = () => {
    fetch(`${API}/public/violations`)
      .then(res => res.json())
      .then(data => setViolations(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    loadViolations();
  }, []);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "linear-gradient(135deg, #0f172a, #020617)",
        display: "flex",
        justifyContent: "center",
        px: 3
      }}
    >
      {/* MAIN LAYOUT */}
      <Box
        sx={{
          width: "100%",
          maxWidth: 1200,
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: 3,
          mt: 4,
          mb: 6
        }}
      >
        {/* LEFT */}
        <Box>
          <Typography variant="h5" fontWeight={700} color="#f8fafc">
            National Traffic Violation Monitoring System
          </Typography>
          <Typography variant="body2" color="#cbd5f5" mb={3}>
            Ministry of Road Transport & Highways (Demo)
          </Typography>

          {/* UPLOAD */}
          <Card sx={cardStyle}>
            <CardContent>
              <Typography fontWeight={600} mb={2}>
                📤 Upload Traffic Violation (Citizen)
              </Typography>

              <Button
                component="label"
                variant="outlined"
                fullWidth
                sx={uploadBtn}
                disabled={loading}
              >
                📷 CHOOSE IMAGE
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    navigator.geolocation.getCurrentPosition(async (pos) => {
                      setLoading(true);
                      const form = new FormData();
                      form.append("file", e.target.files[0]);

                      await fetch(
                        `${API}/analyze?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`,
                        { method: "POST", body: form }
                      );

                      setLoading(false);
                      loadViolations();   
                      alert("✅ Violation submitted successfully");
                    });
                  }}
                />
              </Button>

              <Typography
                variant="caption"
                display="block"
                textAlign="center"
                mt={2}
                color="#94a3b8"
              >
                 Location captured automatically
              </Typography>
            </CardContent>
          </Card>

          {/* MAP */}
          <Card sx={cardStyle}>
            <CardContent>
              <Typography fontWeight={600} mb={2}>
                 Violation Map
              </Typography>

              <MapContainer
                center={
                  violations.length
                    ? [violations[0].lat, violations[0].lng]
                    : [20.5937, 78.9629]
                }
                zoom={5}
                style={{ height: 320, borderRadius: 8 }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {violations
                  .filter(v => v.lat && v.lng)
                  .map(v => (
                    <Marker key={v.id} position={[v.lat, v.lng]}>
                      <Popup>
                        <b>{v.violation}</b><br />
                        Vehicle: {v.number_plate}<br />
                        ₹{v.fine} – {v.status}
                      </Popup>
                    </Marker>
                  ))}
              </MapContainer>
            </CardContent>
          </Card>

          {/* HISTORY */}
          <Card sx={cardStyle}>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >
                <Typography fontWeight={600}>
                   Violation History
                </Typography>
                
              </Box>

              <Divider sx={{ mb: 2 }} />

              <Table>
                <TableHead>
                  <TableRow>
                    {[
                      "ID",
                      "Date & Time",
                      "Vehicle No",
                      "Violation",
                      "Confidence",
                      "Fine",
                      "Status",
                      "Proof"
                    ].map(h => (
                      <TableCell key={h} sx={th}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {violations.map(v => (
                    <TableRow key={v.id}>
                      <TableCell sx={td}>{v.id}</TableCell>
                      <TableCell sx={td}>{v.created_at}</TableCell>
                      <TableCell sx={{ ...td, color: "#38bdf8" }}>
                        {v.number_plate}
                      </TableCell>
                      <TableCell sx={td}>{v.violation}</TableCell>
                      <TableCell sx={td}>
                        {Math.round(v.confidence * 100)}%
                      </TableCell>
                      <TableCell sx={td}>₹{v.fine}</TableCell>
                      <TableCell sx={td}>{v.status}</TableCell>
                      <TableCell>
                        <a
                          href={`${API}/${v.image}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: "#38bdf8" }}
                        >
                          View
                        </a>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Box>

        {/* RIGHT PANEL */}
        <Box>
          <Card sx={cardStyle}>
            <CardContent>
              <Typography fontWeight={700} mb={2}>
                 System Overview
              </Typography>

              <Typography variant="body2" color="#cbd5f5">
                Citizens report violations using image evidence.
                AI verifies violations automatically.
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography fontWeight={600}> Live Stats</Typography>
              <Typography variant="body2" color="#94a3b8">
                • Total Reports: {violations.length}<br />
                • Approved: {violations.filter(v => v.status === "Approved").length}<br />
                • Rejected: {violations.filter(v => v.status === "Rejected").length}
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}

/* STYLES */
const cardStyle = {
  bgcolor: "#020617",
  border: "1px solid #1e293b",
  color: "#e5e7eb",
  mb: 3
};

const uploadBtn = {
  py: 2,
  borderStyle: "dashed",
  borderColor: "#38bdf8",
  color: "#e0f2fe",
  fontWeight: 600,
  "&:hover": { bgcolor: "rgba(56,189,248,0.1)" }
};

const th = {
  color: "#94a3b8",
  fontSize: 13,
  fontWeight: 600
};

const td = {
  color: "#e5e7eb",
  fontSize: 14
};
