import fs from "node:fs";

const auditFile = "audit.json";
const audit = JSON.parse(fs.readFileSync(auditFile, "utf8"));

const vulnerabilities = Object.values(audit.vulnerabilities ?? {});

const severityOrder = {
    critical: 0,
    high: 1,
    moderate: 2,
    low: 3,
    info: 4,
};

vulnerabilities.sort(
    (a, b) =>
        (severityOrder[a.severity] ?? 5) -
        (severityOrder[b.severity] ?? 5)
);

const escapeMarkdown = (value) =>
    String(value ?? "")
        .replace(/\|/g, "\\|")
        .replace(/\r?\n/g, " ");

const rows = vulnerabilities.map((vulnerability, index) => {
    const advisories = (vulnerability.via ?? [])
        .filter((item) => typeof item === "object" && item !== null)
        .map((item) => {
            const title = escapeMarkdown(item.title ?? item.name ?? "No title");

            return item.url
                ? `[${title}](${item.url})`
                : title;
        });

    const indirect = (vulnerability.via ?? [])
        .filter((item) => typeof item === "string");

    const details = advisories.length
        ? advisories.join("; ")
        : indirect.length
            ? `Indirect dependency: ${indirect.join(", ")}`
            : "No additional details";

    return `| ${index + 1} | ${vulnerability.severity} | \`${escapeMarkdown(vulnerability.name)}\` | ${details} |`;
});

const summary = audit.metadata?.vulnerabilities ?? {};

const header = [
    "# Dependency Security Audit",
    "",
    "## Summary",
    "",
    `- Critical: **${summary.critical ?? 0}**`,
    `- High: **${summary.high ?? 0}**`,
    `- Moderate: **${summary.moderate ?? 0}**`,
    `- Low: **${summary.low ?? 0}**`,
    "",
    "## Vulnerabilities",
    "",
    "| # | Severity | Package | Advisory |",
    "|---:|:---|:---|:---|",
];

const table = vulnerabilities.length
    ? [...header, ...rows].join("\n")
    : [...header, "No vulnerabilities found."].join("\n");

console.log(table);

if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        `${table}\n`
    );
}
