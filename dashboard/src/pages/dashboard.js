import { Grid } from "@mui/material";
import ViolationMap from "../components/ViolationMap";
import ViolationTable from "../components/ViolationTable";
import FutureCrimeChart from "../components/FutureCrimeChart";

export default function Dashboard() {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <ViolationMap />
      </Grid>

      <Grid item xs={12} md={4}>
        <FutureCrimeChart />
      </Grid>

      <Grid item xs={12}>
        <ViolationTable />
      </Grid>
    </Grid>
  );
}
