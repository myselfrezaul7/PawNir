#!/usr/bin/env node
/**
 * Cross-platform launcher for the OpenNext Cloudflare CLI.
 *
 * On Windows, unprivileged symlink creation fails with EPERM when OpenNext
 * recreates pnpm's standalone package junctions. The standalone junctions also
 * store absolute paths back into `.next/standalone`, so copied links must be
 * remapped to the corresponding `.open-next/server-functions/<name>` path to
 * keep the bundle self-contained and patches effective.
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire, syncBuiltinESMExports } from "node:module";
import { pathToFileURL } from "node:url";

if (process.platform === "win32") {
  const originalSymlinkSync = fs.symlinkSync;
  const standaloneRoot = path.join(process.cwd(), ".next", "standalone");

  function remapStandaloneTarget(resolvedTarget, linkPath) {
    const relativeTarget = path.relative(standaloneRoot, resolvedTarget);
    if (relativeTarget.startsWith("..") || path.isAbsolute(relativeTarget)) {
      return null;
    }

    const marker = `${path.sep}server-functions${path.sep}`;
    const markerIndex = linkPath.indexOf(marker);
    if (markerIndex === -1) return null;

    const outputNextRoot = linkPath.slice(0, markerIndex);
    const afterMarker = linkPath.slice(markerIndex + marker.length);
    const functionName = afterMarker.split(path.sep)[0];
    if (!functionName) return null;

    const outputRoot = path.join(outputNextRoot, "server-functions", functionName);
    return path.join(outputRoot, relativeTarget);
  }

  fs.symlinkSync = function symlinkSyncWithWindowsFallback(target, linkPath, type) {
    try {
      return originalSymlinkSync(target, linkPath, type);
    } catch (error) {
      if (
        !error ||
        error.code !== "EPERM" ||
        typeof target !== "string" ||
        typeof linkPath !== "string"
      ) {
        throw error;
      }

      const resolvedTarget = path.resolve(path.dirname(linkPath), target);
      const stats = fs.statSync(resolvedTarget);

      if (stats.isDirectory()) {
        const remappedTarget = remapStandaloneTarget(resolvedTarget, linkPath);
        return originalSymlinkSync(remappedTarget ?? resolvedTarget, linkPath, "junction");
      }
      if (stats.isFile()) {
        return fs.copyFileSync(resolvedTarget, linkPath);
      }
      throw error;
    }
  };

  syncBuiltinESMExports();
}

const require = createRequire(import.meta.url);
const cliEntry = path.resolve(
  path.dirname(require.resolve("@opennextjs/cloudflare")),
  "../cli/index.js",
);

import(pathToFileURL(cliEntry).href).catch((error) => {
  console.error(error);
  process.exit(1);
});
