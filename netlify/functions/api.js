import serverless from "serverless-http";
import app, { handler as appHandler } from "../../server/index.js";

export const handler = serverless(app, { basePath: "/.netlify/functions/api" });
