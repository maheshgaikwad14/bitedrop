import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #09090d 0%, #101914 60%, #0b0b0f 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: "#22c55e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#052e16",
              fontSize: "28px",
              fontWeight: 900,
            }}
          >
            B
          </div>
          <span style={{ fontSize: "34px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            BiteDrop
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "920px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "68px",
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            Everyday meals at offline prices.
          </div>
          <div style={{ fontSize: "30px", color: "#a1a1aa", lineHeight: 1.35 }}>
            ₹0 platform fee · ₹0 packaging charges · Meals starting under ₹99
          </div>
        </div>

        <div style={{ display: "flex", gap: "18px" }}>
          <div
            style={{
              padding: "12px 24px",
              borderRadius: "999px",
              background: "rgba(34, 197, 94, 0.16)",
              border: "1px solid rgba(34, 197, 94, 0.45)",
              color: "#4ade80",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            ₹0 Platform Fee
          </div>
          <div
            style={{
              padding: "12px 24px",
              borderRadius: "999px",
              background: "rgba(255, 107, 53, 0.16)",
              border: "1px solid rgba(255, 107, 53, 0.45)",
              color: "#fb923c",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            Free First Delivery
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
