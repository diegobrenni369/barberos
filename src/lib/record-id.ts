import { z } from "zod";

// Record IDs are opaque database strings; seeded development records do not use cuid format.
export const recordId = (message = "Registro inválido") => z.string().trim().min(1, message).max(128);
