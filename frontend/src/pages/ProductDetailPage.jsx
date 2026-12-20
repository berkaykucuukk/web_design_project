import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  Button,
  Chip,
  Paper,
  Divider,
  TextField,
  Alert,
  CircularProgress,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  ArrowBack,
  QuestionAnswer,
  Send,
  LocalShipping,
  CreditCard,
  Lock,
  AdminPanelSettings,
  ExpandMore,
} from "@mui/icons-material";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const SIZES = ["S", "M", "L", "XL"];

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

function getSizeStock(product, size) {
  if (!product) return 0;
  if (product.category === "BAG") return product.stock ?? 0;
  const map = {
    S: product.stockS ?? 0,
    M: product.stockM ?? 0,
    L: product.stockL ?? 0,
    XL: product.stockXL ?? 0,
  };
  return map[size] ?? 0;
}

function getTotalStock(product) {
  if (!product) return 0;
  if (product.category === "BAG") return product.stock ?? 0;
  return (
    (product.stockS ?? 0) +
    (product.stockM ?? 0) +
    (product.stockL ?? 0) +
    (product.stockXL ?? 0)
  );
}

function formatCardNumber(value) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { firebaseUser, dbUser, isAdmin } = useAuth();

  const [product, setProduct] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [size, setSize] = useState("M");
  const [quantity, setQuantity] = useState(1);

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [phone, setPhone] = useState("");

  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const [orderLoading, setOrderLoading] = useState(false);
  const [orderMessage, setOrderMessage] = useState({ type: "", text: "" });

  const [questionText, setQuestionText] = useState("");
  const [questionLoading, setQuestionLoading] = useState(false);
  const [questionMessage, setQuestionMessage] = useState({ type: "", text: "" });

  const fetchDetails = async () => {
    try {
      const [productRes, questionsRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/questions/product/${id}`),
      ]);
      const loadedProduct = productRes.data;
      setProduct(loadedProduct);
      setQuestions(questionsRes.data);

      if (loadedProduct.category !== "BAG") {
        const firstAvailable = SIZES.find((s) => getSizeStock(loadedProduct, s) > 0);
        if (firstAvailable) {
          setSize((prev) =>
            getSizeStock(loadedProduct, prev) > 0 ? prev : firstAvailable
          );
        }
      }
    } catch (err) {
      console.error("Error loading product details:", err);
      setError("Could not load product details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleSizeChange = (_, newSize) => {
    if (!newSize || !product) return;
    setSize(newSize);
    const maxForSize = getSizeStock(product, newSize);
    setQuantity((prev) => Math.max(1, Math.min(prev, maxForSize || 1)));
  };

  const handleCompletePurchase = async (e) => {
    e.preventDefault();
    if (!firebaseUser || !dbUser) {
      navigate("/login");
      return;
    }

    setOrderMessage({ type: "", text: "" });

    const isBag = product.category === "BAG";
    const availableStock = getSizeStock(product, size);
    if (availableStock < quantity) {
      setOrderMessage({
        type: "error",
        text: isBag
          ? "Not enough stock available for this bag."
          : `Selected size (${size}) does not have enough stock.`,
      });
      return;
    }

    if (!address.trim() || !city.trim() || !postalCode.trim() || !phone.trim()) {
      setOrderMessage({
        type: "error",
        text: "Please fill in all delivery address fields.",
      });
      return;
    }

    const rawCard = cardNumber.replace(/\s/g, "");
    if (!cardName.trim() || rawCard.length !== 16) {
      setOrderMessage({
        type: "error",
        text: "Please enter the cardholder name and a valid 16-digit card number.",
      });
      return;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      setOrderMessage({
        type: "error",
        text: "Please enter a valid expiry date in MM/YY format.",
      });
      return;
    }

    if (!/^\d{3,4}$/.test(cvv)) {
      setOrderMessage({
        type: "error",
        text: "Please enter a valid 3 or 4 digit CVV.",
      });
      return;
    }

    setOrderLoading(true);

    const fullShippingAddress = `${address.trim()}, ${city.trim()} ${postalCode.trim()} | Phone: ${phone.trim()}`;

    try {
      await api.post("/orders", {
        userId: dbUser.id,
        shippingAddress: fullShippingAddress,
        items: [
          {
            productId: Number(id),
            quantity: Number(quantity),
            size: isBag ? "One Size" : size,
          },
        ],
      });

      setOrderMessage({
        type: "success",
        text: isBag
          ? `Payment approved! Your order (${product.name} ×${quantity}) will be shipped to ${city}.`
          : `Payment approved! Your order (${product.name}, Size ${size} ×${quantity}) will be shipped to ${city}.`,
      });

      setQuantity(1);
      setCardNumber("");
      setExpiry("");
      setCvv("");
      fetchDetails();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Could not complete order. Please check available stock.";
      setOrderMessage({ type: "error", text: msg });
    } finally {
      setOrderLoading(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!firebaseUser || !dbUser) {
      navigate("/login");
      return;
    }
    if (!questionText.trim()) return;

    setQuestionMessage({ type: "", text: "" });
    setQuestionLoading(true);

    try {
      await api.post("/questions", {
        productId: Number(id),
        userId: dbUser.id,
        questionText: questionText.trim(),
      });
      setQuestionText("");
      setQuestionMessage({
        type: "success",
        text: "Your question has been sent to the atelier.",
      });
      fetchDetails();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Could not send question. Please try again.";
      setQuestionMessage({ type: "error", text: msg });
    } finally {
      setQuestionLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !product) {
    return (
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || "Product not found."}
        </Alert>
        <Button startIcon={<ArrowBack />} component={Link} to="/">
          Back to Collection
        </Button>
      </Container>
    );
  }

  const isBag = product.category === "BAG";
  const totalStock = getTotalStock(product);
  const isOutOfStock = totalStock <= 0;
  const currentAvailableStock = getSizeStock(product, size);
  const isLowStock = currentAvailableStock > 0 && currentAvailableStock < 3;
  const totalPrice = (Number(product.price) * Number(quantity)).toFixed(2);

  const metaParts = [
    isBag ? "Leather Bag" : "Leather Jacket",
    product.leatherType,
    product.color,
  ].filter(Boolean);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Button
        startIcon={<ArrowBack />}
        component={Link}
        to="/"
        sx={{ mb: 3, px: 0, "&:hover": { bgcolor: "transparent", color: "#9A5B37" } }}
      >
        Back to Collection
      </Button>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 4.5 },
          mb: 4,
          border: "1px solid #E2D9CE",
          bgcolor: "#FFFFFF",
        }}
      >
        {isAdmin ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1.15fr" },
              gap: 5,
              alignItems: "center",
            }}
          >
            <Box
              component="img"
              src={product.imageUrl || FALLBACK_IMAGE}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              sx={{
                width: "100%",
                height: { xs: 280, sm: 380, md: 440 },
                objectFit: "cover",
                bgcolor: "#2B221E",
              }}
            />

            <Box>
              <Typography
                variant="overline"
                sx={{ color: "#9A5B37", letterSpacing: "0.18em", fontWeight: 600 }}
              >
                {metaParts.join(" · ")}
              </Typography>

              <Typography variant="h4" sx={{ mt: 0.5, mb: 1.5 }}>
                {product.name}
              </Typography>

              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2.5 }}>
                ${Number(product.price).toFixed(2)}
              </Typography>

              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
                <Chip
                  label={isOutOfStock ? "Sold Out" : `Total Stock: ${totalStock}`}
                  size="small"
                  color={isOutOfStock ? "error" : "primary"}
                />
                {!isBag &&
                  SIZES.map((s) => (
                    <Chip
                      key={s}
                      label={`${s}: ${getSizeStock(product, s)}`}
                      size="small"
                      variant="outlined"
                    />
                  ))}
              </Box>

              <Typography variant="body1" color="text.secondary" sx={{ mb: 3.5, lineHeight: 1.75 }}>
                {product.description || "Handmade genuine leather piece crafted in our Istanbul atelier."}
              </Typography>

              <Button
                variant="outlined"
                startIcon={<AdminPanelSettings />}
                component={Link}
                to="/admin"
              >
                Manage Stock & Questions in Admin Panel
              </Button>
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1.15fr" },
              gap: 5,
              alignItems: "start",
            }}
          >
            {/* Left: Editorial Photo, Specs & Care Guide */}
            <Box>
              <Box
                component="img"
                src={product.imageUrl || FALLBACK_IMAGE}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                sx={{
                  width: "100%",
                  height: { xs: 280, sm: 380, md: 440 },
                  objectFit: "cover",
                  bgcolor: "#2B221E",
                  mb: 2.5,
                }}
              />

              <Typography
                variant="overline"
                sx={{ color: "#9A5B37", letterSpacing: "0.16em", fontWeight: 600 }}
              >
                {metaParts.join(" · ")}
              </Typography>

              <Typography variant="h4" sx={{ mt: 0.3, mb: 1, fontSize: { xs: "1.6rem", md: "2rem" } }}>
                {product.name}
              </Typography>

              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                ${Number(product.price).toFixed(2)}
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75, mb: 3 }}>
                {product.description || "Handmade genuine leather piece crafted in small batches."}
              </Typography>

              {/* Bespoke Leather Care & Craftsmanship Accordion */}
              <Accordion
                elevation={0}
                disableGutters
                sx={{
                  borderTop: "1px solid #E2D9CE",
                  borderBottom: "1px solid #E2D9CE",
                  bgcolor: "transparent",
                  "&::before": { display: "none" },
                }}
              >
                <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 0 }}>
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}
                  >
                    Leather Care & Craftsmanship
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 0, pt: 0, pb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Crafted from natural, ethically sourced hides that develop a rich patina over time.
                    Store away from direct heat, wipe gently with a dry soft cloth, and nourish with
                    neutral leather balm once per season.
                  </Typography>
                </AccordionDetails>
              </Accordion>
            </Box>

            {/* Right: Checkout Form */}
            <Box component="form" onSubmit={handleCompletePurchase}>
              <Typography
                variant="subtitle2"
                sx={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A5B37", mb: 1.5 }}
              >
                {isBag ? "01 · Quantity" : "01 · Size & Quantity"}
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 2,
                  mb: isLowStock ? 1.5 : 3,
                }}
              >
                {!isBag && (
                  <ToggleButtonGroup
                    value={isOutOfStock ? null : size}
                    exclusive
                    onChange={handleSizeChange}
                    size="small"
                    color="primary"
                  >
                    {SIZES.map((s) => {
                      const available = getSizeStock(product, s) > 0;
                      return (
                        <ToggleButton
                          key={s}
                          value={s}
                          disabled={!available}
                          sx={{
                            px: 2.5,
                            fontWeight: 700,
                            textDecoration: available ? "none" : "line-through",
                          }}
                        >
                          {s}
                        </ToggleButton>
                      );
                    })}
                  </ToggleButtonGroup>
                )}

                <TextField
                  label="Quantity"
                  type="number"
                  size="small"
                  value={quantity}
                  onChange={(e) => {
                    const val = Math.max(
                      1,
                      Math.min(currentAvailableStock || 1, Number(e.target.value) || 1)
                    );
                    setQuantity(val);
                  }}
                  inputProps={{ min: 1, max: currentAvailableStock || 1 }}
                  sx={{ width: 120 }}
                  disabled={isOutOfStock || currentAvailableStock <= 0}
                />
              </Box>

              {isLowStock && (
                <Typography
                  variant="caption"
                  sx={{
                    display: "inline-block",
                    mb: 2.5,
                    px: 1.5,
                    py: 0.5,
                    bgcolor: "#9A5B37",
                    color: "#FFFFFF",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  {isBag
                    ? `Only ${currentAvailableStock} left in atelier`
                    : `Only ${currentAvailableStock} left in size ${size}`}
                </Typography>
              )}

              <Divider sx={{ mb: 2.5 }} />

              {/* Delivery Address */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                <LocalShipping fontSize="small" sx={{ color: "#9A5B37" }} />
                <Typography
                  variant="subtitle2"
                  sx={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A5B37" }}
                >
                  02 · Delivery Address
                </Typography>
              </Box>

              <Stack spacing={1.5} sx={{ mb: 3 }}>
                <TextField
                  label="Street Address"
                  placeholder="Neighborhood, Street, Building / Apt"
                  size="small"
                  fullWidth
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={isOutOfStock}
                />
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 1.5,
                  }}
                >
                  <TextField
                    label="City"
                    placeholder="Istanbul"
                    size="small"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={isOutOfStock}
                  />
                  <TextField
                    label="Postal Code"
                    placeholder="34303"
                    size="small"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    disabled={isOutOfStock}
                  />
                </Box>
                <TextField
                  label="Phone Number"
                  placeholder="+90 5XX XXX XX XX"
                  size="small"
                  fullWidth
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={isOutOfStock}
                />
              </Stack>

              <Divider sx={{ mb: 2.5 }} />

              {/* Payment Details */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                <CreditCard fontSize="small" sx={{ color: "#9A5B37" }} />
                <Typography
                  variant="subtitle2"
                  sx={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A5B37" }}
                >
                  03 · Card Payment
                </Typography>
              </Box>

              <Stack spacing={1.5} sx={{ mb: 2.5 }}>
                <TextField
                  label="Cardholder Name"
                  placeholder="BERKAY YILMAZ"
                  size="small"
                  fullWidth
                  required
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  disabled={isOutOfStock}
                />
                <TextField
                  label="Card Number"
                  placeholder="1234 5678 9012 3456"
                  size="small"
                  fullWidth
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  inputProps={{ maxLength: 19 }}
                  disabled={isOutOfStock}
                />
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
                  <TextField
                    label="Expiry Date (MM/YY)"
                    placeholder="12/28"
                    size="small"
                    required
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    inputProps={{ maxLength: 5 }}
                    disabled={isOutOfStock}
                  />
                  <TextField
                    label="CVV"
                    placeholder="123"
                    type="password"
                    size="small"
                    required
                    value={cvv}
                    onChange={(e) =>
                      setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                    inputProps={{ maxLength: 4 }}
                    disabled={isOutOfStock}
                  />
                </Box>
              </Stack>

              {/* Order Summary */}
              <Box
                sx={{
                  p: 2.5,
                  mb: 2.5,
                  bgcolor: "#F7F4EF",
                  border: "1px solid #E2D9CE",
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.8 }}>
                  <Typography variant="body2" color="text.secondary">
                    {product.name}{" "}
                    {!isOutOfStock
                      ? isBag
                        ? `(× ${quantity})`
                        : `(Size ${size} × ${quantity})`
                      : ""}
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    ${totalPrice}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Insured Atelier Shipping
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#9A5B37", fontWeight: 600 }}>
                    Complimentary
                  </Typography>
                </Box>
                <Divider sx={{ my: 1.2 }} />
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    Total
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={700}>
                    ${totalPrice}
                  </Typography>
                </Box>
              </Box>

              {orderMessage.text && (
                <Alert
                  severity={orderMessage.type}
                  sx={{ mb: 2 }}
                  action={
                    orderMessage.type === "success" ? (
                      <Button color="inherit" size="small" component={Link} to="/orders">
                        View Orders
                      </Button>
                    ) : null
                  }
                >
                  {orderMessage.text}
                </Alert>
              )}

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                startIcon={firebaseUser ? <Lock fontSize="small" /> : null}
                disabled={orderLoading || isOutOfStock || currentAvailableStock <= 0}
                sx={{ py: 1.5 }}
              >
                {isOutOfStock
                  ? "Sold Out"
                  : orderLoading
                  ? "Processing Payment..."
                  : firebaseUser
                  ? `Complete Purchase — $${totalPrice}`
                  : "Sign In to Purchase"}
              </Button>
            </Box>
          </Box>
        )}
      </Paper>

      {/* Customer Questions Section */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 4.5 },
          border: "1px solid #E2D9CE",
          bgcolor: "#FFFFFF",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 3 }}>
          <QuestionAnswer sx={{ color: "#9A5B37" }} />
          <Typography variant="h5">
            Questions
          </Typography>
        </Box>

        {!isAdmin &&
          (firebaseUser ? (
            <Box component="form" onSubmit={handleAskQuestion} sx={{ mb: 4 }}>
              <TextField
                label="Ask our craftsmen about sizing, leather texture, or care..."
                fullWidth
                multiline
                rows={2}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                sx={{ mb: 1.5 }}
              />
              {questionMessage.text && (
                <Alert severity={questionMessage.type} sx={{ mb: 1.5 }}>
                  {questionMessage.text}
                </Alert>
              )}
              <Button
                type="submit"
                variant="contained"
                endIcon={<Send />}
                disabled={questionLoading || !questionText.trim()}
              >
                {questionLoading ? "Sending..." : "Submit Question"}
              </Button>
            </Box>
          ) : (
            <Alert severity="info" sx={{ mb: 3 }}>
              Please <Link to="/login">sign in</Link> to ask a question about this piece.
            </Alert>
          ))}

        <Divider sx={{ mb: 3 }} />

        {questions.length === 0 ? (
          <Typography color="text.secondary">
            No questions have been asked about this piece yet.
          </Typography>
        ) : (
          <Stack spacing={2.5}>
            {questions.map((q) => (
              <Box
                key={q.id}
                sx={{
                  p: 2.5,
                  bgcolor: "#F7F4EF",
                  border: "1px solid #E2D9CE",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ color: "#7A7068", letterSpacing: "0.08em", textTransform: "uppercase" }}
                >
                  {q.user?.fullName || "Client"} asked
                </Typography>
                <Typography variant="body1" fontWeight={500} sx={{ mt: 0.5 }}>
                  {q.questionText}
                </Typography>

                <Box sx={{ mt: 2, pl: 2, borderLeft: "2px solid #9A5B37" }}>
                  {q.answerText ? (
                    <>
                      <Typography
                        variant="caption"
                        sx={{ color: "#9A5B37", fontWeight: 700, letterSpacing: "0.1em" }}
                      >
                        ATELIER RESPONSE
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.4, lineHeight: 1.6 }}>
                        {q.answerText}
                      </Typography>
                    </>
                  ) : (
                    <Typography variant="body2" color="text.secondary" fontStyle="italic">
                      Awaiting response from the atelier...
                    </Typography>
                  )}
                </Box>
              </Box>
            ))}
          </Stack>
        )}
      </Paper>
    </Container>
  );
}