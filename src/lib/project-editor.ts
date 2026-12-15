import { createHash, randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import sharp from "sharp";
import { media } from "../content/media";
import type { ArticleSection, ContentBlock, Project, WritingEntry } from "@/content/types";
import { isYearOnlyProjectPeriod } from "../content/project-dates";

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 50_000_000;
const MAX_BODY_BYTES = 1024 * 1024;
const projectFields = new Set(["title", "summary", "period", "role", "outcome", "status", "tags", "sections"]);
const writingFields = new Set(["title", "subtitle", "summary", "body", "tags", "sections"]);
const statuses = new Set(["In progress", "Completed", "Paused", "Archived"]);
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class ProjectEditorError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = "ProjectEditorError"; }
}
function fail(status: number, message: string): never { throw new ProjectEditorError(status, message); }
function object(value: unknown, label: string): asserts value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail(400, `${label} must be an object.`);
}
function keys(value: Record<string, unknown>, allowed: string[], label: string) {
  if (Object.keys(value).some(key => !allowed.includes(key))) fail(400, `${label} has unsupported fields.`);
}
function text(value: unknown, label: string, maximum: number, optional = false): asserts value is string {
  if (optional && value === undefined) return;
  if (typeof value !== "string" || !value.trim() || value.length > maximum) fail(400, `${label} must contain 1–${maximum} characters.`);
}
function rejectUnsafeKeys(value: unknown) {
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if (["__proto__", "constructor", "prototype"].includes(key)) fail(400, "Unsupported content field.");
    rejectUnsafeKeys(child);
  }
}
function revision(source: string) { return createHash("sha256").update(source).digest("hex"); }
type ImageBlock = Extract<ContentBlock, { type: "image" }>;
type EditableRecord = Project | WritingEntry;

/*
 * Each kind of content the editor opens: one canonical file per record in `directory`, written as
 * `import type { <type> } from "../types";`, `const <variable>: <type> = <JSON>;`, `export default <variable>;` and
 * nothing else, so a record is read with JSON.parse and never evaluated. The save request and read response carry the
 * record under `variable` ({ project, revision } or { entry, revision }); uploads go to /images/<folder>/uploads/<slug>/.
 */
type Kind<T extends EditableRecord> = {
  noun: "project" | "article";
  directory: string;
  type: "Project" | "WritingEntry";
  variable: "project" | "entry";
  folder: "projects" | "writing";
  validate: (incoming: unknown, original: T) => T;
};
const uploadBase = (folder: string, slug: string) => `/images/${folder}/uploads/${slug}/`;
const capitalised = (noun: string) => noun[0].toUpperCase() + noun.slice(1);

function parseSource<T extends EditableRecord>(kind: Kind<T>, source: string): T {
  const pattern = new RegExp(`^\\s*import type \\{ ${kind.type} \\} from ["']\\.\\./types["'];\\s*const ${kind.variable}: ${kind.type} = ([\\s\\S]+);\\s*export default ${kind.variable};\\s*$`);
  const match = pattern.exec(source);
  if (!match) fail(500, `This ${kind.noun} uses an unsupported source format. Edit it in the source file first.`);
  try {
    const record: unknown = JSON.parse(match[1]);
    object(record, capitalised(kind.noun));
    if (typeof record.slug !== "string" || !idPattern.test(record.slug) || typeof record.title !== "string" || !Array.isArray(record.sections)) throw new Error(`Invalid ${kind.noun}`);
    return record as unknown as T;
  } catch { return fail(500, `The ${kind.noun} source could not be read as JSON. No changes were made.`); }
}

function validateImage(block: Record<string, unknown>, base: string, originalSources: Set<string>) {
  keys(block, ["type", "src", "alt", "caption", "width", "technical", "dimensions"], "Image");
  text(block.src, "Image source", 1024);
  const isUpload = block.src.startsWith(base) && /^[0-9a-f]{64}\.webp$/.test(block.src.slice(base.length));
  if (!isUpload && !originalSources.has(block.src) && !Object.prototype.hasOwnProperty.call(media, block.src)) fail(400, "Choose an existing image or upload a file.");
  text(block.alt, "Image description", 3000, true);
  text(block.caption, "Image caption", 3000, true);
  if (block.width !== undefined && block.width !== "half" && block.width !== "full") fail(400, "Choose a full or half-width image.");
  if (block.technical !== undefined && typeof block.technical !== "boolean") fail(400, "Invalid technical image setting.");
  if (isUpload || block.dimensions !== undefined) {
    object(block.dimensions, "Image dimensions");
    keys(block.dimensions, ["width", "height"], "Image dimensions");
    for (const value of [block.dimensions.width, block.dimensions.height])
      if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1 || value > MAX_IMAGE_PIXELS) fail(400, "Invalid image dimensions.");
    if (!isUpload && !isDeepStrictEqual(block.dimensions, media[block.src])) fail(400, "Image dimensions do not match the selected asset.");
  }
}

/** Checks the fields the editor may not change, then the tags; returns the incoming record as an object. */
function validateFields(incoming: unknown, original: EditableRecord, mutable: Set<string>, message: string): Record<string, unknown> {
  rejectUnsafeKeys(incoming);
  object(incoming, "Content");
  const oldImmutable = Object.fromEntries(Object.entries(original).filter(([key]) => !mutable.has(key)));
  const newImmutable = Object.fromEntries(Object.entries(incoming).filter(([key]) => !mutable.has(key)));
  if (!isDeepStrictEqual(newImmutable, oldImmutable)) fail(400, message);
  if (!Array.isArray(incoming.tags) || incoming.tags.length > 40) fail(400, "Use at most 40 tags.");
  incoming.tags.forEach(tag => text(tag, "Tag", 100));
  return incoming;
}

export function validateProjectUpdate(incoming: unknown, original: Project): Project {
  const project = validateFields(incoming, original, projectFields, "Project identity, publication date, links and cover images cannot be changed here.");
  for (const [key, max] of [["title", 200], ["summary", 3000], ["period", 200], ["role", 500], ["outcome", 5000]] as const) text(project[key], key, max);
  if (!isYearOnlyProjectPeriod(project.period)) fail(400, "Use a year or an ascending year range for the period, such as 2026 or 2025–2026.");
  if (typeof project.status !== "string" || !statuses.has(project.status)) fail(400, "Choose a valid project status.");
  validateSections(project.sections, original.sections, uploadBase("projects", original.slug));
  return project as unknown as Project;
}

export function validateWritingUpdate(incoming: unknown, original: WritingEntry): WritingEntry {
  const entry = validateFields(incoming, original, writingFields, "An article's address, dates, pin and banner cannot be changed here.");
  for (const [key, max] of [["title", 200], ["summary", 3000], ["body", 10000]] as const) text(entry[key], key, max);
  text(entry.subtitle, "Subtitle", 300, true);
  validateSections(entry.sections, original.sections, uploadBase("writing", original.slug));
  return entry as unknown as WritingEntry;
}

function validateSections(sections: unknown, originalSections: ArticleSection[], base: string) {
  if (!Array.isArray(sections) || sections.length < 1 || sections.length > 80) fail(400, "Keep between 1 and 80 sections.");
  const originalBlocks = originalSections.flatMap(section => section.blocks);
  const originalSources = new Set(originalBlocks.filter(block => block.type === "image").map(block => block.src));
  const diagrams = originalBlocks.filter(block => block.type === "diagram");
  const ids = new Set<string>();
  for (const section of sections) {
    object(section, "Section"); keys(section, ["id", "title", "navTitle", "hideTitle", "blocks"], "Section");
    text(section.id, "Section ID", 100);
    if (!idPattern.test(section.id) || ids.has(section.id)) fail(400, "Section IDs must be unique lowercase words separated by hyphens.");
    ids.add(section.id);
    if (section.hideTitle !== undefined && typeof section.hideTitle !== "boolean") fail(400, "Invalid section heading visibility.");
    text(section.title, "Section title", 300); text(section.navTitle, "Navigation label", 40, true);
    if (!Array.isArray(section.blocks) || section.blocks.length < 1 || section.blocks.length > 100) fail(400, "Each section needs between 1 and 100 paragraphs or media blocks.");
    for (const block of section.blocks) {
      object(block, "Content block");
      if (block.type === "text" || block.type === "latex") {
        keys(block, block.type === "text" ? ["type", "content"] : ["type", "content", "caption"], "Text block");
        text(block.content, "Paragraph", 50000); text(block.caption, "Math caption", 3000, true);
      } else if (block.type === "image") {
        validateImage(block, base, originalSources);
      } else if (block.type === "diagram") {
        const index = diagrams.findIndex(originalDiagram => isDeepStrictEqual(originalDiagram, block));
        if (index < 0) fail(400, "Existing diagrams must stay unchanged.");
        diagrams.splice(index, 1);
      } else fail(400, "Unsupported content block.");
    }
  }
  if (diagrams.length) fail(400, "Existing diagrams must be preserved.");
}

export function authorizeEditorRequest(request: Request, mutation: boolean | "image" = false, environment = process.env.NODE_ENV) {
  if (environment !== "development") fail(404, "Not found.");
  const url = new URL(request.url);
  const host = request.headers.get("host");
  if (!host || !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i.test(host) || !["http:", "https:"].includes(url.protocol) || !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname.toLowerCase())) fail(403, "The editor is available on localhost only.");
  // Next can normalize request.url to localhost even when the browser used 127.0.0.1.
  // The actual Host must still be loopback; Origin must match that exact browser origin.
  let browserOrigin: string;
  try { browserOrigin = new URL(`${url.protocol}//${host}`).origin; }
  catch { return fail(403, "The editor is available on localhost only."); }
  if (request.headers.has("origin") && request.headers.get("origin") !== browserOrigin) fail(403, "Open the editor from this local site.");
  if (mutation) {
    if (request.headers.get("origin") !== browserOrigin) fail(403, "Save from the local editor page.");
    const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (mutation === "image") {
      if (!type || !["image/jpeg", "image/png", "image/webp"].includes(type)) fail(415, "Choose a JPEG, PNG or WebP image.");
    } else if (type !== "application/json") fail(415, "Send application/json.");
    const size = request.headers.get("content-length");
    if (size !== null && (!/^\d+$/.test(size) || Number(size) > (mutation === "image" ? MAX_IMAGE_BYTES : MAX_BODY_BYTES))) fail(413, "The request is too large.");
  }
}

async function readBody(request: Request, limit: number): Promise<Buffer> {
  const reader = request.body?.getReader();
  if (!reader) fail(400, "Missing request body.");
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); fail(413, "The request is too large."); }
      chunks.push(value);
    }
    return Buffer.concat(chunks);
  } finally { reader.releaseLock(); }
}

export function readEditorImage(request: Request) { return readBody(request, MAX_IMAGE_BYTES); }

export async function readEditorPayload(request: Request): Promise<unknown> {
  try {
    return JSON.parse((await readBody(request, MAX_BODY_BYTES)).toString("utf8"));
  } catch (error) {
    if (error instanceof ProjectEditorError) throw error;
    return fail(400, "Invalid JSON content data.");
  }
}

const projectKind: Kind<Project> = { noun: "project", directory: "src/content/projects", type: "Project", variable: "project", folder: "projects", validate: validateProjectUpdate };
const writingKind: Kind<WritingEntry> = { noun: "article", directory: "src/content/writing", type: "WritingEntry", variable: "entry", folder: "writing", validate: validateWritingUpdate };

export function createProjectEditor(rootDirectory = process.cwd(), environment = process.env.NODE_ENV) {
  return createContentEditor(projectKind, rootDirectory, environment);
}
export function createWritingEditor(rootDirectory = process.cwd(), environment = process.env.NODE_ENV) {
  return createContentEditor(writingKind, rootDirectory, environment);
}

function createContentEditor<T extends EditableRecord>(kind: Kind<T>, rootDirectory: string, environment: string | undefined) {
  const directory = path.join(rootDirectory, kind.directory);
  const Noun = capitalised(kind.noun);
  const backupDirectory = path.join(rootDirectory, ".local-content-backups");
  function enabled() { if (environment !== "development") fail(404, "Not found."); }
  async function inventory() {
    enabled();
    const canonical = await fs.realpath(directory);
    const entries = await fs.readdir(directory, { withFileTypes: true });
    const records: { filename: string; source: string; record: T }[] = [];
    for (const entry of entries) {
      if (!entry.isFile() || entry.name === "index.ts" || !/^[a-z0-9-]+\.ts$/.test(entry.name)) continue;
      const filename = path.join(directory, entry.name);
      if (path.dirname(await fs.realpath(filename)) !== canonical) fail(400, `${Noun} path is outside the content directory.`);
      const source = await fs.readFile(filename, "utf8");
      const record = parseSource(kind, source);
      if (records.some(item => item.record.slug === record.slug)) fail(500, `Duplicate ${kind.noun} identity.`);
      records.push({ filename, source, record });
    }
    return records;
  }
  async function lookup(slug: string) {
    enabled();
    if (!idPattern.test(slug) || slug.length > 100) fail(404, `${Noun} not found.`);
    const value = (await inventory()).find(item => item.record.slug === slug);
    if (!value) fail(404, `${Noun} not found.`);
    return value;
  }
  const publicDirectory = path.join(rootDirectory, "public");
  async function imageDirectory(slug: string, create = false) {
    // Disallow symlinked parents before creating or reading through a path.
    let current = publicDirectory;
    for (const segment of ["", "images", kind.folder, "uploads", slug]) {
      current = path.join(current, segment);
      if (create) {
        try { await fs.mkdir(current); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error; }
      }
      const info = await fs.lstat(current).catch(() => null);
      if (!info?.isDirectory()) fail(400, `The ${kind.noun} image directory is unavailable.`);
    }
    return current;
  }
  async function verifyUploads(record: T) {
    const images = record.sections.flatMap(section => section.blocks).filter((block): block is ImageBlock => block.type === "image" && block.src.startsWith(uploadBase(kind.folder, record.slug)));
    if (!images.length) return;
    const folder = await imageDirectory(record.slug);
    const checked = new Map<string, { width: number; height: number }>();
    for (const image of images) {
      let dimensions = checked.get(image.src);
      if (!dimensions) {
        const filename = path.join(folder, path.basename(image.src));
        const info = await fs.lstat(filename).catch(() => null);
        if (!info?.isFile()) fail(400, "The uploaded image could not be found.");
        const metadata = await sharp(filename).metadata();
        dimensions = { width: metadata.width!, height: metadata.height! };
        checked.set(image.src, dimensions);
      }
      if (!isDeepStrictEqual(image.dimensions, dimensions)) fail(400, "Image dimensions do not match the uploaded file.");
    }
  }
  return {
    async list() { return (await inventory()).map(({ record }) => ({ slug: record.slug, title: record.title })).sort((a, b) => a.title.localeCompare(b.title)); },
    async read(slug: string) { const item = await lookup(slug); return { [kind.variable]: item.record, revision: revision(item.source) }; },
    async uploadImage(slug: string, bytes: Buffer): Promise<ImageBlock> {
      await lookup(slug);
      if (bytes.length > MAX_IMAGE_BYTES) fail(413, "Choose an image under 12 MiB.");
      let result;
      try {
        const input = sharp(bytes, { limitInputPixels: MAX_IMAGE_PIXELS });
        const metadata = await input.metadata();
        if (!metadata.format || !["jpeg", "png", "webp"].includes(metadata.format) || (metadata.pages ?? 1) > 1) fail(415, "Choose a still JPEG, PNG or WebP image.");
        result = await input.rotate().webp({ quality: 90 }).toBuffer({ resolveWithObject: true });
      } catch (error) {
        if (error instanceof ProjectEditorError) throw error;
        return fail(400, "The image could not be read. Choose a still image under 50 megapixels.");
      }
      const folder = await imageDirectory(slug, true);
      const name = createHash("sha256").update(result.data).digest("hex") + ".webp";
      const temporary = path.join(folder, "." + randomUUID() + ".tmp");
      await fs.writeFile(temporary, result.data, { flag: "wx" });
      try {
        try { await fs.link(temporary, path.join(folder, name)); }
        catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
          if (!(await fs.lstat(path.join(folder, name))).isFile()) fail(400, "The image destination is unavailable.");
        }
      } finally { await fs.unlink(temporary); }
      return { type: "image", src: uploadBase(kind.folder, slug) + name, dimensions: { width: result.info.width, height: result.info.height } };
    },
    async save(slug: string, payload: unknown) {
      const item = await lookup(slug);
      object(payload, "Save request"); keys(payload, [kind.variable, "revision"], "Save request");
      if (typeof payload.revision !== "string" || !/^[a-f0-9]{64}$/.test(payload.revision)) fail(400, `Missing ${kind.noun} revision. Reload the ${kind.noun} first.`);
      await fs.mkdir(backupDirectory, { recursive: true, mode: 0o700 });
      const backupInfo = await fs.lstat(backupDirectory);
      if (!backupInfo.isDirectory() || backupInfo.isSymbolicLink()) fail(400, "The backup directory must be a local directory.");
      const lockFilename = path.join(backupDirectory, `${kind.folder}-${path.basename(item.filename)}.lock`);
      let lock;
      try { lock = await fs.open(lockFilename, "wx", 0o600); }
      catch (error) { if ((error as NodeJS.ErrnoException).code === "EEXIST") fail(409, "Another save is in progress. Try again."); throw error; }
      let temporary: string | undefined;
      try {
        // Re-read inside the cross-process lock. No stale browser save overwrites a VS Code save.
        const currentSource = await fs.readFile(item.filename, "utf8");
        if (revision(currentSource) !== payload.revision) fail(409, `This ${kind.noun} changed since you opened it. Reload before saving; your draft has not been saved.`);
        const current = parseSource(kind, currentSource);
        const saved = kind.validate(payload[kind.variable], current);
        await verifyUploads(saved);
        const output = `import type { ${kind.type} } from "../types";\n\nconst ${kind.variable}: ${kind.type} = ${JSON.stringify(saved, null, 2)};\n\nexport default ${kind.variable};\n`;
        const token = `${new Date().toISOString().replace(/[:.]/g, "-")}-${randomUUID()}`;
        const backup = path.join(backupDirectory, `${kind.folder}-${current.slug}-${token}.ts.bak`);
        await fs.writeFile(backup, currentSource, { flag: "wx", mode: 0o600 });
        temporary = path.join(directory, `.${path.basename(item.filename)}-${token}.tmp`);
        await fs.writeFile(temporary, output, { flag: "wx", mode: 0o600 });
        if (revision(await fs.readFile(item.filename, "utf8")) !== payload.revision) fail(409, "The source changed during this save. Reload before saving again.");
        await fs.rename(temporary, item.filename); temporary = undefined;
        return { [kind.variable]: saved, revision: revision(output) };
      } finally {
        if (temporary) await fs.unlink(temporary).catch(() => {});
        await lock.close();
        await fs.unlink(lockFilename).catch(() => {});
      }
    },
  };
}

export function editorErrorResponse(error: unknown) {
  const known = error instanceof ProjectEditorError;
  return Response.json({ error: known ? error.message : "The editor could not complete this request. No successful save was confirmed." }, { status: known ? error.status : 500, headers: { "Cache-Control": "no-store" } });
}
