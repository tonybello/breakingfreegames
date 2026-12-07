import { existsSync } from "node:fs";
import dotenv from "dotenv";

if (existsSync(".env")) dotenv.config();
else if (existsSync(".env.development")) dotenv.config({ path: ".env.development" });
