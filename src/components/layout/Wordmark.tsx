import Image from "next/image";
import logo from "../../../public/images/ElevateX logo horizontal brand.png";

/**
 * ElevateX brand logo — renders the actual PNG asset from public/images/.
 * shimmer prop kept for API compatibility with existing callers.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Wordmark({ className = "", shimmer = false }: { className?: string; shimmer?: boolean }) {
  return (
    <span className={`inline-flex items-center ${className}`}>
      <Image
        src={logo}
        alt="ElevateX Technologies"
        height={40}
        priority
        className="h-10 w-auto object-contain"
        style={{ maxWidth: "220px" }}
      />
    </span>
  );
}
