import type { RouteDefinition } from "@solidjs/router";
import { httpStatus } from "@solidjs/web";
import { Missing } from "../../components/Missing";

export const route = {
  preload: () => httpStatus(404),
} satisfies RouteDefinition;

export default Missing;
