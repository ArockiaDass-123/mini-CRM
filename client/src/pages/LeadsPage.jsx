import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import { useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";

export function LeadsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const queryClient = useQueryClient();
  const page = Number(searchParams.get("page") || 1);
  const status = searchParams.get("status") || "";

  const { data } = useQuery({
    queryKey: ["leads", page, status, searchParams.get("search") || ""],
    queryFn: async () =>
      (
        await api.get("/leads", {
          params: {
            page,
            status: status || undefined,
            search: searchParams.get("search") || undefined,
            limit: 5,
          },
        })
      ).data,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => api.delete(`/leads/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  function updateParams(next) {
    const current = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (!value) {
        current.delete(key);
      } else {
        current.set(key, value);
      }
    });
    if (!next.page) {
      current.set("page", "1");
    }
    setSearchParams(current);
  }

  return (
    <>
      <PageHeader
        title="Leads"
        subtitle="Search, filter, edit, and soft delete leads."
        action={
          <Button component={RouterLink} to="/leads/new" variant="contained" startIcon={<AddRoundedIcon />}>
            Add Lead
          </Button>
        }
      />

      <Paper sx={{ p: 2.5 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} mb={2.5}>
          <TextField
            label="Search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                updateParams({ search, page: "1" });
              }
            }}
            fullWidth
          />
          <TextField
            select
            label="Status"
            value={status}
            onChange={(event) => updateParams({ status: event.target.value, page: "1" })}
            sx={{ minWidth: 220 }}
          >
            <MenuItem value="">All statuses</MenuItem>
            {(data?.statuses || []).map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="outlined" onClick={() => updateParams({ search, page: "1" })}>
            Apply
          </Button>
        </Stack>

        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Company</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(data?.items || []).map((lead) => (
              <TableRow key={lead._id} hover>
                <TableCell>{lead.name}</TableCell>
                <TableCell>{lead.email}</TableCell>
                <TableCell>
                  <Chip label={lead.status} color={lead.status === "Qualified" ? "success" : "default"} />
                </TableCell>
                <TableCell>{lead.assignedTo?.name}</TableCell>
                <TableCell>{lead.company?.name}</TableCell>
                <TableCell align="right">
                  <IconButton component={RouterLink} to={`/leads/${lead._id}/edit`}>
                    <EditRoundedIcon />
                  </IconButton>
                  <IconButton color="error" onClick={() => deleteMutation.mutate(lead._id)}>
                    <DeleteRoundedIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Stack direction="row" spacing={1} mt={2} alignItems="center">
          <Button disabled={page <= 1} onClick={() => updateParams({ page: String(page - 1) })}>
            Previous
          </Button>
          <Typography>
            Page {data?.pagination?.page || 1} of {data?.pagination?.totalPages || 1}
          </Typography>
          <Button
            disabled={page >= (data?.pagination?.totalPages || 1)}
            onClick={() => updateParams({ page: String(page + 1) })}
          >
            Next
          </Button>
        </Stack>
      </Paper>
    </>
  );
}
