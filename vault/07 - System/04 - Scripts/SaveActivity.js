const file = app.workspace.getActiveFile();

if (!file || file.extension !== "md") {
  new Notice("Open your daily journal note first.");
  return;
}

const fm = app.metadataCache.getFileCache(file)?.frontmatter;

if (!fm) {
  new Notice("Could not read frontmatter.");
  return;
}

const domain = String(fm["activity-domain"] ?? "").trim();
const projectRaw = String(fm["activity-project"] ?? "").trim();
const minutes = Number(fm["activity-minutes"]);
const description = String(fm["activity-description"] ?? "")
  .replace(/\s+/g, " ")
  .trim();

if (!["Body", "Mind", "Finance", "Relationship"].includes(domain)) {
  new Notice("Choose a valid domain.");
  return;
}

if (!projectRaw) {
  new Notice("Select an Orbit project.");
  return;
}

if (!Number.isInteger(minutes) || minutes <= 0) {
  new Notice("Enter a positive whole number of minutes.");
  return;
}

if (!description) {
  new Notice("Enter an activity description.");
  return;
}

const selected = projectRaw
  .replace(/^\[\[/, "")
  .replace(/\]\]$/, "")
  .split("|")[0]
  .replace(/\.md$/, "")
  .trim()
  .replace(/\\/g, "/");

const orbitFiles = app.vault.getMarkdownFiles().filter(
  f => f.path.startsWith("03 - Orbit/")
);

const projectFile = orbitFiles.find(f =>
  f.path.replace(/\.md$/, "") === selected ||
  f.basename === selected
);

if (!projectFile) {
  new Notice(`Orbit project not found: ${projectRaw}`);
  return;
}

const projectLink = `[[${projectFile.path.replace(/\.md$/, "")}]]`;
const safeDescription = description.replace(/\[/g, "\\[").replace(/\]/g, "\\]");

const record =
  `- ${safeDescription} ` +
  `[domain:: ${domain}] ` +
  `[project:: ${projectLink}] ` +
  `[minutes:: ${minutes}]`;

try {
  await app.vault.process(file, content => {
    let updated = content.trimEnd();

    if (!/^## Activity Log\s*$/m.test(updated)) {
      updated += "\n\n## Activity Log";
    }

    return `${updated}\n${record}\n`;
  });

  await app.fileManager.processFrontMatter(file, frontmatter => {
    frontmatter["activity-domain"] = "";
    frontmatter["activity-project"] = "";
    frontmatter["activity-minutes"] = null;
    frontmatter["activity-description"] = "";
  });

  new Notice(`Activity saved: ${minutes} minutes — ${projectFile.basename}`);
} catch (error) {
  console.error("KIOMARS SaveActivity error:", error);
  new Notice("Save failed. Check the developer console.");
}