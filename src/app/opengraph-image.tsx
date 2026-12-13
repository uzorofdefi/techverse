import { ImageResponse } from "next/og";

export const alt = "TechVerse — Your Code. Your Cosmos.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background:
            "radial-gradient(circle at 85% 45%, #4c1d95, #050611 60%)",
          color: "white",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 26,
            letterSpacing: 8,
            color: "#c084fc",
          }}
        >
          TECHVERSE / 2026
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 88,
            fontWeight: 800,
            marginTop: 30,
          }}
        >
          Your Code.
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 88,
            fontWeight: 800,
            color: "#c084fc",
          }}
        >
          Your Cosmos.
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 28,
            color: "#d1d5db",
            marginTop: 30,
          }}
        >
          Every developer has a universe. Discover yours.
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 20,
            color: "#a78bfa",
            marginTop: 65,
          }}
        >
          BUILT FOR NETLIFY UNWRAPPED 2026
        </div>
      </div>
    ),
    size
  );
}