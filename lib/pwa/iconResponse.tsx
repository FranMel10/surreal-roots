import { ImageResponse } from "next/og";

export function pwaIconResponse(size: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#211511",
          color: "#FBF8F3",
          fontSize: Math.round(size * 0.42),
          fontWeight: 700,
        }}
      >
        SR
      </div>
    ),
    { width: size, height: size }
  );
}
