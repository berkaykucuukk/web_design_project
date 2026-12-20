import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
  Container,
} from "@mui/material";
import { Menu as MenuIcon, Close } from "@mui/icons-material";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { firebaseUser, dbUser, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate("/login");
  };

  const handleNavigate = (path) => {
    setMobileOpen(false);
    navigate(path);
  };

  const navButtonSx = (path) => ({
    color: location.pathname === path ? "#9A5B37" : "#1E1916",
    borderBottom:
      location.pathname === path
        ? "1.5px solid #9A5B37"
        : "1.5px solid transparent",
    borderRadius: 0,
    px: 1.2,
    py: 0.6,
    fontSize: "0.75rem",
    letterSpacing: "0.12em",
    "&:hover": {
      bgcolor: "transparent",
      color: "#9A5B37",
      borderBottom: "1.5px solid #9A5B37",
    },
  });

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "#F7F4EF",
          color: "#1E1916",
          borderBottom: "1px solid #E2D9CE",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 76 } }}>
            {/* Brand Logo */}
            <Box sx={{ flexGrow: 1 }}>
              <Typography
                variant="h6"
                component={Link}
                to="/"
                sx={{
                  textDecoration: "none",
                  color: "#1E1916",
                  fontWeight: 600,
                  letterSpacing: { xs: "0.18em", sm: "0.28em" },
                  fontSize: { xs: "1rem", sm: "1.2rem" },
                  whiteSpace: "nowrap",
                }}
              >
                BERKATHER
              </Typography>
            </Box>

            {/* Desktop Menu */}
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                alignItems: "center",
                gap: 2,
              }}
            >
              <Button component={Link} to="/" sx={navButtonSx("/")}>
                Collection
              </Button>

              {firebaseUser && !isAdmin && (
                <Button component={Link} to="/orders" sx={navButtonSx("/orders")}>
                  Order History
                </Button>
              )}

              {isAdmin && (
                <Button component={Link} to="/admin" sx={navButtonSx("/admin")}>
                  Admin Panel
                </Button>
              )}

              <Box sx={{ width: "1px", height: 18, bgcolor: "#D8CEC1", mx: 0.5 }} />

              {firebaseUser ? (
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#6B615A",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      fontWeight: 600,
                    }}
                  >
                    {dbUser ? dbUser.fullName : "Account"}
                    {isAdmin ? " · Admin" : ""}
                  </Typography>
                  <Button
                    variant="outlined"
                    color="primary"
                    size="small"
                    onClick={handleLogout}
                    sx={{ px: 2, py: 0.6 }}
                  >
                    Logout
                  </Button>
                </Box>
              ) : (
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  component={Link}
                  to="/login"
                  sx={{ px: 2.5, py: 0.7 }}
                >
                  Sign In
                </Button>
              )}
            </Box>

            {/* Mobile Menu Button */}
            <IconButton
              color="inherit"
              edge="end"
              aria-label="open menu"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { xs: "flex", md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 280, bgcolor: "#F7F4EF" } }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2.5,
            py: 2,
            borderBottom: "1px solid #E2D9CE",
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{ fontFamily: '"Playfair Display", serif', letterSpacing: "0.18em", fontWeight: 600 }}
          >
            BERKATHER
          </Typography>
          <IconButton size="small" onClick={() => setMobileOpen(false)}>
            <Close />
          </IconButton>
        </Box>

        {firebaseUser && (
          <Box sx={{ px: 2.5, py: 2, bgcolor: "#EFE9E0" }}>
            <Typography variant="subtitle2" fontWeight={700}>
              {dbUser?.fullName || "User"}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "#9A5B37", letterSpacing: "0.1em", textTransform: "uppercase" }}
            >
              {dbUser?.role || "USER"}
            </Typography>
          </Box>
        )}

        <List sx={{ px: 1 }}>
          <ListItem disablePadding>
            <ListItemButton onClick={() => handleNavigate("/")}>
              <ListItemText
                primary="COLLECTION"
                primaryTypographyProps={{ fontSize: "0.8rem", letterSpacing: "0.12em", fontWeight: 600 }}
              />
            </ListItemButton>
          </ListItem>

          {firebaseUser && !isAdmin && (
            <ListItem disablePadding>
              <ListItemButton onClick={() => handleNavigate("/orders")}>
                <ListItemText
                  primary="ORDER HISTORY"
                  primaryTypographyProps={{ fontSize: "0.8rem", letterSpacing: "0.12em", fontWeight: 600 }}
                />
              </ListItemButton>
            </ListItem>
          )}

          {isAdmin && (
            <ListItem disablePadding>
              <ListItemButton onClick={() => handleNavigate("/admin")}>
                <ListItemText
                  primary="ADMIN PANEL"
                  primaryTypographyProps={{ fontSize: "0.8rem", letterSpacing: "0.12em", fontWeight: 600 }}
                />
              </ListItemButton>
            </ListItem>
          )}
        </List>

        <Divider />

        <List sx={{ px: 1 }}>
          {firebaseUser ? (
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout}>
                <ListItemText
                  primary="LOGOUT"
                  primaryTypographyProps={{
                    fontSize: "0.8rem",
                    letterSpacing: "0.12em",
                    fontWeight: 600,
                    color: "error.main",
                  }}
                />
              </ListItemButton>
            </ListItem>
          ) : (
            <ListItem disablePadding>
              <ListItemButton onClick={() => handleNavigate("/login")}>
                <ListItemText
                  primary="SIGN IN / REGISTER"
                  primaryTypographyProps={{
                    fontSize: "0.8rem",
                    letterSpacing: "0.12em",
                    fontWeight: 600,
                    color: "#9A5B37",
                  }}
                />
              </ListItemButton>
            </ListItem>
          )}
        </List>
      </Drawer>
    </>
  );
}