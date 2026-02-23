import { Card, CardContent, Typography } from "@mui/material";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function ViolationMap() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Violation Map</Typography>

        <MapContainer
          center={[12.9716, 77.5946]}
          zoom={12}
          style={{ height: 400, borderRadius: 10 }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          <Marker position={[12.9716, 77.5946]}>
            <Popup>No Helmet</Popup>
          </Marker>
        </MapContainer>
      </CardContent>
    </Card>
  );
}
