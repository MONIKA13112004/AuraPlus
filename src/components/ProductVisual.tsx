import { useState } from "react";
import { Droplets } from "lucide-react";

export const STUDIO_BANNER_URL =
  "/src/assets/images/aurapulse_studio_banner_1797265070705.jpg";

const PRODUCT_IMAGES = {
  amberSerum: "/src/assets/images/vitac_amber_serum_1797265073042.jpg",
  sunscreen: "/src/assets/images/matte_sunscreen_fluid_1797265070354.jpg",
  scalpTonic: "/src/assets/images/scalp_peptide_tonic_1797265072168.jpg",
  ceramideMilk: "/src/assets/images/ceramide_barrier_milk_1797265073773.jpg",
};

export function getProductImageUrl(productName: string): string {
  const lower = productName.toLowerCase();
  if (lower.includes("sunveil") || lower.includes("spf") || lower.includes("cleanser")) {
    return PRODUCT_IMAGES.sunscreen;
  }
  if (
    lower.includes("scalp") ||
    lower.includes("silkroot") ||
    lower.includes("frizz") ||
    lower.includes("bha") ||
    lower.includes("mist")
  ) {
    return PRODUCT_IMAGES.scalpTonic;
  }
  if (
    lower.includes("barrier") ||
    lower.includes("ceramide") ||
    lower.includes("hydramist") ||
    lower.includes("cream")
  ) {
    return PRODUCT_IMAGES.ceramideMilk;
  }
  return PRODUCT_IMAGES.amberSerum;
}

interface ProductThumbProps {
  productName: string;
  sizeClass?: string;
}

export function ProductThumb({
  productName,
  sizeClass = "h-12 w-12",
}: ProductThumbProps) {
  const [failed, setFailed] = useState(false);
  const src = getProductImageUrl(productName);

  if (failed) {
    return (
      <div
        className={`${sizeClass} shrink-0 rounded-lg bg-gradient-to-br from-slate-800 to-indigo-950 border border-slate-700/80 flex items-center justify-center`}
        aria-label={productName}
      >
        <Droplets className="h-4 w-4 text-indigo-300" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={productName}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} shrink-0 rounded-lg object-cover border border-slate-800 bg-slate-900`}
    />
  );
}
