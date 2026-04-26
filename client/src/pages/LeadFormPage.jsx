import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Grid2 as Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  status: "New",
  assignedTo: "",
  company: "",
};

export function LeadFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  const usersQuery = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/users")).data,
  });
  const companiesQuery = useQuery({
    queryKey: ["companies"],
    queryFn: async () => (await api.get("/companies")).data,
  });
  const leadQuery = useQuery({
    queryKey: ["lead", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await api.get("/leads", { params: { page: 1, limit: 100 } });
      return response.data.items.find((item) => item._id === id);
    },
  });

  useEffect(() => {
    if (leadQuery.data) {
      setForm({
        name: leadQuery.data.name,
        email: leadQuery.data.email,
        phone: leadQuery.data.phone,
        status: leadQuery.data.status,
        assignedTo: leadQuery.data.assignedTo?._id || "",
        company: leadQuery.data.company?._id || "",
      });
    }
  }, [leadQuery.data]);

  const mutation = useMutation({
    mutationFn: async (payload) => {
      if (id) {
        return api.put(`/leads/${id}`, payload);
      }
      return api.post("/leads", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate("/leads");
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Unable to save lead");
    },
  });

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    mutation.mutate(form);
  }

  return (
    <>
      <PageHeader title={id ? "Edit Lead" : "Add Lead"} />
      <Paper sx={{ p: 3 }}>
        <Stack component="form" spacing={3} onSubmit={handleSubmit}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                label="Status"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
                fullWidth
              >
                {["New", "Contacted", "Qualified", "Lost"].map((item) => (
                  <MenuItem key={item} value={item}>
                    {item}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                label="Assigned To"
                value={form.assignedTo}
                onChange={(event) => setForm({ ...form, assignedTo: event.target.value })}
                required
                fullWidth
              >
                {(usersQuery.data || []).map((user) => (
                  <MenuItem key={user._id} value={user._id}>
                    {user.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                label="Company"
                value={form.company}
                onChange={(event) => setForm({ ...form, company: event.target.value })}
                required
                fullWidth
              >
                {(companiesQuery.data || []).map((company) => (
                  <MenuItem key={company._id} value={company._id}>
                    {company.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
          <Stack direction="row" spacing={2}>
            <Button type="submit" variant="contained" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save"}
            </Button>
            <Button component={RouterLink} to="/leads" color="inherit">
              Cancel
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </>
  );
}
