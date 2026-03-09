#!/usr/bin/env node

/**
 * altsportsleagues-mcp MCP Server — npm wrapper
 *
 * Installs the Python package via uvx/pipx and runs it.
 * Usage: npx altsportsleagues-mcp
 */

const { execSync, spawn } = require("child_process");

function findPython() {
  for (const cmd of ["uvx", "pipx", "python3", "python"]) {
    try {
      execSync(`which ${cmd}`, { stdio: "ignore" });
      return cmd;
    } catch {}
  }
  return null;
}

function main() {
  const args = process.argv.slice(2);
  const runner = findPython();

  if (!runner) {
    console.error(
      "Error: Python 3.11+ required. Install from https://python.org or via \`brew install python\`"
    );
    process.exit(1);
  }

  let cmd, cmdArgs;

  if (runner === "uvx") {
    cmd = "uvx";
    cmdArgs = ["altsportsleagues-mcp", ...args];
  } else if (runner === "pipx") {
    cmd = "pipx";
    cmdArgs = ["run", "altsportsleagues-mcp", ...args];
  } else {
    cmd = runner;
    cmdArgs = ["-m", "altsportsleagues_mcp.server", ...args];

    try {
      execSync(`${runner} -c "import altsportsleagues_mcp"`, { stdio: "ignore" });
    } catch {
      console.error("Installing altsportsleagues-mcp...");
      try {
        execSync(`${runner} -m pip install altsportsleagues-mcp`, {
          stdio: "inherit",
        });
      } catch (e) {
        console.error("Failed to install altsportsleagues-mcp:", e.message);
        process.exit(1);
      }
    }
  }

  const child = spawn(cmd, cmdArgs, {
    stdio: "inherit",
    env: process.env,
  });

  child.on("exit", (code) => process.exit(code ?? 0));
  child.on("error", (err) => {
    console.error(`Failed to start: ${err.message}`);
    process.exit(1);
  });
}

main();
