import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import logger from "./util/logger.js";
import { createStatusJSON, exit, internalServerErrorJSON, isDevelopment, isProduction } from "./util/utilities.js";
import { Status } from "./enums/Status.js";
import { solveRouter } from "./routes/solve.js";
import { Database } from "./classes/database.js";
import { categoryRouter } from "./routes/category.js";
import escape from "escape-html";
import { env } from "./util/env.js";

const databasePath = (isProduction) ? "/data/cta-db.sqlite" : "db.sqlite";

/**
 * Default database for the app
 */
export const db = new Database(databasePath);

/**
 * Express app setup
 */
const app = express();
app.use(express.json());
app.use(cors());
/**
 * Log the request, ip and time when a request is made
 */
app.use((req: Request, _res: Response, next: NextFunction) => {
    logger.info(`Incoming ${req.method} request from ${String(req.ip)} at ${new Date().toISOString()} on ${req.url}`);
    next();
});

/**
 * Error handling
 */
app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && "body" in err) {
        return res.status(400).send(createStatusJSON(Status.Fail, "SyntaxError: JSON is malformed"));
    } else if (err.message) {
        logger.error(err);
        return res.status(500).send(internalServerErrorJSON());
    } else {
        next();
    }
    return;
});

/**
 * Use all of the solve routes
 */
app.use("/solve", solveRouter);

/**
 * Use all of the category routes
 */
app.use("/category", categoryRouter);

/**
 * Version info for api
 */
app.get("/version", (_req: Request, res: Response) => {
    res.send(createStatusJSON(Status.Success, {
        name: process.env["npm_package_name"],
        version: process.env["npm_package_version"],
    }));
});

/*
 *Unused methods and bad requests.
 */
app.all("/{*splat}", (req: Request, res: Response) => {
    res.send(`${escape(req.method)} not supported on ${escape(req.path)}`);
});

/**
 * Handling connections ot the server and exits
 */
try {
    app.listen(env.PORT, () => {
        const f = async () => {
            const status = await db.init();
            if (status === Status.Success) {
                logger.info(`Listening on port ${String(env.PORT)}`);
                if (isDevelopment) {
                    logger.debug("Running in development environment. Debug messages are enabled.");
                }
            } else {
                throw new Error();
            }
        };

        void f();
    },
    );
} catch (error) {
    logger.fatal(new Error(String(error)));
    exit();
}

process.on("SIGINT", (code) => {
    exit(code);
});

process.on("exit", (code) => {
    exit(code);
});
