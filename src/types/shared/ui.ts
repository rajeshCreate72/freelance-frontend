import type { ComponentProps } from "react";
import type { Button as ButtonPrimitive } from "@base-ui/react/button";

export type ButtonProps = ComponentProps<typeof ButtonPrimitive> & {
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
  size?: "default" | "sm" | "lg" | "icon";
};
