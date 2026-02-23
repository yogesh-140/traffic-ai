import {
  Table, TableBody, TableCell, TableHead,
  TableRow, Button, Stack, Card, CardContent
} from "@mui/material";

const API = "http://localhost:8000";

export default function ViolationTable() {
  const exportExcel = () => {
    window.open(`${API}/export/excel`, "_blank");
  };

  return (
    <Card>
      <CardContent>
        {/* Excel Button */}
        <Stack direction="row" justifyContent="flex-end" mb={2}>
          <Button variant="contained" onClick={exportExcel}>
            Export to Excel
          </Button>
        </Stack>

        {/* Table */}
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Violation</TableCell>
              <TableCell>Fine</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            <TableRow>
              <TableCell>1</TableCell>
              <TableCell>No Helmet</TableCell>
              <TableCell>₹500</TableCell>
              <TableCell>Pending</TableCell>
              <TableCell>
                <Button color="success">Approve</Button>
                <Button color="error">Reject</Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
