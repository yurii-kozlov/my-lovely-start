import { ImageResponse } from "next/og";
import { StarIcon } from "@/lib/icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<StarIcon size={180} />, size);
}
