import express, { type Request, type Response } from "express";
import { createStatusJSON, handleCategory, handleCategoryCreation, handlePuzzle, handleScrambleLength, inputErrorJSON, internalServerErrorJSON, notFoundJSON } from "../util/utilities.js";
import { Status } from "../enums/Status.js";
import { db } from "../index.js";
import { matchedData, validationResult } from "express-validator";
import logger from "../util/logger.js";
import type { RequestData } from "../types/RequestData.js";

export const categoryRouter = express.Router();

categoryRouter.get("/all",
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        try {
            return res.send(createStatusJSON(Status.Success, db.getCategories()));
        } catch {
            return res.send(internalServerErrorJSON());
        }
    },
);

categoryRouter.post("/",
    handleCategoryCreation(),
    handlePuzzle(),
    handleScrambleLength(),
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        const result = validationResult(req);
        const data = matchedData<RequestData>(req);
        if (result.isEmpty() && data.category && data.puzzle && data.scrambleLength) {
            const insertionResult = db.createCategory(data.category, data.puzzle, data.scrambleLength);

            if (insertionResult.status === Status.Success && typeof insertionResult.result === "string") {
                return res.status(200).send(createStatusJSON(insertionResult.status, insertionResult.result));
            } else if (insertionResult.status == Status.NotFound) {
                return res.status(404).send(notFoundJSON());
            } else {
                return res.status(500).send(internalServerErrorJSON());
            }
        } else {
            return res.status(400).send(inputErrorJSON(result));
        }
    },
);

categoryRouter.delete("/",
    handleCategory(),
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        const result = validationResult(req);
        const data = matchedData<RequestData>(req);

        if (result.isEmpty() && data.category) {
            const { status } = db.deleteCategory(data.category);
            if (status == Status.Success) {
                return res.status(200).send(createStatusJSON(status));
            } else if (status == Status.NotFound) {
                return res.status(404).send(notFoundJSON());
            } else {
                return res.status(500).send(internalServerErrorJSON());
            }
        } else {
            return res.status(400).send(inputErrorJSON(result));
        }
    },
);
