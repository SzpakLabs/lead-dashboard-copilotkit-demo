#!/usr/bin/env node

import { spawn } from "node:child_process";

const args = parseArgs(process.argv.slice(2));
const requestedVariant = args.only ?? "all";
const target = args.prod ? "production" : (args.target ?? "preview");
const force = args.force !== "false";
const variants = getVariants(requestedVariant);

if (target === "production" && variants.length > 1) {
  throw new Error(
    "Refusing to deploy both variants to one production project. Use preview deploys, two Vercel projects, or stable aliases."
  );
}

const results = [];

for (const variant of variants) {
  console.log(`\nDeploying ${variant.name} variant to Vercel ${target}...`);
  const deploymentUrl = await deployVariant(variant);
  const alias = getAliasForVariant(variant.name);

  if (alias) {
    await run("vercel", ["alias", "set", deploymentUrl, alias]);
  }

  results.push({
    alias: alias ?? null,
    name: variant.name,
    url: alias ? `https://${alias}` : deploymentUrl
  });
}

console.log("\nDeploy variants complete:");
for (const result of results) {
  console.log(`- ${result.name}: ${result.url}`);
}

async function deployVariant(variant) {
  const commandArgs = [
    "deploy",
    "--yes",
    "--target",
    target,
    "--meta",
    `demoVariant=${variant.name}`
  ];

  if (force) {
    commandArgs.push("--force");
  }

  for (const [key, value] of Object.entries(variant.env)) {
    commandArgs.push("--build-env", `${key}=${value}`);
    commandArgs.push("--env", `${key}=${value}`);
  }

  const output = await run("vercel", commandArgs);
  const deploymentUrl = extractDeploymentUrl(output);

  if (!deploymentUrl) {
    throw new Error(`Vercel deploy finished but no deployment URL was found.`);
  }

  return deploymentUrl;
}

function getVariants(value) {
  const allVariants = {
    portfolio: {
      env: {
        NEXT_PUBLIC_UPWORK_SAFE_MODE: "false"
      },
      name: "portfolio"
    },
    upwork: {
      env: {
        DEMO_ASSISTANT_PRESET_ONLY: "true",
        NEXT_PUBLIC_CONTACT_EMAIL: "",
        NEXT_PUBLIC_DEMO_ASSISTANT_PRESET_ONLY: "true",
        NEXT_PUBLIC_DEVELOPER_NAME: "",
        NEXT_PUBLIC_LINKEDIN_URL: "",
        NEXT_PUBLIC_STUDIO_NAME: "",
        NEXT_PUBLIC_UPWORK_SAFE_MODE: "true",
        NEXT_PUBLIC_WEBSITE_URL: ""
      },
      name: "upwork"
    }
  };

  if (value === "all") {
    return [allVariants.portfolio, allVariants.upwork];
  }

  if (value === "portfolio" || value === "upwork") {
    return [allVariants[value]];
  }

  throw new Error(`Unknown variant "${value}". Use portfolio, upwork, or all.`);
}

function getAliasForVariant(variantName) {
  if (variantName === "portfolio") {
    return (
      process.env.VERCEL_PORTFOLIO_ALIAS ||
      "lead-dashboard-portfolio.vercel.app"
    );
  }

  if (variantName === "upwork") {
    return (
      process.env.VERCEL_UPWORK_ALIAS || "lead-dashboard-upwork.vercel.app"
    );
  }

  return null;
}

function extractDeploymentUrl(output) {
  const matches = output.match(/https:\/\/[^\s"',)]+/g) ?? [];

  return (
    matches.findLast((url) => url.includes(".vercel.app")) ??
    matches.findLast((url) => !url.includes("api.vercel.com")) ??
    null
  );
}

function run(command, commandArgs) {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(command, commandArgs, {
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let output = "";

    child.stdout.on("data", (chunk) => {
      const text = chunk.toString();
      output += text;
      process.stdout.write(text);
    });

    child.stderr.on("data", (chunk) => {
      const text = chunk.toString();
      output += text;
      process.stderr.write(text);
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolvePromise(output);
        return;
      }

      rejectPromise(
        new Error(
          `${command} ${commandArgs.join(" ")} failed with code ${code}`
        )
      );
    });
  });
}

function parseArgs(values) {
  const parsed = {};

  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];

    if (!value.startsWith("--")) {
      continue;
    }

    const [rawKey, inlineValue] = value.slice(2).split("=");
    const nextValue = values[index + 1];

    parsed[rawKey] = inlineValue ?? nextValue ?? true;

    if (inlineValue === undefined && nextValue && !nextValue.startsWith("--")) {
      index += 1;
    }
  }

  return parsed;
}
