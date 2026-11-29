import express, { type Request, type Response } from "express";
import { matchedData, validationResult } from "express-validator";
import { Status } from "../enums/Status.js";
import { handleNote, handleScramble, createStatusJSON, internalServerErrorJSON, inputErrorJSON, handleId, handleDnf, handlePlusTwo, handleTime, handleDate, notFoundJSON, stringToBool, handleCategory, handleGetId } from "../util/utilities.js";
import { db } from "../index.js";
import logger from "../util/logger.js";
import type { RequestData } from "../types/RequestData.js";

export const solveRouter = express.Router();

solveRouter.put("/dnf",
    handleId(),
    handleDnf(),
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        const result = validationResult(req);
        const data = matchedData<RequestData>(req);
        if (result.isEmpty() && data.id && data.isDnf) {
            const { status } = db.setDnf(data.id, stringToBool(data.isDnf));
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

solveRouter.put("/plusTwo",
    handleId(),
    handlePlusTwo(),
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        const result = validationResult(req);
        const data = matchedData<RequestData>(req);
        if (result.isEmpty() && data.id && data.plusTwo) {
            const { status } = db.setPlusTwo(data.id, data.plusTwo);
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

solveRouter.put("/note",
    handleId(),
    handleNote(false),
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        const result = validationResult(req);
        const data = matchedData<RequestData>(req);
        if (result.isEmpty() && data.id && data.note) {
            const { status } = db.setNote(data.id, data.note);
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

solveRouter.put("/scramble",
    handleId(),
    handleScramble(),
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        const result = validationResult(req);
        const data = matchedData<RequestData>(req);
        if (result.isEmpty() && data.id && data.scramble) {
            const { status } = db.setScramble(data.id, data.scramble);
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

solveRouter.delete("/",
    handleId(),
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        const result = validationResult(req);
        const data = matchedData<RequestData>(req);
        if (result.isEmpty() && data.id) {
            const { status } = db.deleteSolve(data.id);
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

solveRouter.post("/",
    handleTime(),
    handleDate(),
    handleNote(true),
    handleScramble(),
    handleCategory(),
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        const result = validationResult(req);
        const data = matchedData<RequestData>(req);
        if (result.isEmpty() && data.time && data.date && data.scramble && data.category) {
            const insertionResult = db.insertTime(data.time, data.date, data.scramble, data.category, data.note);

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

solveRouter.get("/all",
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        try {
            return res.send(createStatusJSON(Status.Success, db.getTimes()));
        } catch {
            return res.send(internalServerErrorJSON());
        }
    },
);

solveRouter.get("/",
    handleGetId(),
    (req: Request, res: Response) => {
        logger.debug(JSON.stringify(req.body));

        try {
            const time = db.getTimeById(Number(req.query["id"] ?? -1));
            if (time.status == Status.Success) {
                return res.send(createStatusJSON(Status.Success, time.result));
            } else {
                return res.send(notFoundJSON());
            }
        } catch {
            return res.send(internalServerErrorJSON());
        }
    },
);
