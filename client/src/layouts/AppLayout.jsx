import {
  AppBar,
  Box,
  Button,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import Groups2RoundedIcon from "@mui/icons-material/Groups2Rounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import TaskRoundedIcon from "@mui/icons-material/TaskRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const drawerWidth = 240;

const navItems = [
  { label: "Dashboard", to: "/dashboard", icon: <DashboardRoundedIcon /> },
  { label: "Leads", to: "/leads", icon: <Groups2RoundedIcon /> },
  { label: "Companies", to: "/companies", icon: <BusinessRoundedIcon /> },
  { label: "Tasks", to: "/tasks", icon: <TaskRoundedIcon /> },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "1px solid #dce7df",
            bgcolor: "#103c36",
            color: "white",
          },
        }}
      >
        <Toolbar>
          <Typography variant="h6">MINI CRM</Typography>
        </Toolbar>
        <List sx={{ px: 1 }}>
          {navItems.map((item) => (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                color: "inherit",
                "&.active": { bgcolor: "rgba(255,255,255,0.14)" },
              }}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box sx={{ flexGrow: 1 }}>
        <AppBar
          position="static"
          color="inherit"
          elevation={0}
          sx={{ borderBottom: "1px solid #dce7df", bgcolor: "background.paper" }}
        >
          <Toolbar sx={{ justifyContent: "space-between" }}>
            <Typography color="text.secondary">Welcome back</Typography>
            <Box display="flex" alignItems="center" gap={2}>
              <Typography fontWeight={600}>{user?.name}</Typography>
              <Button
                startIcon={<LogoutRoundedIcon />}
                color="inherit"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Logout
              </Button>
            </Box>
          </Toolbar>
        </AppBar>

        <Box sx={{ p: { xs: 2, md: 4 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
