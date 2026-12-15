import Image from "next/image";

export const BLUR =
  "data:image/svg+xml;base64," +
  "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNlY2VhZTIiLz48L3N2Zz4=";

interface PlateProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  priority?: boolean;
  className?: string;
  fit?: "cover" | "contain";
  maxVh?: number;
}

/** Reserves its aspect ratio up front (CLS = 0) and never grows taller than maxVh of the viewport. */
export default function Plate({ src, alt, width, height, sizes, priority, className = "", fit = "cover", maxVh }: PlateProps) {
  const style: React.CSSProperties = { aspectRatio: `${width} / ${height}` };
  if (maxVh) style.maxWidth = `calc(${maxVh}vh * ${(width / height).toFixed(4)})`;
  return (
    <div className={`relative w-full overflow-hidden bg-paper-alt ${className}`} style={style}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder="blur"
        blurDataURL={BLUR}
        className={fit === "cover" ? "object-cover" : "object-contain"}
      />
    </div>
  );
}
