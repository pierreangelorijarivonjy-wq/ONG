"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export default function Button({
  children,
  variant = "primary",
  isLoading = false,
  icon,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const baseClass = "button";
  let variantClass = "";

  switch (variant) {
    case "primary":
      variantClass = "primary";
      break;
    case "secondary":
      variantClass = "secondary";
      break;
    case "outline":
      variantClass = "edit"; 
      break;
    case "danger":
      variantClass = "danger";
      break;
    case "ghost":
      variantClass = "ghost";
      break;
  }

  return (
    <button
      className={`${baseClass} ${variantClass} ${className}`}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading ? <Loader2 className="animate-spin" size={18} /> : icon}
      {children}
    </button>
  );
}
