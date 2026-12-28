import client from "prom-client";

// Gauge to record the number of active requests
export const activeRequestsGauge = new client.Gauge({
    name: 'active_requests',
    help: 'Number of active requests'
});
