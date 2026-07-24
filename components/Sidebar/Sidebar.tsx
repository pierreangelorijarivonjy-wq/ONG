"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard", description: "Vue d’ensemble" },
  { href: "/membres", label: "Membres", description: "Profil et état" },
  { href: "/groupes", label: "Groupes", description: "Solidarité" },
  { href: "/reseaux", label: "Réseaux", description: "Structures" },
  { href: "/import", label: "Import Excel", description: "Données massives" },
  { href: "/statistiques", label: "Statistiques", description: "Indicateurs" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="brand-block">
        <div className="brand-mark">TA</div>
        <div>
          <h2>TSINJO AINA</h2>
          <p>Administration</p>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-title">Menu principal</p>
        <nav className="nav-links" aria-label="Navigation principale">
          {links.map((link) => {
            const isActive =
              pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive ? "active" : ""}`}
              >
                <span>{link.label}</span>
                <small>{link.description}</small>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
