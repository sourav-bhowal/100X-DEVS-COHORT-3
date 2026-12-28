import express from "express";
import client from "prom-client";
import { metricsMiddleware } from "./metrics";

// Create a new express application
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());
// Middleware to record metrics
app.use(metricsMiddleware);

// Route to get a user
app.get("/user", async (req, res) => {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  res.send({
    name: "John Doe",
    age: 25,
  });
});

// Route to create a user
app.post("/user", (req, res) => {
  const user = req.body;
  res.send({
    ...user,
    id: 1,
  });
});

// Route to get metrics
app.get("/metrics", async (req, res) => {
  // Get the metrics from the prom-client registry
  const metrics = await client.register.metrics();
  // Set the content type to text/plain
  res.set("Content-Type", client.register.contentType);
  // Send the metrics as a response
  res.end(metrics);
});

// Start the server on port 3000
app.listen(3000);
