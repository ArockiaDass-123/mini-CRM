import { useQuery } from "@tanstack/react-query";
import { Grid2 as Grid, Paper, Typography } from "@mui/material";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";

function StatCard({ label, value }) {
  return (
    <Paper sx={{ p: 3, minHeight: 150 }}>
      <Typography color="text.secondary" mb={2}>
        {label}
      </Typography>
      <Typography variant="h3">{value}</Typography>
    </Paper>
  );
}

export function DashboardPage() {
  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get("/dashboard")).data,
  });

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Live metrics from aggregation APIs." />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <StatCard label="Total Leads" value={data?.totalLeads ?? 0} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <StatCard label="Qualified Leads" value={data?.qualifiedLeads ?? 0} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <StatCard label="Tasks Due Today" value={data?.tasksDueToday ?? 0} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <StatCard label="Completed Tasks" value={data?.completedTasks ?? 0} />
        </Grid>
      </Grid>
    </>
  );
}
