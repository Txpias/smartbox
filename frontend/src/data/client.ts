import { createApi } from "./fastapi";
import { demoClient } from "./demo";

const origin = process.env.NEXT_PUBLIC_SMARTBOX_API_URL?.trim();
export const isDemo = !origin;
export const client = origin ? createApi(origin) : demoClient;
