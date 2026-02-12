import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import MainLayout from "@/layout/MainLayout";
import Dashboard from "@/pages/Dashboard";
import TeamsPage from "@/pages/TeamsPage";
import TournamentsPage from "@/pages/TournamentsPage";
import TournamentDetailPage from "@/pages/TournamentDetailPage";
import { AppProvider } from "@/features/app/AppProvider";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "teams", element: <TeamsPage /> },
      { path: "tournaments", element: <TournamentsPage /> },
      { path: "tournaments/:id", element: <TournamentDetailPage /> },
    ],
  },
]);

export function App() {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  );
}

export default App;
