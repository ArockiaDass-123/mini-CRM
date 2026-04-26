import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import { useState } from "react";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";
import { useAuth } from "../contexts/AuthContext";

const initialForm = {
  title: "",
  dueDate: "",
  lead: "",
  assignedTo: "",
};

export function TasksPage() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const queryClient = useQueryClient();

  const tasksQuery = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => (await api.get("/tasks")).data,
  });
  const usersQuery = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/users")).data,
  });
  const leadsQuery = useQuery({
    queryKey: ["lead-options"],
    queryFn: async () => (await api.get("/leads", { params: { page: 1, limit: 100 } })).data,
  });

  const createTask = useMutation({
    mutationFn: async (payload) => api.post("/tasks", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setOpen(false);
      setForm(initialForm);
      setError("");
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Unable to create task");
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }) => api.patch(`/tasks/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  return (
    <>
      <PageHeader
        title="Tasks"
        subtitle="Create tasks and let only assigned users update them."
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setOpen(true)}>
            Add Task
          </Button>
        }
      />

      <Paper sx={{ p: 2.5 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Lead</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(tasksQuery.data?.items || []).map((task) => (
              <TableRow key={task._id}>
                <TableCell>{task.title}</TableCell>
                <TableCell>{task.lead?.name}</TableCell>
                <TableCell>{new Date(task.dueDate).toLocaleDateString()}</TableCell>
                <TableCell>{task.status}</TableCell>
                <TableCell>{task.assignedTo?.name}</TableCell>
                <TableCell align="right">
                  {task.assignedTo?._id === user?.id ? (
                    <TextField
                      select
                      size="small"
                      value={task.status}
                      onChange={(event) =>
                        updateStatus.mutate({ id: task._id, status: event.target.value })
                      }
                      sx={{ minWidth: 150 }}
                    >
                      {(tasksQuery.data?.statuses || []).map((status) => (
                        <MenuItem key={status} value={status}>
                          {status}
                        </MenuItem>
                      ))}
                    </TextField>
                  ) : (
                    <Typography color="text.secondary">Assigned user only</Typography>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create Task</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {error ? <Alert severity="error">{error}</Alert> : null}
            <TextField
              label="Title"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
            />
            <TextField
              label="Due Date"
              type="date"
              value={form.dueDate}
              onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              select
              label="Lead"
              value={form.lead}
              onChange={(event) => setForm({ ...form, lead: event.target.value })}
            >
              {(leadsQuery.data?.items || []).map((lead) => (
                <MenuItem key={lead._id} value={lead._id}>
                  {lead.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Assigned To"
              value={form.assignedTo}
              onChange={(event) => setForm({ ...form, assignedTo: event.target.value })}
            >
              {(usersQuery.data || []).map((item) => (
                <MenuItem key={item._id} value={item._id}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => createTask.mutate(form)}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
