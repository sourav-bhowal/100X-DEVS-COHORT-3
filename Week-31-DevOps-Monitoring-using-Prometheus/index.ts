import express from "express";
import type { Application, Request, Response, NextFunction } from "express";
import client from "prom-client";

////////////////////////////// Prometheus Metrics ///////////////////////////////

// Prometheus Request Counter Metric for the number of HTTP requests
const requestCountCounter = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "status_code", "route"],
});

// Prometheus Gauge Metric for the number of active HTTP requests
const activeRequestGauge = new client.Gauge({
  name: "active_http_requests",
  help: "Number of active HTTP requests",
});

// Prometheus Request Duration Metric in (ms) for the duration of HTTP requests
const requestDurationHistogram = new client.Histogram({
  name: "http_request_duration_ms",
  help: "Duration of HTTP requests in milliseconds",
  labelNames: ["method", "status_code", "route"],
  buckets: [0.1, 5, 15, 50, 100, 500, 1000, 2000], // Buckets for the histogram to observe the duration of the requests for different ranges
});

//////////////////////// Middleware ///////////////////////////////////////////
const middleware = (req: Request, res: Response, next: NextFunction) => {
  // Increment the active request counter
  activeRequestGauge.inc();

  // Start the timer
  const startTime = Date.now();

  // When the response is finished, log the request
  res.on("finish", () => {
    console.log(
      `Request took: ${Date.now() - startTime}ms on endpoint ${req.url} using ${
        req.method
      } method with status code ${res.statusCode}`
    );

    // Increment the counter for the request
    requestCountCounter.inc({
      method: req.method,
      status_code: res.statusCode,
      route: req.url,
    });

    // Observe the duration of the request
    requestDurationHistogram.observe(
      {
        method: req.method,
        status_code: res.statusCode,
        route: req.url,
      },
      Date.now() - startTime // Duration in milliseconds
    );

    // Decrement the active request counter
    activeRequestGauge.dec();
  });

  // Call the next middleware
  next();
};

////////////////////////////// Express Server ///////////////////////////////////
const app: Application = express();

app.use(express.json());
app.use(middleware);

app.get("/", async (req, res) => {
  await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate a delay of 2 seconds
  res.status(200).send("Hello World!");
});

app.post("/new-user", (req, res) => {
  const { name, age } = req.body;
  res.status(200).send(`Hello ${name}! You are ${age} years old.`);
});

app.get("/error", (req, res) => {
  res.status(500).send("Internal Server Error");
});

app.get("/metrics", async (req, res) => {
  // Return the metrics
  const metrics = await client.register.metrics();
  // Set the content type
  res.set("Content-Type", client.register.contentType);
  // Send the metrics to the client
  res.end(metrics);
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
