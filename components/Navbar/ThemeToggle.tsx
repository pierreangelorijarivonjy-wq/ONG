"use client";

import { useTheme } from "@/context/ThemeContext";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle hoverable-btn"
      aria-label="Toggle Dark Mode"
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        color: "var(--text-muted)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "36px",
        height: "36px",
        borderRadius: "50%",
        transition: "var(--transition)",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "20px",
          height: "20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Sun Icon */}
        <div
          style={{
            position: "absolute",
            transition: "all 0.3s ease",
            transform: theme === "light" ? "scale(1) rotate(0deg)" : "scale(0) rotate(-90deg)",
            opacity: theme === "light" ? 1 : 0,
          }}
        >
          <Sun size={20} />
        </div>
        
        {/* Moon Icon */}
        <div
          style={{
            position: "absolute",
            transition: "all 0.3s ease",
            transform: theme === "dark" ? "scale(1) rotate(0deg)" : "scale(0) rotate(90deg)",
            opacity: theme === "dark" ? 1 : 0,
          }}
        >
          <Moon size={20} />
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .theme-toggle:hover {
          background: var(--background);
          color: var(--text-main);
        }
      `}} />
    </button>
  );
}
