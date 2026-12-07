const major = Number(process.versions.node.split(".")[0]);

if (major !== 24) {
  console.error(`Proofr requires Node.js 24. Current version: ${process.versions.node}. Run npm ci to install the project runtime, then use npm run dev. Check it with npm run runtime.`);
  process.exit(1);
}
