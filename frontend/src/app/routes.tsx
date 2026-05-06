import { createBrowserRouter } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import LiveCamera from "./pages/LiveCamera";
import Results from "./pages/Results";
import AppRoot from "./components/AppRoot";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppRoot />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "history",
        element: <History />,
      },
      {
        path: "camera",
        element: <LiveCamera />,
      },
      {
        path: "results/:scanId",
        element: <Results />,
      },
    ],
  },
]);
