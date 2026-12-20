import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Typography,
  Paper,
  Box,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Button,
  Stack,
} from "@mui/material";
import {
  ReceiptLong,
  Person,
  LocalShipping,
  CalendarToday,
  ShoppingBag,
} from "@mui/icons-material";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrderHistoryPage() {
  const { firebaseUser, dbUser, isAdmin } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      if (!firebaseUser || !dbUser) {
        setLoading(false);
        return;
      }

      try {
        const endpoint = isAdmin ? "/orders" : `/orders/user/${dbUser.id}`;
        const response = await api.get(endpoint);
        setOrders(response.data);
      } catch (err) {
        console.error("Error loading orders:", err);
        setError("Could not load order history.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [firebaseUser, dbUser, isAdmin]);

  if (!firebaseUser || !dbUser) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Please login to view your order history.
        </Alert>
        <Button variant="contained" component={Link} to="/login">
          Go to Login
        </Button>
      </Container>
    );
  }

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 1.5,
          mb: 4,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <ReceiptLong color="primary" fontSize="large" />
          <Box>
            <Typography
              variant="h4"
              fontWeight={700}
              color="primary"
              sx={{ fontSize: { xs: "1.6rem", sm: "2.125rem" } }}
            >
              {isAdmin ? "All Customer Orders" : "Order History"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isAdmin
                ? "Viewing all orders placed across Leather Atelier"
                : "Review your past leather orders and delivery details"}
            </Typography>
          </Box>
        </Box>

        <Chip
          label={`${orders.length} ${orders.length === 1 ? "Order" : "Orders"}`}
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 700 }}
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!error && orders.length === 0 ? (
        <Paper elevation={1} sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
          <ShoppingBag sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
          <Typography variant="h6" gutterBottom>
            No orders found yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            {isAdmin
              ? "Orders placed by customers will appear here."
              : "Explore our handmade leather collection to place your first order."}
          </Typography>
          <Button variant="contained" component={Link} to="/">
            Browse Collection
          </Button>
        </Paper>
      ) : (
        <Stack spacing={3}>
          {orders.map((order) => (
            <Paper
              key={order.id}
              elevation={2}
              sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 2 }}
            >
              {/* Header: Order ID, Date, Total */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  justifyContent: "space-between",
                  alignItems: { xs: "flex-start", sm: "center" },
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }}>
                  <Chip
                    label={`Order #${order.id}`}
                    color="primary"
                    size="small"
                    sx={{ fontWeight: 700 }}
                  />
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary" }}>
                    <CalendarToday sx={{ fontSize: 15 }} />
                    <Typography variant="body2">
                      {formatDate(order.orderDate)}
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="h6" fontWeight={700} color="primary">
                  Total: ${Number(order.totalAmount).toFixed(2)}
                </Typography>
              </Box>

              {/* Customer & Shipping Address Box */}
              <Paper
                variant="outlined"
                sx={{ p: 2, mb: 2, borderRadius: 2, bgcolor: "#FAF7F2" }}
              >
                <Stack spacing={1}>
                  {isAdmin && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                      <Person fontSize="small" color="primary" />
                      <Typography variant="body2" fontWeight={700}>
                        Customer:
                      </Typography>
                      <Typography variant="body2">
                        {order.user?.fullName || "Unknown Customer"}
                        {order.user?.email ? ` (${order.user.email})` : ""}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                    <LocalShipping fontSize="small" color="primary" sx={{ mt: 0.2 }} />
                    <Box>
                      <Typography variant="body2" fontWeight={700} component="span">
                        Shipping Address:{" "}
                      </Typography>
                      <Typography variant="body2" component="span" color="text.secondary">
                        {order.shippingAddress || "Not provided"}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Paper>

              <Divider sx={{ mb: 2 }} />

              {/* Order Items */}
              <Stack spacing={1.2}>
                {(order.items || []).map((item) => (
                  <Box
                    key={item.id}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 1,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                      <Typography
                        variant="body1"
                        fontWeight={600}
                        color={item.product ? "text.primary" : "text.secondary"}
                        fontStyle={item.product ? "normal" : "italic"}
                      >
                        {item.product?.name || "Deleted Product"}
                      </Typography>
                      {item.size && (
                        <Chip label={`Size ${item.size}`} size="small" variant="outlined" />
                      )}
                      <Typography variant="body2" color="text.secondary">
                        × {item.quantity}
                      </Typography>
                    </Box>

                    <Typography variant="body2" fontWeight={600}>
                      ${(Number(item.unitPrice) * Number(item.quantity)).toFixed(2)}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Container>
  );
}