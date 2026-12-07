import { ImageResponse } from "next/og";
import { StarIcon } from "@/lib/icon";

const SIZES = [192, 512];

export const dynamicParams = false;

export function generateStaticParams() {
  return SIZES.map((size) => ({ size: String(size) }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = Number((await params).size);
  return new ImageResponse(<StarIcon size={size} />, { width: size, height: size });
}
