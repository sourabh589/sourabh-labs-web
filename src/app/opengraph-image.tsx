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
          justifyContent: "center",
          padding: "72px",
          background: "linear-gradient(135deg, #283618 0%, #3E4724 65%, #BC6C25 140%)",
          color: "#FEFAE0",
        }}
      >
        <div style={{ fontSize: 28, color: "#DDA15E", fontWeight: 700, marginBottom: 16 }}>
          SOURABH LABS · BY SOURABH SAMADDAR
        </div>
        <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.08 }}>
          Apps, built with care.
        </div>
        <div style={{ fontSize: 28, opacity: 0.85, marginTop: 24 }}>
          Android &amp; Windows software · Open source · Transparent releases
        </div>
      </div>
    ),
    { ...size }
  );
}
