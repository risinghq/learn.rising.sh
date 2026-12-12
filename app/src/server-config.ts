// Registers the router as the single-flight collector: a mutation's response carries the
// refreshed query data of the page the client shows next, so it costs one round trip.
import { configureServerFunctionsServer } from "@solidjs/web/server-functions/server";
import { createFlightDataCollector } from "@solidjs/router/server";
import { Router } from "./router";

configureServerFunctionsServer({
  collectFlightData: createFlightDataCollector(Router),
});
