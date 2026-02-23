import { useState, useEffect, useCallback } from "react";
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
  Stack,
  TextField
} from "@mui/material";

import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

/* Leaflet icon fix */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  shadowUrl: markerShadow
});

const API = "http://" + window.location.hostname + ":8000";

/* Dark theme */
const darkTheme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#020617",
      paper: "#020617"
    },
    text: {
      primary: "#f8fafc",
      secondary: "#cbd5f5"
    }
  }
});

/* Auto recenter map */
function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) map.setView([lat, lng], 14);
  }, [lat, lng, map]);
  return null;
}

export default function App() {
  const token = localStorage.getItem("token");

  /* Redirect if not logged in */
  useEffect(() => {
    if (!token) {
      window.location.href = "/login";
    }
  }, [token]);

  const [view, setView] = useState("police");
  const [history, setHistory] = useState([]);
  const [filterDate, setFilterDate] = useState("");

  /* Load violations (safe + auth) */
  const loadHistory = useCallback(() => {
    fetch(`${API}/violations`, {
      headers: { token }
    })
      .then(res => res.json())
      .then(data => {
        if (data?.detail === "Unauthorized") {
          localStorage.removeItem("token");
          window.location.href = "/login";
        } else if (Array.isArray(data)) {
          setHistory(data);
        } else {
          setHistory([]);
        }
      })
      .catch(() => setHistory([]));
  }, [token]);

  useEffect(() => {
    loadHistory();
    const i = setInterval(loadHistory, 5000);
    return () => clearInterval(i);
  }, [loadHistory]);

  const filtered = history.filter(v =>
    !filterDate || v.created_at.startsWith(filterDate)
  );

  const total = history.length;
  const approved = history.filter(v => v.status === "Approved").length;
  const rejected = history.filter(v => v.status === "Rejected").length;

  const updateStatus = (id, status) => {
    fetch(`${API}/violation/${id}/status?status=${status}`, {
      method: "POST",
      headers: { token }
    }).then(loadHistory);
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <Box sx={{ minHeight: "100vh", bgcolor: "#243892" }}>

        {/* HEADER */}
        <Box sx={{ p: 2, borderBottom: "1px solid #a8afb9" }}>
          <Typography variant="h5" fontWeight={800}>
            National Traffic Violation Monitoring System
          </Typography>
          <Typography variant="caption">
            Ministry of Road Transport & Highways (Demo)
          </Typography>
        </Box>

        {/* VIEW SWITCH */}
        <Stack direction="row" spacing={2} sx={{ p: 2 }}>
          <Button
            variant={view === "police" ? "contained" : "outlined"}
            onClick={() => setView("police")}
          >
            POLICE DASHBOARD
          </Button>
          <Button
            variant={view === "cctv" ? "contained" : "outlined"}
            onClick={() => setView("cctv")}
          >
            CCTV LIVE AI
          </Button>
        </Stack>

        {/* ================= POLICE DASHBOARD ================= */}
        {view === "police" && (
          <Box sx={{ p: 3 }}>

            {/* STATS */}
            <Stack direction="row" spacing={2} mb={3}>
              {[
                { label: "Total Violations", value: total, color: "#38bdf8" },
                { label: "Approved", value: approved, color: "#22c55e" },
                { label: "Rejected", value: rejected, color: "#ef4444" }
              ].map(s => (
                <Card key={s.label} sx={{ flex: 1, border: "1px solid #334155" }}>
                  <CardContent>
                    <Typography variant="body2">{s.label}</Typography>
                    <Typography variant="h4" sx={{ color: s.color }}>
                      {s.value}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Stack>

            {/* FILTER */}
            <TextField
              type="date"
              label="Filter by Date"
              InputLabelProps={{ shrink: true }}
              sx={{
                mb: 3,
                input: { color: "#fff" },
                label: { color: "#cbd5f5" }
              }}
              value={filterDate}
              onChange={e => setFilterDate(e.target.value)}
            />

            {/* MAP */}
            <Card sx={{ mb: 3, border: "1px solid #334155" }}>
              <CardContent>
                <Typography fontWeight={700} mb={1}>
                  Violation Map
                </Typography>

                <MapContainer
                  center={[12.97, 77.59]}
                  zoom={12}
                  style={{ height: 400, borderRadius: 10 }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                  {filtered[0] && (
                    <RecenterMap lat={filtered[0].lat} lng={filtered[0].lng} />
                  )}

                  {filtered.map(v => (
                    <Marker key={v.id} position={[v.lat, v.lng]}>
                      <Popup>
                        <b>{v.violation}</b><br />
                        Vehicle: {v.number_plate || "NOT DETECTED"}<br />
                        ₹{v.fine} — {v.status}
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </CardContent>
            </Card>

            {/* TABLE */}
            <Card sx={{ border: "1px solid #334155" }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" mb={2}>
                  <Typography fontWeight={700}>Violation History</Typography>
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() =>
                      window.open(`${API}/export/excel`, "_blank")
                    }
                  >
                    EXPORT TO EXCEL
                  </Button>
                </Stack>

                <Table>
                  <TableHead>
                    <TableRow>
                      {[
                        "ID",
                        "Date",
                        "Vehicle",
                        "Violation",
                        "Confidence",
                        "Fine",
                        "Status",
                        "Proof",
                        "Challan",
                        "Action"
                      ].map(h => (
                        <TableCell key={h} sx={{ fontWeight: 800 }}>
                          {h}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {filtered.map(v => (
                      <TableRow key={v.id}>
                        <TableCell>{v.id}</TableCell>
                        <TableCell>
                          {new Date(v.created_at).toLocaleString()}
                        </TableCell>
                        <TableCell>{v.number_plate}</TableCell>
                        <TableCell>{v.violation}</TableCell>
                        <TableCell>{Math.round(v.confidence * 100)}%</TableCell>
                        <TableCell>₹{v.fine}</TableCell>
                        <TableCell>{v.status}</TableCell>
                        <TableCell>
                          <a
                            href={`${API}/${v.image}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View
                          </a>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="contained"
                            color="warning"
                            onClick={() =>
                              window.open(`${API}/challan/${v.id}/pdf`, "_blank")
                            }
                          >
                            PDF
                          </Button>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            color="success"
                            onClick={() => updateStatus(v.id, "Approved")}
                          >
                            APPROVE
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            onClick={() => updateStatus(v.id, "Rejected")}
                          >
                            REJECT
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

        {/* ================= CCTV VIEW ================= */}
        {view === "cctv" && (
          <Box sx={{ p: 4, textAlign: "center" }}>
            <Typography color="#cbd5f5" mb={2}>
              CCTV feed
            </Typography>
            <img
              src={`${API}/cctv/live`}
              alt="CCTV"
              style={{
                width: "100%",
                maxWidth: 900,
                borderRadius: 12,
                border: "2px solid #334155"
              }}
            />
          </Box>
        )}
      </Box>
    </ThemeProvider>
  );
}
