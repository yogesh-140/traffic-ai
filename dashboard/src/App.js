import { useState, useEffect } from "react";
import {
  Box, Card, CardContent, Typography, Button,
  Table, TableBody, TableCell, TableHead, TableRow,
  Stack, TextField
} from "@mui/material";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

/* 🔥 dynamic backend URL */
const API = "http://" + window.location.hostname + ":8000";

function App() {
  const [history, setHistory] = useState([]);
  const [filterDate, setFilterDate] = useState("");
  const [view, setView] = useState("police"); // 👈 NEW

  const loadHistory = () => {
    fetch(`${API}/violations`)
      .then(res => res.json())
      .then(data => setHistory(data.reverse()))
      .catch(err => console.error(err));
  };

  useEffect(() => {
  // Initial load
  loadHistory();

  // Auto refresh every 5 seconds
  const interval = setInterval(() => {
    loadHistory();
  }, 5000);

  // Cleanup
  return () => clearInterval(interval);
}, []);


  const updateStatus = (id, status) => {
    fetch(`${API}/violation/${id}/status?status=${status}`, { method: "POST" })
      .then(loadHistory);
  };

  const filteredHistory = history.filter(v =>
    !filterDate || v.created_at.startsWith(filterDate)
  );

  return (
    <Box sx={{ bgcolor: "#0b1220", minHeight: "100vh", color: "white" }}>

      {/* HEADER */}
      <Box sx={{ bgcolor: "#020617", p: 2 }}>
        <Typography variant="h5">
          National Traffic Violation Monitoring System
        </Typography>
        <Typography variant="caption">
          Ministry of Road Transport & Highways (Demo)
        </Typography>
      </Box>

      {/* DASHBOARD SWITCH */}
      <Stack direction="row" spacing={2} sx={{ p: 2 }}>
        <Button
          variant={view === "police" ? "contained" : "outlined"}
          onClick={() => {setView("police");
            loadHistory();
          }}
        >
          🚓 Police Dashboard
        </Button>

        <Button
          variant={view === "cctv" ? "contained" : "outlined"}
          onClick={() => setView("cctv")}
        >
          🎥 CCTV Live AI
        </Button>
      </Stack>

      {/* ================= POLICE DASHBOARD ================= */}
      {view === "police" && (
        <Box sx={{ p: 3 }}>

          {/* UPLOAD */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6">
                📸 Upload Traffic Violation (Citizen)
              </Typography>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  navigator.geolocation.getCurrentPosition(async (pos) => {
                    const form = new FormData();
                    form.append("file", e.target.files[0]);

                    await fetch(
                      `${API}/analyze?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}&speed=30`,
                      { method: "POST", body: form }
                    );
                    loadHistory();
                  });
                }}
              />
            </CardContent>
          </Card>

          {/* FILTER */}
          <Stack direction="row" spacing={2} mb={2}>
            <TextField
              type="date"
              label="Filter by Date"
              InputLabelProps={{ shrink: true }}
              value={filterDate}
              onChange={e => setFilterDate(e.target.value)}
            />
          </Stack>

          {/* MAP */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6">
                🗺️ Violation Map (Police View)
              </Typography>

              <MapContainer
                center={
                  filteredHistory.length
                    ? [filteredHistory[0].lat, filteredHistory[0].lng]
                    : [12.97, 77.59]
                }
                zoom={13}
                style={{ height: 400, borderRadius: 10 }}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />

                {filteredHistory.map(v => (
                  <Marker key={v.id} position={[v.lat, v.lng]}>
                    <Popup>
                      <b>{v.violation}</b><br />
                      ₹{v.fine}<br />
                      {v.status}
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </CardContent>
          </Card>

          {/* TABLE + EXCEL */}
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" mb={2}>
                <Typography variant="h6">
                  📋 Violation History
                </Typography>

                <Button
                  variant="contained"
                  color="success"
                  onClick={() =>
                    window.open(`${API}/export/excel`, "_blank")
                  }
                >
                  ⬇ Export to Excel
                </Button>
              </Stack>

              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Violation</TableCell>
                    <TableCell>Confidence</TableCell>
                    <TableCell>Fine</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Proof</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredHistory.map(v => (
                    <TableRow key={v.id}>
                      <TableCell>{v.id}</TableCell>
                      <TableCell>{v.created_at.slice(0, 10)}</TableCell>
                      <TableCell>{v.violation}</TableCell>
                      <TableCell>{Math.round(v.confidence * 100)}%</TableCell>
                      <TableCell>₹{v.fine}</TableCell>
                      <TableCell>{v.status}</TableCell>

                      <TableCell>
                        {v.image ? (
                          <a
                            href={`${API}/${v.image}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View
                          </a>
                        ) : "N/A"}
                      </TableCell>

                      <TableCell>
                        <Button
                          size="small"
                          color="success"
                          onClick={() =>
                            updateStatus(v.id, "Approved")
                          }
                        >
                          Approve
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          onClick={() =>
                            updateStatus(v.id, "Rejected")
                          }
                        >
                          Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* ================= CCTV DASHBOARD ================= */}
      {view === "cctv" && (
        <Box sx={{ p: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6">
                🎥 Live CCTV Violation Detection
              </Typography>

              <img
                src={`${API}/cctv/live`}
                alt="Live CCTV"
                style={{
                  width: "100%",
                  marginTop: 15,
                  borderRadius: 10,
                  border: "2px solid #333"
                }}
              />
            </CardContent>
          </Card>
        </Box>
      )}

    </Box>
  );
}

export default App;
