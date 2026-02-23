import { Card, CardContent, Typography } from "@mui/material";
import { LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";

const data = [
  { month: "Jan", value: 9000 },
  { month: "Feb", value: 11000 },
  { month: "Mar", value: 12000 },
  { month: "Apr", value: 10500 },
];

export default function FutureCrimeChart() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">
          Future Crime Pattern Prediction
        </Typography>

        <LineChart width={300} height={220} data={data}>
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Line dataKey="value" stroke="#38bdf8" />
        </LineChart>
      </CardContent>
    </Card>
  );
}
