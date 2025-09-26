import fs from "fs";
import { formatReadableTimestamp } from "../helpers/dateHelpers.js";
import path from "path";


const formatDuration = (ms) => {
    const seconds = (ms / 1000).toFixed(2);
    if (ms < 1000) {
        return `${ms}ms`
    } else if (ms < 60000) {

        return `${seconds}s (${ms})ms`
    }
    const minutes = Math.floor(ms / 60000);
    const remainingSeconds = (ms % 60000 / 1000).toFixed(2);
    return `${minutes}m ${remainingSeconds}s`
}

export const strategyAppLogger = (req, res, next) => {
    const startTime = new Date();
    const isStaticAsset = req.path.match(
        /\.(js|css|png|jpg|jpeg|svg|ico|json|map)$/
    );

    if (!isStaticAsset) {
        res.on("finish", () => {
            const params = res?.locals?.params;

            const endTime = new Date();
            const duration = formatDuration(endTime - startTime);

            const lines = [
                `→ Request Log:`,
                `   • Request Time: ${formatReadableTimestamp(startTime)}`,
                `   • Response Time: ${formatReadableTimestamp(endTime)}`,
                `   • Duration: ${duration}`,
                `   • UID: ${params.uid || ""}`,
                `   • Params: ${JSON.stringify(params)}
    ---------------------------------------------------
                `,
                "", // blank line between entries
            ];
            const logDir = path.join(process.cwd(), "logs");
            const logPath = path.join(logDir, "strategy-request.log");
            // ensure folder exists
            if (!fs.existsSync(logDir)) {
                fs.mkdirSync(logDir, { recursive: true });
            }
            let existing = "";
            if (fs.existsSync(logPath)) {
                existing = fs.readFileSync(logPath, "utf-8");
            }
            fs.writeFileSync(logPath, lines.join("\n") + existing, "utf-8");
            console.log({ lines })
        })
    }


    next()
}