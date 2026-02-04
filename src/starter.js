#!/usr/bin/env node

import { parseArgs } from "./lib/cli.js";
import { getUserInput } from "./lib/prompts.js";
import { scaffoldProject } from "./lib/scaffold.js";

// Main execution
const args = process.argv.slice(2);
const options = parseArgs(args);
const finalOptions = getUserInput(options);

scaffoldProject(finalOptions, import.meta.url);
