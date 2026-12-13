import { cn } from "@/lib/cn";
import { Cover } from "./Cover";

/** Item image from the private /library/img route, else a generated Cover.
 *  Plain <img>: next/image's optimizer would fetch without the session cookie. */
export function Thumb({
  id,
  hasImage,
  title,
  label,
  accent,
  author,
  book,
  size = "md",
  className,
}: {
  id: number;
  hasImage: boolean;
  title: string;
  label?: string;
  accent?: string;
  author?: string;
  book?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  if (!hasImage)
    return <Cover {...{ title, label, accent, author, book, size }} className={cn("aspect-[8/5]", className)} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/library/img/${id}${size === "sm" ? "?s=1" : ""}`}
      alt=""
      loading="lazy"
      decoding="async"
      width={size === "sm" ? 400 : 1200}
      height={size === "sm" ? 250 : 750}
      className={cn("aspect-[8/5] w-full object-cover bg-surface", className)}
    />
  );
}
