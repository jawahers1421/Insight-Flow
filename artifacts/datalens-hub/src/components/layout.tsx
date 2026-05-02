import { ReactNode, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  Home, 
  Database, 
  Upload as UploadIcon, 
  Languages,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (isRtl) {
      html.setAttribute("dir", "rtl");
      html.setAttribute("lang", "ar");
    } else {
      html.setAttribute("dir", "ltr");
      html.setAttribute("lang", "en");
    }
  }, [isRtl]);

  const toggleLanguage = () => {
    i18n.changeLanguage(isRtl ? "en" : "ar");
  };

  const navItems = [
    { href: "/", label: t("nav.home"), icon: Home },
    { href: "/datasets", label: t("nav.datasets"), icon: Database },
    { href: "/upload", label: t("nav.upload"), icon: UploadIcon },
  ];

  const NavLinks = () => (
    <>
      {navItems.map((item) => {
        const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
        const Icon = item.icon;
        
        return (
          <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
            <div className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer ${
              isActive 
                ? "bg-primary text-primary-foreground font-medium" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}>
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </div>
          </Link>
        );
      })}
    </>
  );

  return (
    <div className={`min-h-screen bg-background flex flex-col md:flex-row ${isRtl ? 'flex-row-reverse' : ''}`}>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          <span className="font-bold text-lg">{t("appName")}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleLanguage}>
            <Languages className="w-5 h-5" />
          </Button>
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side={isRtl ? "right" : "left"} className="w-64 p-0 pt-10">
              <div className="px-4 pb-6 border-b">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-primary" />
                  <span className="font-bold text-lg">{t("appName")}</span>
                </div>
              </div>
              <nav className="p-4 flex flex-col gap-2">
                <NavLinks />
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col w-64 border-${isRtl ? 'l' : 'r'} bg-card h-screen sticky top-0`}>
        <div className="p-6 flex items-center gap-2 border-b">
          <BarChart3 className="w-8 h-8 text-primary" />
          <span className="font-bold text-xl tracking-tight">{t("appName")}</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4">
          <nav className="flex flex-col gap-2">
            <NavLinks />
          </nav>
        </div>
        
        <div className="p-4 border-t">
          <Button 
            variant="outline" 
            className="w-full flex items-center justify-center gap-2"
            onClick={toggleLanguage}
          >
            <Languages className="w-4 h-4" />
            <span>{isRtl ? "English" : "العربية"}</span>
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
