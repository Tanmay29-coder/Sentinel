
const si = require("systeminformation");

const PC_ID = "6ad6326a9b575617abc09c78";
const BACKEND_URL = "http://127.0.0.1:5000";

const COLLECTION_INTERVAL = 5 * 1000;

// Collect and send PC information
async function collectAndSendMetrics() {
    try {
        console.log("\nCollecting PC information...");

        // Collect CPU information
        const cpu = await si.currentLoad();

        // Collect RAM information
        const memory = await si.mem();

        // Collect disk information
        const disks = await si.fsSize();

        // Prepare the metrics
        const systemData = {
            cpuUsage: Number(cpu.currentLoad.toFixed(2)),

            ramUsage: Number(
                ((memory.used / memory.total) * 100).toFixed(2)
            ),

            ramTotal: memory.total,
            ramUsed: memory.used,

            disks: disks.map(disk => ({
                drive: disk.mount,
                usage: Number(disk.use.toFixed(2)),
                total: disk.size,
                used: disk.used
            }))
        };

        // Send metrics to Sentinel backend
        const response = await fetch(
            `${BACKEND_URL}/api/pcs/${PC_ID}/metrics`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(systemData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to send metrics");
        }

        console.log("Metrics sent successfully!");
        console.log("CPU Usage:", systemData.cpuUsage + "%");
        console.log("RAM Usage:", systemData.ramUsage + "%");
        console.log("Disks:", systemData.disks.length);
        console.log("Backend:", result.message);

    } catch (error) {
        console.error("Agent error:", error.message);
    }
}

// Run immediately when the agent starts
collectAndSendMetrics();

// Repeat every 30 seconds
setInterval(collectAndSendMetrics, COLLECTION_INTERVAL);

console.log("Sentinel PC Agent started!");
console.log("Monitoring interval: 30 seconds");
