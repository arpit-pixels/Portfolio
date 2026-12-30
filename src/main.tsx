import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./styles/base.css";
import "./styles/chrome.css";
import "./styles/note-work.css";
import "./styles/rest.css";
import "./styles/work.css";
import "./styles/scenes.css";
import "./styles/story.css";
import "./styles/cases.css";
import "./theme/themes.css";
import "./theme/dock.css";
import App from "./App";
import "./styles/phone.css";   // after the pages, so it wins
import "./styles/heroes.css";
import "./styles/tries.css"; // its own phone rules are inside
import "./styles/pages.css";   // last

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
