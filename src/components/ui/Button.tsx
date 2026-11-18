"use client";

import * as React from "react";
import Link from "next/link";
import { CircleNotch } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
}

type ButtonProps = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type LinkButtonProps = BaseProps &
  Omit<React.ComponentPropsWithoutRef<typeof Link>, "className"> & {
    href: string;
  };

export function Button(props: ButtonProps | LinkButtonProps) {
  const {
    variant = "primary",
    size = "md",
    loading = false,
    className,
    children,
    ...rest
  } = props;

  const classes = cn(
    "btn",
    variant === "primary" && "btn--primary",
    variant === "secondary" && "btn--secondary",
    variant === "quiet" && "btn--quiet",
    variant === "danger" && "btn--danger",
    size === "sm" && "btn--sm hit-target",
    size === "lg" && "btn--lg",
    className
  );

  if ("href" in props && props.href !== undefined) {
    const { href, ...linkRest } = rest as Omit<LinkButtonProps, keyof BaseProps>;
    return (
      <Link href={href} className={classes} {...linkRest}>
        {children}
      </Link>
    );
  }

  const buttonRest = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  const isDisabled = buttonRest.disabled || loading;

  return (
    <button
      type={buttonRest.type ?? "button"}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={classes}
      {...buttonRest}
    >
      {loading && (
        <CircleNotch
          size={18}
          weight="regular"
          aria-hidden="true"
          className="animate-spin shrink-0"
        />
      )}
      <span>{children}</span>
    </button>
  );
}

