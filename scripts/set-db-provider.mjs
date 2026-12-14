import fs from "fs";
import path from "path";

const mode = process.argv[2] || "auto";
const rootDir = process.cwd();
const schemaPath = path.join(rootDir, "prisma", "schema.prisma");
const envPath = path.join(rootDir, ".env");

function readDatabaseUrlFromEnvFile() {
  if (!fs.existsSync(envPath)) return "";
  const content = fs.readFileSync(envPath, "utf8");
  const match = content.match(/^\s*DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
  return match ? match[1].trim() : "";
}

function resolveTargetProvider() {
  if (mode === "sqlite" || mode === "postgresql") {
    return mode;
  }

  const dbUrl = process.env.DATABASE_URL || readDatabaseUrlFromEnvFile();
  if (!dbUrl) return null;

  if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
    return "postgresql";
  }
  if (dbUrl.startsWith("file:")) {
    return "sqlite";
  }
  return null;
}

const targetProvider = resolveTargetProvider();
if (!targetProvider || !fs.existsSync(schemaPath)) {
  process.exit(0);
}

const schema = fs.readFileSync(schemaPath, "utf8");
const updated = schema.replace(
  /(datasource\s+db\s*\{[\s\S]*?provider\s*=\s*")[^"]+(")/,
  `$1${targetProvider}$2`
);

if (updated !== schema) {
  fs.writeFileSync(schemaPath, updated, "utf8");
  console.log(`[prisma] datasource provider set to "${targetProvider}"`);
}
