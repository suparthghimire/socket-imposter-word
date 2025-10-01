import "./express";
import { app } from "./express";
import "./router";
import "./socket";

function startApp() {
  app.listen("3000", () => {
    console.log("Server started at :3000");
  });
}

startApp();
