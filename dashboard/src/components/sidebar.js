import { Drawer, List, ListItem, ListItemText } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <Drawer variant="permanent" sx={{ width: 240 }}>
      <List>
        <ListItem button onClick={() => navigate("/")}>
          <ListItemText primary="Violation Map" />
        </ListItem>

        <ListItem button onClick={() => navigate("/violations")}>
          <ListItemText primary="Violation History" />
        </ListItem>

        <ListItem button onClick={() => navigate("/future-crime")}>
          <ListItemText primary="Future Crime" />
        </ListItem>
      </List>
    </Drawer>
  );
}
