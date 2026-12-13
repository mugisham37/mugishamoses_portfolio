import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";
import { Pressable, type PressableProps } from "./Pressable";
import { Roll } from "./Roll";

/** Round arrow button from D1 (48px, hairline ring); fills bone on hover. */
export function IconButton({
  icon = "arrow-up-right",
  label,
  size = "md",
  filled = false,
  className,
  ...rest
}: Omit<PressableProps, "children"> & { icon?: IconName; label: string; size?: "sm" | "md"; filled?: boolean }) {
  return (
    <Pressable
      {...rest}
      aria-label={label}
      className={cn(
        "group inline-flex shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
        size === "md" ? "size-12" : "size-9",
        filled
          ? "border-bone bg-bone text-void"
          : "border-bone/30 text-bone hover:border-bone hover:bg-bone hover:text-void",
        className,
      )}
    >
      <Roll axis={icon === "arrow-up-right" ? "xy" : icon.startsWith("arrow") ? "x" : "y"}>
        <Icon name={icon} className={size === "md" ? "size-[1.1rem]" : "size-3.5"} />
      </Roll>
    </Pressable>
  );
}
