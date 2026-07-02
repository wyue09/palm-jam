import { PalmJamApp } from "./app/PalmJamApp";
import "./styles/base.css";

const root = document.querySelector<HTMLDivElement>("#app");

if (!root) {
  throw new Error("Palm Jam root element was not found.");
}

const app = new PalmJamApp(root);
void app.init();
