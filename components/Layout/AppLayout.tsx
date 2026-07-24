import Sidebar from "@/components/Sidebar/Sidebar";
import Navbar from "@/components/Navbar/Navbar";
import { SearchProvider } from "@/components/Layout/SearchContext";

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <SearchProvider>
      <div className="app-shell">
        <Sidebar />
        <div className="main-panel">
          <Navbar />
          <main className="page-content">{children}</main>
        </div>
      </div>
    </SearchProvider>
  );
}
