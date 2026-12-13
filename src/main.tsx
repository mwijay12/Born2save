import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const root = document.getElementById("root")!;
const prerendered = root.hasChildNodes() && !location.hash.startsWith("#/admin");
const app = <StrictMode><App prerendered={prerendered} /></StrictMode>;
if (prerendered) hydrateRoot(root, app);
else createRoot(root).render(app);
