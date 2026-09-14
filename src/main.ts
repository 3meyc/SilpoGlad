import { mount } from "svelte";
import App from "./App.svelte";
import "./ui.css";

const target = document.getElementById("app");

if (!target) {
  throw new Error("Mount target #app is missing from index.html");
}

export const app = mount(App, { target });
