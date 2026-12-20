import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Button,
  TextField,
  InputAdornment,
  CircularProgress,
  Alert,
  Divider,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750">
      <rect width="100%" height="100%" fill="#2B221E"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
        fill="#E8E0D5" font-family="Georgia, serif" font-size="22" letter-spacing="4">
        LEATHER ATELIER
      </text>
    </svg>`
  );

function getTotalStock(product) {
  if (product.category === "BAG") {
    return product.stock ?? 0;
  }
  return (
    (product.stockS ?? 0) +
    (product.stockM ?? 0) +
    (product.stockL ?? 0) +
    (product.stockXL ?? 0)
  );
}

export default function ProductsPage() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");
        setProducts(response.data);
      } catch (err) {
        console.error("Error loading products:", err);
        setError("Could not load products. Please check if backend is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((item) => {
    const matchesCategory =
      categoryFilter === "ALL" ||
      (item.category || "JACKET").toUpperCase() === categoryFilter;
    const text = search.toLowerCase();
    const matchesSearch =
      item.name?.toLowerCase().includes(text) ||
      item.leatherType?.toLowerCase().includes(text) ||
      item.color?.toLowerCase().includes(text) ||
      item.category?.toLowerCase().includes(text);
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Editorial Hero Banner */}
      <Box
        sx={{
          bgcolor: "#1E1916",
          color: "#F7F4EF",
          py: { xs: 5, md: 7 },
          borderBottom: "1px solid #3A302B",
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 640 }}>
            <Typography
              variant="overline"
              sx={{
                color: "#C89D7C",
                letterSpacing: "0.24em",
                fontWeight: 600,
                display: "block",
                mb: 1,
              }}
            >
              ISTANBUL WORKSHOP · EST. 2026
            </Typography>
            <Typography
              variant="h3"
              sx={{
                fontSize: { xs: "2rem", sm: "2.75rem" },
                lineHeight: 1.15,
                mb: 2,
                color: "#F7F4EF",
              }}
            >
              Handcrafted Leather Goods, Built to Age With You.
            </Typography>
            <Box sx={{ width: 56, height: 2, bgcolor: "#9A5B37", mb: 2 }} />
            <Typography variant="body1" sx={{ color: "#C5BBB1", lineHeight: 1.7 }}>
              Small-batch genuine lambskin jackets and vegetable-tanned leather bags,
              cut and stitched by hand with timeless silhouettes.
            </Typography>
          </Box>
        </Container>
      </Box>

      {/* Filter & Search Bar */}
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "stretch", md: "center" },
            gap: 2.5,
            mb: 3,
          }}
        >
          {/* Category Filter Tabs */}
          <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            {[
              { key: "ALL", label: `All Pieces (${products.length})` },
              {
                key: "JACKET",
                label: `Jackets (${products.filter((p) => (p.category || "JACKET") === "JACKET").length})`,
              },
              {
                key: "BAG",
                label: `Bags (${products.filter((p) => p.category === "BAG").length})`,
              },
            ].map((tabItem) => {
              const active = categoryFilter === tabItem.key;
              return (
                <Box
                  key={tabItem.key}
                  onClick={() => setCategoryFilter(tabItem.key)}
                  sx={{
                    cursor: "pointer",
                    pb: 0.8,
                    borderBottom: active
                      ? "2px solid #9A5B37"
                      : "2px solid transparent",
                    color: active ? "#1E1916" : "#7A7068",
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.82rem",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    transition: "all 0.2s",
                    "&:hover": { color: "#1E1916" },
                  }}
                >
                  {tabItem.label}
                </Box>
              );
            })}
          </Box>

          {/* Minimalist Search Input */}
          <TextField
            size="small"
            placeholder="Search by leather, color, name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: { xs: "100%", md: 280 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" sx={{ color: "#7A7068" }} />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Divider sx={{ mb: 4 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {!error && filteredProducts.length === 0 ? (
          <Alert severity="info">No pieces match your current filter.</Alert>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              columnGap: 3.5,
              rowGap: 5,
            }}
          >
            {filteredProducts.map((product) => {
              const totalStock = getTotalStock(product);
              const isOutOfStock = totalStock <= 0;
              const isLowStock = totalStock > 0 && totalStock < 3;
              const isBag = product.category === "BAG";

              const subtitleParts = [
                isBag ? "Bag" : "Jacket",
                product.leatherType,
                product.color,
              ].filter(Boolean);

              return (
                <Box
                  key={product.id}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #E8E0D5",
                    transition: "border-color 0.25s",
                    "&:hover": {
                      borderColor: "#B7A696",
                    },
                    "&:hover .product-img": {
                      transform: "scale(1.04)",
                    },
                  }}
                >
                  {/* Image Container with Hover Zoom & Subtle Corner Badge */}
                  <Box
                    onClick={() => navigate(`/products/${product.id}`)}
                    sx={{
                      position: "relative",
                      width: "100%",
                      height: 310,
                      overflow: "hidden",
                      bgcolor: "#2B221E",
                      cursor: "pointer",
                    }}
                  >
                    <Box
                      component="img"
                      className="product-img"
                      src={product.imageUrl || FALLBACK_IMAGE}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform 0.45s ease",
                      }}
                    />

                    {(isOutOfStock || isLowStock) && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 14,
                          left: 14,
                          bgcolor: isOutOfStock ? "#1E1916" : "#9A5B37",
                          color: "#F7F4EF",
                          px: 1.4,
                          py: 0.5,
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          letterSpacing: "0.12em",
                          textTransform: "uppercase",
                        }}
                      >
                        {isOutOfStock ? "Sold Out" : `Only ${totalStock} Left`}
                      </Box>
                    )}
                  </Box>

                  {/* Minimalist Editorial Details */}
                  <Box
                    sx={{
                      p: 2.5,
                      display: "flex",
                      flexDirection: "column",
                      flexGrow: 1,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#8A7E74",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        mb: 0.6,
                      }}
                    >
                      {subtitleParts.join(" · ")}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      <Typography
                        variant="h6"
                        onClick={() => navigate(`/products/${product.id}`)}
                        sx={{
                          fontSize: "1.15rem",
                          cursor: "pointer",
                          "&:hover": { color: "#9A5B37" },
                        }}
                      >
                        {product.name}
                      </Typography>
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 700, color: "#1E1916", whiteSpace: "nowrap" }}
                      >
                        ${Number(product.price).toFixed(2)}
                      </Typography>
                    </Box>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 2.5,
                        flexGrow: 1,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        lineHeight: 1.6,
                      }}
                    >
                      {product.description}
                    </Typography>

                    {isAdmin ? (
                      <Button
                        variant="outlined"
                        color="primary"
                        fullWidth
                        onClick={() => navigate(`/products/${product.id}`)}
                      >
                        View Piece & Questions
                      </Button>
                    ) : (
                      <Button
                        variant={isOutOfStock ? "outlined" : "contained"}
                        color="primary"
                        fullWidth
                        onClick={() => navigate(`/products/${product.id}`)}
                      >
                        {isOutOfStock ? "Sold Out · Ask Atelier" : "Explore & Purchase"}
                      </Button>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </Container>
    </Box>
  );
}