import { Stack, Typography } from "@mui/material";

export function PageHeader({ title, subtitle, action }) {
  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "flex-start", md: "center" }}
      spacing={2}
      mb={3}
    >
      <div>
        <Typography variant="h4">{title}</Typography>
        {subtitle ? (
          <Typography color="text.secondary" mt={0.5}>
            {subtitle}
          </Typography>
        ) : null}
      </div>
      {action}
    </Stack>
  );
}
