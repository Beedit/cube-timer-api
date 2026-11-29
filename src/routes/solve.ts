import express, { type Request, type Response } from "express";
import { validationResult } from "express-validator";
import { Status } from "../enums/Status.js";
import { handleNote, handleScramble, createStatusJSON, internalServerErrorJSON, inputErrorJSON, handleId, handleDnf, handlePlusTwo, handleTime, handleDate, notFoundJSON, stringToBool, handleCategory, handleGetId } from "../util/utilities.js";
import { db } from "../index.js";
import logger from "../util/logger.js";

export const solveRouter = express.Router();

solveRouter.put("/dnf",
    handleId(),
    handleDnf(),
    async (req: Request, res: Response) => {
        logger.debug(req.body);

        const result = validationResult(req);
        if (result.isEmpty()) {
            const { status } = db.setDnf(req.body.id, stringToBool(req.body.isDnf));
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
    async (req: Request, res: Response) => {
        logger.debug(req.body);

        const result = validationResult(req);
        if (result.isEmpty()) {
            const { status } = db.setPlusTwo(req.body.id, req.body.plusTwo);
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
    async (req: Request, res: Response) => {
        logger.debug(req.body);

        const result = validationResult(req);
        if (result.isEmpty()) {
            const { status } = db.setNote(req.body.id, req.body.note);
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
    async (req: Request, res: Response) => {
        logger.debug(req.body);

        const result = validationResult(req);
        if (result.isEmpty()) {
            const { status } = db.setScramble(req.body.id, req.body.scramble);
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
    async (req: Request, res: Response) => {
        logger.debug(req.body);

        const result = validationResult(req);
        if (result.isEmpty()) {
            const { status } = db.deleteSolve(req.body.id);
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
    async (req: Request, res: Response) => {
        logger.debug(req.body);

        const result = validationResult(req);
        if (result.isEmpty()) {
            const insertionResult = db.insertTime(req.body.time, req.body.date, req.body.scramble, req.body.category, req.body.note);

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
        logger.debug(req.body);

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
        logger.debug(req.body);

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
