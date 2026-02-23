import React, { useEffect, useState } from "react";
import {
  Box, Card, CardContent, Typography,
  Button, Table, TableBody, TableCell,
  TableHead, TableRow, Divider
} from "@mui/material";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const API = "http://" + window.location.hostname + ":8000";

export default function Dashboard() {
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔐 PROTECTION
  useEffect(() => {
    const token = localStorage.getItem("citizen_token");
    if (!token) {
      window.location.href = "/login";
    }
  }, []);

  const loadViolations = () => {
    fetch(`${API}/public/violations`)
      .then(res => res.json())
      .then(setViolations);
  };

  useEffect(() => {
    loadViolations();
  }, []);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#020617", p: 3 }}>
      <Typography variant="h5" color="white">
        Citizen Dashboard
      </Typography>

      <Button
        color="error"
        onClick={() => {
          localStorage.removeItem("citizen_token");
          window.location.href = "/login";
        }}
      >
        LOGOUT
      </Button>

      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Button component="label" variant="contained" fullWidth>
            Upload Violation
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
                  alert("Uploaded!");
                });
              }}
            />
          </Button>
        </CardContent>
      </Card>

      <Card sx={{ mt: 2 }}>
        <CardContent>
          <MapContainer
            center={[20.5937, 78.9629]}
            zoom={5}
            style={{ height: 300 }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {violations.map(v => (
              <Marker key={v.id} position={[v.lat, v.lng]}>
                <Popup>
                  {v.violation}<br/>
                  ₹{v.fine}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </CardContent>
      </Card>

      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Vehicle</TableCell>
                <TableCell>Violation</TableCell>
                <TableCell>Fine</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {violations.map(v => (
                <TableRow key={v.id}>
                  <TableCell>{v.id}</TableCell>
                  <TableCell>{v.number_plate}</TableCell>
                  <TableCell>{v.violation}</TableCell>
                  <TableCell>₹{v.fine}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Box>
  );
}
