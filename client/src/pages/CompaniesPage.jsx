import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";

const emptyCompany = { name: "", industry: "", location: "" };

export function CompaniesPage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyCompany);
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["companies"],
    queryFn: async () => (await api.get("/companies")).data,
  });

  const mutation = useMutation({
    mutationFn: async (payload) => api.post("/companies", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      setForm(emptyCompany);
      setOpen(false);
      setError("");
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Unable to create company");
    },
  });

  return (
    <>
      <PageHeader
        title="Companies"
        subtitle="Create companies and inspect associated leads."
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setOpen(true)}>
            Add Company
          </Button>
        }
      />

      <Paper sx={{ p: 2.5 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Company Name</TableCell>
              <TableCell>Industry</TableCell>
              <TableCell>Location</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(data || []).map((company) => (
              <TableRow
                key={company._id}
                hover
                component={RouterLink}
                to={`/companies/${company._id}`}
                sx={{ textDecoration: "none", cursor: "pointer" }}
              >
                <TableCell>{company.name}</TableCell>
                <TableCell>{company.industry}</TableCell>
                <TableCell>{company.location}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create Company</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {error ? <Alert severity="error">{error}</Alert> : null}
            <TextField
              label="Name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            <TextField
              label="Industry"
              value={form.industry}
              onChange={(event) => setForm({ ...form, industry: event.target.value })}
            />
            <TextField
              label="Location"
              value={form.location}
              onChange={(event) => setForm({ ...form, location: event.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => mutation.mutate(form)}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
