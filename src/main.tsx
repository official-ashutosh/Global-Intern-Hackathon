import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

import "@/styles/globals.css";

import { AppShell } from "@/features/shell/AppShell";
import { LandingPage } from "@/routes/landing";
import { ScanPage } from "@/routes/scan";
import { DashboardPage } from "@/routes/dashboard";
import { InventoryPage } from "@/routes/inventory";
import { RoadmapPage } from "@/routes/roadmap";
import { AssetDetailRoute } from "@/routes/asset.$id";
import { NotFoundPage } from "@/routes/not-found";

const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  { path: "/scan", element: <ScanPage /> },
  {
    element: <AppShell />,
    children: [
      { path: "/dashboard", element: <DashboardPage /> },
      { path: "/inventory", element: <InventoryPage /> },
      { path: "/inventory/:id", element: <InventoryPage /> },
      { path: "/roadmap", element: <RoadmapPage /> },
      { path: "/asset/:id", element: <AssetDetailRoute /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);

const qc = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={qc}>
      <RouterProvider router={router} />
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "rgba(23,25,53,0.92)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(20px)",
          },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);
