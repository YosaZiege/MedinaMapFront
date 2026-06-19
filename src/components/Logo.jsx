import iconUrl from "../assets/logos/icon.svg";
import horizontal1Url from "../assets/logos/logo-horizontal-1.svg";
import horizontal2Url from "../assets/logos/logo-horizontal-2.svg";
import vertical1Url from "../assets/logos/logo-vertical-1.svg";
import vertical2Url from "../assets/logos/logo-vertical-2.svg";
import wordmarkUrl from "../assets/logos/wordmark.svg";

// The official MedinaMap logos are single-color SVGs, so we render them as
// CSS masks to paint them in brand blue, ink or white depending on context.
// Aspect ratios come from each file's viewBox.
const VARIANTS = {
  icon: { url: iconUrl, ratio: 25773 / 23308 },
  "horizontal-1": { url: horizontal1Url, ratio: 39933 / 13302 },
  "horizontal-2": { url: horizontal2Url, ratio: 29630 / 13035 },
  "vertical-1": { url: vertical1Url, ratio: 31411 / 18633 },
  "vertical-2": { url: vertical2Url, ratio: 31411 / 18633 },
  wordmark: { url: wordmarkUrl, ratio: 31411 / 10939 },
};

export default function Logo({ variant = "icon", height = 32, color = "", style }) {
  const { url, ratio } = VARIANTS[variant] ?? VARIANTS.icon;
  const maskImage = `url("${url}")`;
  return (
    <span
      className={`logo-mask ${color}`}
      role="img"
      aria-label="MedinaMap"
      style={{
        height,
        width: Math.round(height * ratio),
        maskImage,
        WebkitMaskImage: maskImage,
        ...style,
      }}
    />
  );
}
