import { z } from "zod";

const schema = z.object({
    PORT: z.coerce.number().int().positive().default(5000),
});

export const env = schema.parse(process.env);
