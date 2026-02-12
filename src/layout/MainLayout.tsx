import { NavLink, Outlet } from "react-router";

const MainLayout = () => {
  return (
    <>
      <header className="bg-background">
        <div className="mx-auto w-full max-w-6xl px-3 pt-5 pb-3 sm:px-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <NavLink to="/" className="flex items-center gap-3">
              <img
                src="/R6.png"
                alt="R6 Logo"
                className="size-10 object-contain"
              />
              <div className="min-w-0">
                <p className="text-base font-semibold tracking-wide sm:text-lg">
                  Tom Clancy's Rainbow Six Siege
                </p>
                <p className="text-xs text-muted-foreground">
                  Esports Tournament Manager
                </p>
              </div>
            </NavLink>
            <div className="flex w-full flex-wrap items-center justify-center gap-2 md:w-auto md:justify-end md:gap-3">
              <NavLink
                to="/"
                className="rounded-md px-2 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/teams"
                className="rounded-md px-2 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Teams
              </NavLink>
              <NavLink
                to="/tournaments"
                className="rounded-md px-2 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Tournaments
              </NavLink>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-3 pb-16 pt-6 sm:px-4">
        <Outlet />
      </main>
    </>
  );
};

export default MainLayout;
