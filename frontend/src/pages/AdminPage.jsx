import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Typography,
  Paper,
  Tabs,
  Tab,
  Box,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  Chip,
  Badge,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
} from "@mui/material";
import {
  AdminPanelSettings,
  AddBox,
  Inventory,
  QuestionAnswer,
  ReceiptLong,
  Save,
  Send,
  Close,
  WarningAmber,
  Person,
  LocalShipping,
  CalendarToday,
  Checkroom,
  ShoppingBag,
  CloudUpload,
  Delete,
} from "@mui/icons-material";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const FALLBACK_THUMB =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">
      <rect width="100%" height="100%" fill="#5D4037"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
        fill="#FAF7F2" font-family="Arial, sans-serif" font-size="14" font-weight="bold">
        NO IMG
      </text>
    </svg>`
  );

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

export default function AdminPage() {
  const { firebaseUser, isAdmin } = useAuth();

  const [tab, setTab] = useState(0);
  const [products, setProducts] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [form, setForm] = useState({
    name: "",
    category: "JACKET",
    price: "",
    stock: "0",
    stockS: "0",
    stockM: "0",
    stockL: "0",
    stockXL: "0",
    leatherType: "",
    color: "",
    description: "",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [creating, setCreating] = useState(false);

  const [stockEdits, setStockEdits] = useState({});
  const [editImageFiles, setEditImageFiles] = useState({});
  const [editImagePreviews, setEditImagePreviews] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const [answerEdits, setAnswerEdits] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAdminData = async () => {
    try {
      const [productsRes, questionsRes, ordersRes] = await Promise.all([
        api.get("/products"),
        api.get("/questions/unanswered"),
        api.get("/orders"),
      ]);

      setProducts(productsRes.data);
      setQuestions(questionsRes.data);
      setOrders(ordersRes.data);

      const initialStocks = {};
      productsRes.data.forEach((p) => {
        initialStocks[p.id] = {
          stock: p.stock ?? 0,
          stockS: p.stockS ?? 0,
          stockM: p.stockM ?? 0,
          stockL: p.stockL ?? 0,
          stockXL: p.stockXL ?? 0,
        };
      });
      setStockEdits(initialStocks);
    } catch (err) {
      console.error("Failed to load admin data:", err);
      setMessage({
        type: "error",
        text: "Could not load admin data. Make sure you have ADMIN role.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (firebaseUser && isAdmin) {
      fetchAdminData();
    } else {
      setLoading(false);
    }
  }, [firebaseUser, isAdmin]);

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage({ type: "error", text: "Please choose an image file (JPG, PNG, WEBP)." });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage({ type: "error", text: "Image size must be under 10 MB." });
      return;
    }

    setMessage({ type: "", text: "" });
    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
    e.target.value = "";
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setImagePreview("");
  };

  const handleEditImageSelect = (productId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage({ type: "error", text: "Please choose an image file (JPG, PNG, WEBP)." });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage({ type: "error", text: "Image size must be under 10 MB." });
      return;
    }

    setMessage({ type: "", text: "" });
    setEditImageFiles((prev) => ({ ...prev, [productId]: file }));
    setEditImagePreviews((prev) => ({
      ...prev,
      [productId]: URL.createObjectURL(file),
    }));
    e.target.value = "";
  };

  const handleStockInputChange = (productId, field, value) => {
    setStockEdits((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || { stock: 0, stockS: 0, stockM: 0, stockL: 0, stockXL: 0 }),
        [field]: value,
      },
    }));
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setCreating(true);

    const isBag = form.category === "BAG";

    try {
      let uploadedImageUrl = "";

      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        const uploadRes = await api.post("/products/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        uploadedImageUrl = uploadRes.data.imageUrl;
      }

      await api.post("/products", {
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
        price: Number(form.price),
        stock: isBag ? Number(form.stock) || 0 : 0,
        stockS: isBag ? 0 : Number(form.stockS) || 0,
        stockM: isBag ? 0 : Number(form.stockM) || 0,
        stockL: isBag ? 0 : Number(form.stockL) || 0,
        stockXL: isBag ? 0 : Number(form.stockXL) || 0,
        leatherType: form.leatherType.trim(),
        color: form.color.trim(),
        imageUrl: uploadedImageUrl,
      });

      setMessage({
        type: "success",
        text: `${isBag ? "Bag" : "Jacket"} added successfully!`,
      });
      setForm({
        name: "",
        category: form.category,
        price: "",
        stock: "0",
        stockS: "0",
        stockM: "0",
        stockL: "0",
        stockXL: "0",
        leatherType: "",
        color: "",
        description: "",
      });
      setSelectedFile(null);
      setImagePreview("");
      fetchAdminData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Could not create product. Check all required fields.";
      setMessage({ type: "error", text: msg });
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateProduct = async (product) => {
    setMessage({ type: "", text: "" });
    const edits = stockEdits[product.id] || {};
    const isBag = product.category === "BAG";

    const payload = isBag
      ? { stock: Number(edits.stock ?? 0) }
      : {
          stockS: Number(edits.stockS ?? 0),
          stockM: Number(edits.stockM ?? 0),
          stockL: Number(edits.stockL ?? 0),
          stockXL: Number(edits.stockXL ?? 0),
        };

    if (Object.values(payload).some((val) => isNaN(val) || val < 0)) {
      setMessage({ type: "error", text: "Stock values must be 0 or greater." });
      return;
    }

    setUpdatingId(product.id);

    try {
      const newImageFile = editImageFiles[product.id];
      if (newImageFile) {
        const formData = new FormData();
        formData.append("file", newImageFile);
        const uploadRes = await api.post("/products/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        await api.patch(`/products/${product.id}/image`, {
          imageUrl: uploadRes.data.imageUrl,
        });
      }

      await api.patch(`/products/${product.id}/stock`, payload);

      setEditImageFiles((prev) => {
        const updated = { ...prev };
        delete updated[product.id];
        return updated;
      });
      setEditImagePreviews((prev) => {
        const updated = { ...prev };
        delete updated[product.id];
        return updated;
      });

      setMessage({
        type: "success",
        text: newImageFile
          ? `Stock and photo updated for "${product.name}".`
          : `Stock updated for "${product.name}".`,
      });
      fetchAdminData();
    } catch (err) {
      console.error("Update error:", err);
      const errMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Could not update product.";
      setMessage({ type: "error", text: errMsg });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setMessage({ type: "", text: "" });

    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setMessage({
        type: "success",
        text: `"${deleteTarget.name}" has been permanently deleted.`,
      });
      setDeleteTarget(null);
      fetchAdminData();
    } catch (err) {
      console.error("Delete error:", err);
      const errMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Could not delete product.";
      setMessage({ type: "error", text: errMsg });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleAnswerQuestion = async (questionId) => {
    setMessage({ type: "", text: "" });
    const answerText = (answerEdits[questionId] || "").trim();

    if (!answerText) {
      setMessage({ type: "error", text: "Please write an answer first." });
      return;
    }

    try {
      await api.put(`/questions/${questionId}/answer`, { answerText });
      setMessage({ type: "success", text: "Answer sent to customer!" });
      setAnswerEdits((prev) => ({ ...prev, [questionId]: "" }));
      fetchAdminData();
    } catch (err) {
      console.error("Answer error:", err);
      setMessage({ type: "error", text: "Could not send answer." });
    }
  };

  if (!firebaseUser || !isAdmin) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Access Denied. Only ADMIN users can open this page.
        </Alert>
        <Button variant="contained" component={Link} to="/">
          Back to Products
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
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <AdminPanelSettings color="primary" fontSize="large" />
        <Box>
          <Typography
            variant="h4"
            fontWeight={700}
            color="primary"
            sx={{ fontSize: { xs: "1.6rem", sm: "2.125rem" } }}
          >
            Admin Panel
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage leather jackets & bags, inventory, customer orders, and questions
          </Typography>
        </Box>
      </Box>

      {message.text && (
        <Alert
          severity={message.type}
          sx={{ mb: 3 }}
          onClose={() => setMessage({ type: "", text: "" })}
        >
          {message.text}
        </Alert>
      )}

      <Paper elevation={2} sx={{ borderRadius: 2, overflow: "hidden" }}>
        <Tabs
          value={tab}
          onChange={(_, newValue) => {
            setTab(newValue);
            setMessage({ type: "", text: "" });
          }}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "#FAF7F2" }}
        >
          <Tab icon={<AddBox />} iconPosition="start" label="Add Product" />
          <Tab
            icon={<Inventory />}
            iconPosition="start"
            label={`Stock (${products.length})`}
          />
          <Tab
            icon={
              <Badge badgeContent={questions.length} color="error">
                <QuestionAnswer />
              </Badge>
            }
            iconPosition="start"
            label="Questions"
          />
          <Tab
            icon={<ReceiptLong />}
            iconPosition="start"
            label={`Orders (${orders.length})`}
          />
        </Tabs>

        <Box sx={{ p: { xs: 2, md: 4 } }}>
          {/* TAB 0: ADD PRODUCT */}
          {tab === 0 && (
            <Box component="form" onSubmit={handleCreateProduct} maxWidth="md">
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Create New Leather Item
              </Typography>

              <Box sx={{ mt: 2, mb: 2.5 }}>
                <Typography variant="subtitle2" fontWeight={700} color="primary" sx={{ mb: 1 }}>
                  Product Category
                </Typography>
                <ToggleButtonGroup
                  value={form.category}
                  exclusive
                  color="primary"
                  onChange={(_, newCat) => {
                    if (newCat) setForm({ ...form, category: newCat });
                  }}
                >
                  <ToggleButton value="JACKET" sx={{ px: 3, fontWeight: 600 }}>
                    <Checkroom sx={{ mr: 1 }} fontSize="small" />
                    Jacket (Mont)
                  </ToggleButton>
                  <ToggleButton value="BAG" sx={{ px: 3, fontWeight: 600 }}>
                    <ShoppingBag sx={{ mr: 1 }} fontSize="small" />
                    Bag (Çanta)
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <TextField
                  label="Product Name"
                  name="name"
                  required
                  fullWidth
                  value={form.name}
                  onChange={handleFormChange}
                />
                <TextField
                  label="Price ($)"
                  name="price"
                  type="number"
                  required
                  fullWidth
                  inputProps={{ min: 0.01, step: "0.01" }}
                  value={form.price}
                  onChange={handleFormChange}
                />
                <TextField
                  label="Leather Type (e.g. Lambskin)"
                  name="leatherType"
                  fullWidth
                  value={form.leatherType}
                  onChange={handleFormChange}
                />
                <TextField
                  label="Color (e.g. Dark Brown)"
                  name="color"
                  fullWidth
                  value={form.color}
                  onChange={handleFormChange}
                />
              </Box>

              {/* Local Photo Upload & Preview */}
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" fontWeight={700} color="primary" sx={{ mb: 1 }}>
                  Product Photo
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<CloudUpload />}
                  >
                    {selectedFile ? "Change Photo" : "Choose Photo from Computer"}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleFileChange}
                    />
                  </Button>

                  {selectedFile && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {selectedFile.name}
                      </Typography>
                      <Tooltip title="Remove selected photo">
                        <IconButton size="small" color="error" onClick={handleClearFile}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}
                </Box>

                {imagePreview && (
                  <Box
                    sx={{
                      mt: 2,
                      width: 220,
                      height: 150,
                      borderRadius: 2,
                      overflow: "hidden",
                      border: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <Box
                      component="img"
                      src={imagePreview}
                      alt="Preview"
                      sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </Box>
                )}
              </Box>

              {form.category === "BAG" ? (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle2" fontWeight={700} color="primary" sx={{ mb: 1.5 }}>
                    Bag Stock (One Size)
                  </Typography>
                  <TextField
                    label="Available Stock"
                    name="stock"
                    type="number"
                    required
                    inputProps={{ min: 0 }}
                    sx={{ width: { xs: "100%", sm: 220 } }}
                    value={form.stock}
                    onChange={handleFormChange}
                  />
                </Box>
              ) : (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle2" fontWeight={700} color="primary" sx={{ mb: 1.5 }}>
                    Stock per Size
                  </Typography>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
                      gap: 2,
                    }}
                  >
                    <TextField
                      label="Size S"
                      name="stockS"
                      type="number"
                      required
                      inputProps={{ min: 0 }}
                      value={form.stockS}
                      onChange={handleFormChange}
                    />
                    <TextField
                      label="Size M"
                      name="stockM"
                      type="number"
                      required
                      inputProps={{ min: 0 }}
                      value={form.stockM}
                      onChange={handleFormChange}
                    />
                    <TextField
                      label="Size L"
                      name="stockL"
                      type="number"
                      required
                      inputProps={{ min: 0 }}
                      value={form.stockL}
                      onChange={handleFormChange}
                    />
                    <TextField
                      label="Size XL"
                      name="stockXL"
                      type="number"
                      required
                      inputProps={{ min: 0 }}
                      value={form.stockXL}
                      onChange={handleFormChange}
                    />
                  </Box>
                </Box>
              )}

              <TextField
                label="Description"
                name="description"
                fullWidth
                multiline
                rows={3}
                sx={{ mt: 2.5 }}
                value={form.description}
                onChange={handleFormChange}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<AddBox />}
                disabled={creating}
                sx={{ mt: 3, width: { xs: "100%", sm: "auto" } }}
              >
                {creating
                  ? "Uploading & Saving..."
                  : form.category === "BAG"
                  ? "Add Leather Bag"
                  : "Add Leather Jacket"}
              </Button>
            </Box>
          )}

          {/* TAB 1: MANAGE STOCK, PHOTO & DELETE */}
          {tab === 1 && (
            <>
              {products.length === 0 ? (
                <Alert severity="info">No products in database yet.</Alert>
              ) : (
                <>
                  {/* Desktop Table */}
                  <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell><strong>Photo</strong></TableCell>
                          <TableCell><strong>Product</strong></TableCell>
                          <TableCell><strong>Type</strong></TableCell>
                          <TableCell align="right"><strong>Price</strong></TableCell>
                          <TableCell align="center"><strong>S</strong></TableCell>
                          <TableCell align="center"><strong>M</strong></TableCell>
                          <TableCell align="center"><strong>L</strong></TableCell>
                          <TableCell align="center"><strong>XL</strong></TableCell>
                          <TableCell align="center"><strong>Total</strong></TableCell>
                          <TableCell align="right"><strong>Actions</strong></TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {products.map((product) => {
                          const isBag = product.category === "BAG";
                          const edits = stockEdits[product.id] || {
                            stock: 0,
                            stockS: 0,
                            stockM: 0,
                            stockL: 0,
                            stockXL: 0,
                          };
                          const total = isBag
                            ? Number(edits.stock) || 0
                            : (Number(edits.stockS) || 0) +
                              (Number(edits.stockM) || 0) +
                              (Number(edits.stockL) || 0) +
                              (Number(edits.stockXL) || 0);
                          const hasNewPhoto = Boolean(editImageFiles[product.id]);
                          const previewSrc =
                            editImagePreviews[product.id] ||
                            product.imageUrl ||
                            FALLBACK_THUMB;

                          return (
                            <TableRow key={product.id}>
                              <TableCell>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                  <Box
                                    component="img"
                                    src={previewSrc}
                                    alt={product.name}
                                    onError={(e) => {
                                      e.currentTarget.src = FALLBACK_THUMB;
                                    }}
                                    sx={{
                                      width: 48,
                                      height: 48,
                                      borderRadius: 1,
                                      objectFit: "cover",
                                      bgcolor: "#5D4037",
                                      border: hasNewPhoto
                                        ? "2px solid #ed6c02"
                                        : "1px solid rgba(0,0,0,0.12)",
                                    }}
                                  />
                                  <Tooltip title="Upload / Change Photo">
                                    <IconButton
                                      component="label"
                                      size="small"
                                      color={hasNewPhoto ? "warning" : "primary"}
                                      sx={{ border: "1px solid", borderColor: "divider" }}
                                    >
                                      <CloudUpload fontSize="small" />
                                      <input
                                        type="file"
                                        accept="image/*"
                                        hidden
                                        onChange={(e) =>
                                          handleEditImageSelect(product.id, e)
                                        }
                                      />
                                    </IconButton>
                                  </Tooltip>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Typography fontWeight={600}>
                                  #{product.id} {product.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {product.leatherType || "-"} / {product.color || "-"}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={isBag ? "Bag" : "Jacket"}
                                  size="small"
                                  color={isBag ? "secondary" : "primary"}
                                  variant="outlined"
                                />
                              </TableCell>
                              <TableCell align="right">
                                ${Number(product.price).toFixed(2)}
                              </TableCell>

                              {isBag ? (
                                <TableCell colSpan={4} align="center">
                                  <TextField
                                    label="One Size Stock"
                                    type="number"
                                    size="small"
                                    inputProps={{ min: 0 }}
                                    sx={{ width: 150 }}
                                    value={edits.stock}
                                    onChange={(e) =>
                                      handleStockInputChange(product.id, "stock", e.target.value)
                                    }
                                  />
                                </TableCell>
                              ) : (
                                ["stockS", "stockM", "stockL", "stockXL"].map((field) => (
                                  <TableCell align="center" key={field}>
                                    <TextField
                                      type="number"
                                      size="small"
                                      inputProps={{ min: 0 }}
                                      sx={{ width: 60 }}
                                      value={edits[field]}
                                      onChange={(e) =>
                                        handleStockInputChange(product.id, field, e.target.value)
                                      }
                                    />
                                  </TableCell>
                                ))
                              )}

                              <TableCell align="center">
                                <Chip
                                  label={total}
                                  size="small"
                                  color={total === 0 ? "error" : total < 3 ? "warning" : "default"}
                                />
                              </TableCell>
                              <TableCell align="right">
                                <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                                  <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<Save />}
                                    disabled={updatingId === product.id}
                                    onClick={() => handleUpdateProduct(product)}
                                  >
                                    {updatingId === product.id ? "Saving..." : "Update"}
                                  </Button>
                                  <Tooltip title="Delete Product">
                                    <IconButton
                                      color="error"
                                      size="small"
                                      onClick={() => setDeleteTarget(product)}
                                      sx={{ border: "1px solid", borderColor: "error.light" }}
                                    >
                                      <Close fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                </Box>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  {/* Mobile Cards */}
                  <Stack spacing={2} sx={{ display: { xs: "flex", md: "none" } }}>
                    {products.map((product) => {
                      const isBag = product.category === "BAG";
                      const edits = stockEdits[product.id] || {
                        stock: 0,
                        stockS: 0,
                        stockM: 0,
                        stockL: 0,
                        stockXL: 0,
                      };
                      const hasNewPhoto = Boolean(editImageFiles[product.id]);
                      const previewSrc =
                        editImagePreviews[product.id] ||
                        product.imageUrl ||
                        FALLBACK_THUMB;

                      return (
                        <Paper
                          key={product.id}
                          variant="outlined"
                          sx={{ p: 2, borderRadius: 2, bgcolor: "#FAF7F2" }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              gap: 1.5,
                              mb: 1.5,
                            }}
                          >
                            <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                              <Box
                                component="img"
                                src={previewSrc}
                                alt={product.name}
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_THUMB;
                                }}
                                sx={{
                                  width: 56,
                                  height: 56,
                                  borderRadius: 1.5,
                                  objectFit: "cover",
                                  bgcolor: "#5D4037",
                                  border: hasNewPhoto
                                    ? "2px solid #ed6c02"
                                    : "1px solid rgba(0,0,0,0.12)",
                                }}
                              />
                              <Box>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.3 }}>
                                  <Typography fontWeight={700}>
                                    #{product.id} {product.name}
                                  </Typography>
                                  <Chip
                                    label={isBag ? "Bag" : "Jacket"}
                                    size="small"
                                    variant="outlined"
                                    color={isBag ? "secondary" : "primary"}
                                  />
                                </Box>
                                <Typography fontWeight={700} color="primary" variant="body2">
                                  ${Number(product.price).toFixed(2)}
                                </Typography>
                              </Box>
                            </Box>
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => setDeleteTarget(product)}
                              sx={{ border: "1px solid", borderColor: "error.light" }}
                            >
                              <Close fontSize="small" />
                            </IconButton>
                          </Box>

                          <Button
                            variant="outlined"
                            size="small"
                            component="label"
                            fullWidth
                            startIcon={<CloudUpload />}
                            color={hasNewPhoto ? "warning" : "primary"}
                            sx={{ mb: 2, bgcolor: "white" }}
                          >
                            {hasNewPhoto ? "New Photo Selected (Press Update)" : "Add / Change Photo"}
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => handleEditImageSelect(product.id, e)}
                            />
                          </Button>

                          {isBag ? (
                            <TextField
                              label="Bag Stock (One Size)"
                              type="number"
                              size="small"
                              fullWidth
                              inputProps={{ min: 0 }}
                              sx={{ bgcolor: "white", mb: 2 }}
                              value={edits.stock}
                              onChange={(e) =>
                                handleStockInputChange(product.id, "stock", e.target.value)
                              }
                            />
                          ) : (
                            <Box
                              sx={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 1.5,
                                mb: 2,
                              }}
                            >
                              {[
                                { key: "stockS", label: "Size S" },
                                { key: "stockM", label: "Size M" },
                                { key: "stockL", label: "Size L" },
                                { key: "stockXL", label: "Size XL" },
                              ].map((item) => (
                                <TextField
                                  key={item.key}
                                  label={item.label}
                                  type="number"
                                  size="small"
                                  inputProps={{ min: 0 }}
                                  sx={{ bgcolor: "white" }}
                                  value={edits[item.key]}
                                  onChange={(e) =>
                                    handleStockInputChange(product.id, item.key, e.target.value)
                                  }
                                />
                              ))}
                            </Box>
                          )}

                          <Button
                            variant="contained"
                            fullWidth
                            startIcon={<Save />}
                            disabled={updatingId === product.id}
                            onClick={() => handleUpdateProduct(product)}
                          >
                            {updatingId === product.id ? "Saving..." : "Update Product"}
                          </Button>
                        </Paper>
                      );
                    })}
                  </Stack>
                </>
              )}
            </>
          )}

          {/* TAB 2: UNANSWERED QUESTIONS */}
          {tab === 2 && (
            <>
              {questions.length === 0 ? (
                <Alert severity="success">
                  All customer questions have been answered!
                </Alert>
              ) : (
                <Stack spacing={2.5}>
                  {questions.map((q) => (
                    <Paper
                      key={q.id}
                      variant="outlined"
                      sx={{ p: 2, borderRadius: 2, bgcolor: "#FAF7F2" }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: 1,
                          mb: 1,
                        }}
                      >
                        <Chip
                          label={`Product: ${q.product?.name || `#${q.id}`}`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                        <Typography variant="caption" color="text.secondary">
                          Asked by: {q.user?.fullName || "Customer"}
                        </Typography>
                      </Box>

                      <Typography variant="body1" fontWeight={600} sx={{ mb: 2 }}>
                        "{q.questionText}"
                      </Typography>

                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "column", sm: "row" },
                          gap: 1.5,
                          alignItems: { xs: "stretch", sm: "flex-start" },
                        }}
                      >
                        <TextField
                          label="Write your reply..."
                          size="small"
                          fullWidth
                          multiline
                          rows={2}
                          sx={{ bgcolor: "white" }}
                          value={answerEdits[q.id] || ""}
                          onChange={(e) =>
                            setAnswerEdits({
                              ...answerEdits,
                              [q.id]: e.target.value,
                            })
                          }
                        />
                        <Button
                          variant="contained"
                          endIcon={<Send />}
                          onClick={() => handleAnswerQuestion(q.id)}
                          sx={{ height: 40, flexShrink: 0 }}
                        >
                          Reply
                        </Button>
                      </Box>
                    </Paper>
                  ))}
                </Stack>
              )}
            </>
          )}

          {/* TAB 3: ALL CUSTOMER ORDERS WITH SHIPPING ADDRESS */}
          {tab === 3 && (
            <>
              {orders.length === 0 ? (
                <Alert severity="info">No customer orders placed yet.</Alert>
              ) : (
                <Stack spacing={2.5}>
                  {orders.map((order) => (
                    <Paper
                      key={order.id}
                      variant="outlined"
                      sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2, bgcolor: "#FAF7F2" }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "column", sm: "row" },
                          justifyContent: "space-between",
                          alignItems: { xs: "flex-start", sm: "center" },
                          gap: 1,
                          mb: 1.5,
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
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

                      <Paper
                        variant="outlined"
                        sx={{ p: 1.5, mb: 2, borderRadius: 1.5, bgcolor: "white" }}
                      >
                        <Stack spacing={1}>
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

                      <Divider sx={{ mb: 1.5 }} />

                      <Stack spacing={1}>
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
                                variant="body2"
                                fontWeight={600}
                                color={item.product ? "text.primary" : "text.secondary"}
                                fontStyle={item.product ? "normal" : "italic"}
                              >
                                {item.product?.name || "Deleted Product"}
                              </Typography>
                              {item.size && (
                                <Chip
                                  label={item.size === "One Size" ? "One Size" : `Size ${item.size}`}
                                  size="small"
                                  variant="outlined"
                                />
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
            </>
          )}
        </Box>
      </Paper>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, color: "error.main" }}>
          <WarningAmber color="error" />
          Remove Product
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently remove{" "}
            <strong>{deleteTarget?.name}</strong> from the database? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Yes, Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}