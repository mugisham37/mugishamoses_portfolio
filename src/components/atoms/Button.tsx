import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";
import { Pressable, type PressableProps } from "./Pressable";
import { Roll } from "./Roll";

const VARIANT = {
  primary: "bg-bone text-void hover:bg-white [--div:rgba(11,11,12,.18)]",
  outline: "border border-bone/30 text-bone hover:border-bone/70 hover:bg-bone/[.04] [--div:rgba(237,234,228,.25)]",
  accent: "bg-pink text-void hover:brightness-110 [--div:rgba(11,11,12,.2)]",
} as const;

const AXIS_FOR: Partial<Record<IconName, "x" | "xy" | "y">> = {
  "arrow-right": "x",
  "arrow-up-right": "xy",
  "arrow-down": "y",
};

type Props = PressableProps & {
  variant?: keyof typeof VARIANT;
  /** "box": separate square arrow cell (D1 primary); "inline": arrow after the label */
  arrow?: IconName | null;
  arrowStyle?: "box" | "inline";
  size?: "md" | "sm";
};

/** Pill button from D1: mono label + optional arrow box, rolling on hover (rowan). */
export function Button({
  children,
  variant = "primary",
  arrow = "arrow-right",
  arrowStyle = "box",
  size = "md",
  className,
  ...rest
}: Props) {
  const h = size === "md" ? "h-12" : "h-10";
  const arrowEl = arrow && (
    <Roll axis={AXIS_FOR[arrow] ?? "y"}>
      <Icon name={arrow} className="size-[1.05rem]" />
    </Roll>
  );
  return (
    <Pressable
      {...rest}
      className={cn(
        "group inline-flex items-stretch rounded-full mono-label !text-[0.8125rem] select-none",
        "transition-[background-color,border-color,filter] duration-300",
        h,
        VARIANT[variant],
        className,
      )}
    >
      <span className={cn("flex items-center gap-2.5", size === "md" ? "px-7" : "px-5")}>
        <Roll>{children}</Roll>
        {arrowStyle === "inline" && arrowEl}
      </span>
      {arrowStyle === "box" && arrowEl && (
        <span
          className={cn(
            "flex items-center justify-center border-l border-[color:var(--div)]",
            size === "md" ? "w-14" : "w-11",
          )}
        >
          {arrowEl}
        </span>
      )}
    </Pressable>
  );
}
