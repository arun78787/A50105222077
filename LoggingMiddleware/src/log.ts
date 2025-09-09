export type LogStack = "backend" | "frontend";
export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";
export type LogPackage =
  | "cache" | "controller" | "cron_job" | "db" | "domain" | "handler"
  | "repository" | "route" | "service"
  | "api" | "component" | "hook" | "page" | "state" | "style"
  | "auth" | "config" | "middleware" | "utils";

interface LogProps {
  stack: LogStack;
  level: LogLevel;
  packageName: LogPackage;
  message: string;
  token: string;
}
const LOG_URL = "http://20.244.56.144/evaluation-service/";

export async function Log({ stack, level, packageName, message, token }: LogProps) {
  const res = await fetch(LOG_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify({
      stack,
      level,
      package: packageName,
      message
    }),
  });
  return await res.json();
}

