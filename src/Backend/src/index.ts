import express from "express"
import { Request, Response } from "express"
import urlDb from "./urlDB"
import { createUrl } from "./generateUrl"
import Log from "../../LoggingMiddleware/dist/index";
const app = express()
app.use(express.json())


// Function to check is url is valid
function isUrlValid(url: string) {
    try {
        new URL(url);
        return true
    } catch (e) {
        return false
    }
}

// Endpoint to create shorturls
app.post("/shorturls", async (req: Request, res: Response) => {
    const { url, validity, shortcode } = req.body;
    try {
        if (!url || !isUrlValid(url)) {
            await Log("backend", "error", "service", "Invalid or missing URL");
            return res.json({ error: "Invalid or missing URL" });
        }

        const validityOfUrl = typeof validity === "number" ? validity : 30;
        await Log("backend", "info", "route", `Validity set as ${validityOfUrl}`)

        const UrlCode = shortcode || createUrl()
        await Log("backend", "info", "route", "url set")


        // Check if code is already present
        if (urlDb.has(UrlCode)) {
            await Log("backend", "error", "db", `Url already in use: ${UrlCode}`)
            return res.json({ error: "Shortcode already exists" });;
        }

        // Multiply validity by 60000 cause it accepts time in mili seconds
        const createdAt = new Date();
        const expiry = new Date(createdAt.getTime() + validityOfUrl * 60000);

        urlDb.set(UrlCode, {
            url,
            expiry,
            createdAt,
            clicks: []
        });

        await Log("backend", "info", "handler", `Short URL created: ${UrlCode}`);

        res.status(201).json({
            shortLink: `${req.protocol}://${req.get("host")}/${UrlCode}`,
            expiry: expiry.toISOString()
        });

    } catch (e) {
        await Log("backend", "error", "handler", "Error creating short URL");
        res.status(500).json({ error: "Internal Server Error" });
    }
})


app.get("/:shortcode", async (req, res) => {
    const { shortcode } = req.params;
    const record = urlDb.get(shortcode);

    if (!record) {
        await Log("backend", "error", "db", "Shortcode not found")
        return res.status(404).json({ error: "Shortcode not found." });
    }
    
    if (new Date() > record.expiry) {
        await Log("backend", "info", "handler", "Shortcode expired")
        return res.status(410).json({ error: "Shortcode expired." });
    }

    // Record click
    record.clicks.push({
        timestamp: new Date(),
        referrer: req.get("referer") || "",
        geo: req.ip
    });

    await Log("backend", "info", "handler", `Redirected shortcode: ${shortcode}`);
});

// Endpoint to get url stats
app.get("/shorturls/:shortcode", async (req, res) => {
    const { shortcode } = req.params;
    const record = urlDb.get(shortcode);

    if (!record) {
        await Log("backend", "error", "db", "Shortcode not found")
        return res.json({ error: "Shortcode not found. Enter a valid shortcode" });
    }

    res.json({
        totalClicks: record.clicks.length,
        url: record.url,
        createdAt: record.createdAt.toISOString(),
        expiry: record.expiry.toISOString(),
        clicks: record.clicks.map(c => ({
            timestamp: c.timestamp.toISOString(),
            referrer: c.referrer,
            geo: c.geo
        }))
    });
});

// Start server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));