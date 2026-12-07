import { MainMobileNav, MainNav } from "@/ui/composite/main-nav";

export const Header = () => {
  return (
    <header className="sticky top-0 z-6 w-full">
      <div className="hidden sm:block">
        <MainNav />
      </div>
    </header>
  );
};
