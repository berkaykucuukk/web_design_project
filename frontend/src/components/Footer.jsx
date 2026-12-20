import { Box, Container, Typography, Divider } from "@mui/material";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        mt: "auto",
        bgcolor: "#1E1916",
        color: "#E8E0D5",
        pt: 5,
        pb: 4,
        borderTop: "2px solid #9A5B37",
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            gap: 2,
          }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{
                letterSpacing: "0.22em",
                color: "#F7F4EF",
                fontWeight: 600,
              }}
            >
              Berkather
            </Typography>
            <Typography variant="body2" sx={{ color: "#B8AEA4", mt: 0.5 }}>
              Handcrafted in Istanbul, Turkiye
            </Typography>
          </Box>

          <Box sx={{ textAlign: { xs: "left", md: "right" } }}>
            <Typography
              variant="caption"
              sx={{
                display: "block",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#C89D7C",
              }}
            >
              100% Genuine Full-Grain & Lambskin Leather
            </Typography>
            <Typography variant="caption" sx={{ color: "#8F857C" }}>
              © {new Date().getFullYear()} Leather Atelier. All rights reserved.
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", my: 2.5 }} />

        <Typography variant="caption" sx={{ color: "#8F857C" }}>
          Complimentary insured shipping on all atelier orders.
        </Typography>
      </Container>
    </Box>
  );
}