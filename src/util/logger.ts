import { Logger } from "tslog";
import { isProduction } from "./utilities.js";

/**
 * Logger for program.
 */
export default new Logger({
    minLevel: (isProduction) ? "INFO" : "SILLY",
    stack: {
        capture: "off",
    },
    name: "Cube Timer Backend",
    pretty: {
        template: "{{time}}  {{logLevelName}}\t{{name}}  >> ",
        placeholders: {
            time: meta => meta.date.toLocaleTimeString(),
        },
    },
});
