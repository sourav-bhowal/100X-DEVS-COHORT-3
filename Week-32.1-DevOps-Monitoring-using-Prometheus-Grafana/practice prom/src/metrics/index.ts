import { NextFunction, Request, Response } from "express";
import { requestCounter } from "./requestCount";
import { activeRequestsGauge } from "./activeRequests";
import { httpRequestDurationMicroseconds } from "./requestTime";

// Middleware to record metrics
export const metricsMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Record the start time of the request
  const startTime = Date.now();

  // Increment active requests gauge
  activeRequestsGauge.inc();

  // Set a callback that will be called when the response is finished
  res.on("finish", function () {
    const endTime = Date.now(); // Record the end time of the request
    const duration = endTime - startTime; // Calculate the duration of the request

    // Increment request counter
    requestCounter.inc({
      method: req.method,
      route: req.route ? req.route.path : req.path,
      status_code: res.statusCode,
    });

    // Observe the duration of the request
    httpRequestDurationMicroseconds.observe(
      {
        method: req.method,
        route: req.route ? req.route.path : req.path,
        code: res.statusCode,
      },
      duration
    );

    // Decrement active requests gauge
    activeRequestsGauge.dec();
  });
  next(); // Call the next middleware
};
