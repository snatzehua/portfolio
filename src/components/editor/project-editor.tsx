"use client";

import Link from "next/link";
import { projectPath } from "@/content/project-path";
import { useEffect, useRef, useState } from "react";
import ArticlePage from "@/components/article/article-page";
import { projectCover } from "@/content/project-covers";
import type { ArticleSection, ContentBlock, Project, WritingEntry } from "@/content/types";
import { isYearOnlyProjectPeriod } from "@/content/project-dates";
import { hasFullProjectWriteup } from "@/content/project-writeups";
import { useEditorReorder } from "./editor-reorder";
import { AddImage, EditorImage } from "./editor-image-controls";
import "./project-editor.css";

/*
 * The local editor opens Projects or Writing (chosen in the toolbar). Each kind has its own API (see
 * src/lib/project-editor.ts), list key, record key in read/save bodies, and query parameter (?project= or ?writing=).
 */
type Kind = "projects" | "writing";
type Item = Project | WritingEntry;
type Option = { slug: string; title: string };
type Loaded = { kind: Kind; item: Item; revision: string };
const kinds = {
  projects: { label: "Projects", noun: "project", api: "/api/editor/projects", list: "projects", key: "project", param: "project" },
  writing: { label: "Writing", noun: "article", api: "/api/editor/writing", list: "entries", key: "entry", param: "writing" },
} as const;
const kindOrder: Kind[] = ["projects", "writing"];
const preferred = ["crop-yield-research", "please-help-me", "careersphere"];
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));
/*
 * Unsaved drafts are mirrored to localStorage on every change, so a rejected save (409), a reload or a closed tab
 * never loses work: opening the item again offers the stored draft back. A successful save clears it.
 */
type StoredDraft = { draft: Item; tagsText: string; revision: string; storedAt: string };
type Recovery = StoredDraft & { kind: Kind; slug: string };
const draftKey = (kind: Kind, slug: string) => `portfolio-editor-draft:${kind}:${slug}`;
function readStoredDraft(kind: Kind, slug: string): StoredDraft | undefined {
  try {
    const stored = JSON.parse(window.localStorage.getItem(draftKey(kind, slug)) ?? "null") as StoredDraft | null;
    return stored && typeof stored === "object" && stored.draft && typeof stored.revision === "string" ? stored : undefined;
  } catch { return undefined; }
}
function writeStoredDraft(kind: Kind, slug: string, value: StoredDraft | undefined) {
  try {
    if (value) window.localStorage.setItem(draftKey(kind, slug), JSON.stringify(value));
    else window.localStorage.removeItem(draftKey(kind, slug));
  } catch { /* storage unavailable or full: the beforeunload guard still applies */ }
}
const hasDiagram = (section: ArticleSection) => section.blocks.some(block => block.type === "diagram");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: "no-store", ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(body.error ?? `Request failed (${response.status}).`), { status: response.status });
  return body;
}

export default function ProjectEditor() {
  const [kind, setKind] = useState<Kind>("projects");
  const [lists, setLists] = useState<Record<Kind, Option[]>>({ projects: [], writing: [] });
  const [listErrors, setListErrors] = useState<Partial<Record<Kind, string>>>({});
  const [document, setDocument] = useState<Loaded>();
  const [draft, setDraft] = useState<Item>();
  const [tagsText, setTagsText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [conflict, setConflict] = useState(false);
  const [recovery, setRecovery] = useState<Recovery>();
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const loadSequence = useRef(0);
  const lastOpened = useRef<Partial<Record<Kind, string>>>({});
  const editor = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const dirty = !!draft && !!document && JSON.stringify(draft) !== JSON.stringify(document.item);
  const config = kinds[kind];
  const noun = document ? kinds[document.kind].noun : config.noun;

  useEffect(() => {
    const element = toolbar.current;
    if (!element) return;
    const update = () => editor.current?.style.setProperty("--editor-toolbar-height", `${element.getBoundingClientRect().height}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  async function load(next: Kind, slug: string) {
    const sequence = ++loadSequence.current;
    const { api, key, param } = kinds[next];
    setLoading(true); setError(""); setNotice(""); setConflict(false);
    try {
      const result = await request<Record<string, unknown> & { revision: string }>(`${api}/${encodeURIComponent(slug)}`);
      if (sequence !== loadSequence.current) return;
      const item = result[key] as Item;
      lastOpened.current[next] = item.slug;
      const stored = readStoredDraft(next, item.slug);
      if (stored && JSON.stringify(stored.draft) !== JSON.stringify(item)) setRecovery({ ...stored, kind: next, slug: item.slug });
      else { setRecovery(undefined); if (stored) writeStoredDraft(next, item.slug, undefined); }
      setDocument({ kind: next, item, revision: result.revision }); setDraft(clone(item)); setTagsText(item.tags.join(", "));
      const url = new URL(window.location.href);
      for (const other of kindOrder) url.searchParams.delete(kinds[other].param);
      url.searchParams.set(param, slug);
      window.history.replaceState(null, "", url);
    } catch (reason) {
      if (sequence === loadSequence.current) setError((reason as Error).message);
    } finally { if (sequence === loadSequence.current) setLoading(false); }
  }

  useEffect(() => {
    let active = true;
    const pendingLoads = loadSequence;
    void Promise.allSettled(kindOrder.map(item => request<Record<string, Option[]>>(kinds[item].api))).then(results => {
      if (!active) return;
      const loaded: Record<Kind, Option[]> = { projects: [], writing: [] };
      const failures: Partial<Record<Kind, string>> = {};
      results.forEach((result, index) => {
        const item = kindOrder[index];
        if (result.status === "rejected") { failures[item] = (result.reason as Error).message; return; }
        loaded[item] = [...(result.value[kinds[item].list] ?? [])];
      });
      loaded.projects.sort((a, b) => {
        const ai = preferred.indexOf(a.slug), bi = preferred.indexOf(b.slug);
        return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi) || a.title.localeCompare(b.title);
      });
      setLists(loaded); setListErrors(failures);
      const search = new URLSearchParams(window.location.search);
      const start: Kind = search.has(kinds.writing.param) ? "writing" : "projects";
      setKind(start);
      const requested = search.get(kinds[start].param);
      const first = loaded[start].find(item => item.slug === requested) ?? loaded[start][0];
      if (first) void load(start, first.slug);
      else { setError(failures[start] ?? `No ${kinds[start].noun}s were found.`); setLoading(false); }
    });
    return () => { active = false; pendingLoads.current++; };
  }, []);

  // Mirror the draft while it differs from the saved file; leave a stored draft alone until its restore offer is answered.
  useEffect(() => {
    if (!document || !draft || draft.slug !== document.item.slug) return;
    if (recovery && recovery.kind === document.kind && recovery.slug === document.item.slug) return;
    writeStoredDraft(document.kind, document.item.slug, dirty ? { draft, tagsText, revision: document.revision, storedAt: new Date().toISOString() } : undefined);
  }, [document, draft, tagsText, dirty, recovery]);

  function restoreDraft() {
    if (!recovery || !document || recovery.kind !== document.kind || recovery.slug !== document.item.slug) return;
    setDraft(clone(recovery.draft)); setTagsText(recovery.tagsText); setRecovery(undefined); setError(""); setConflict(false);
    setNotice(recovery.revision === document.revision ? "Draft restored. Save to keep it." : `Draft restored. The saved ${noun} changed after this draft was made, so saving replaces those changes; download the draft first if you want to combine them.`);
  }
  function discardRecovery() {
    if (!recovery) return;
    writeStoredDraft(recovery.kind, recovery.slug, undefined); setRecovery(undefined);
  }

  useEffect(() => {
    if (!dirty) return;
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    const guardNavigation = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (!target || target.target === "_blank" || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = target.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (!window.confirm("You have unsaved changes. Leave this editor without saving?")) { event.preventDefault(); event.stopPropagation(); }
    };
    window.addEventListener("beforeunload", guard);
    window.document.addEventListener("click", guardNavigation, true);
    return () => { window.removeEventListener("beforeunload", guard); window.document.removeEventListener("click", guardNavigation, true); };
  }, [dirty]);

  function switchKind(next: Kind) {
    if (next === kind || saving) return;
    if (dirty && !window.confirm(`Discard unsaved changes and switch to ${kinds[next].label}?`)) return;
    const options = lists[next];
    const slug = lastOpened.current[next] ?? options[0]?.slug;
    setKind(next); setDocument(undefined); setDraft(undefined); setNotice(""); setConflict(false);
    if (slug) void load(next, slug);
    else { loadSequence.current++; setLoading(false); setError(listErrors[next] ?? `No ${kinds[next].noun}s were found.`); }
  }
  function edit(change: Partial<Project> | Partial<WritingEntry>) { setDraft(current => current ? { ...current, ...change } as Item : current); setNotice(""); }
  function editSection(index: number, change: Partial<ArticleSection>) {
    if (!draft) return;
    edit({ sections: draft.sections.map((section, i) => i === index ? { ...section, ...change } : section) });
  }
  function editBlock(sectionIndex: number, blockIndex: number, change: Partial<ContentBlock>) {
    if (!draft) return;
    const section = draft.sections[sectionIndex];
    editSection(sectionIndex, { blocks: section.blocks.map((block, i) => i === blockIndex ? { ...block, ...change } as ContentBlock : block) });
  }
  const order = useEditorReorder(draft?.sections ?? [], sections => edit({ sections }));
  /* Quick insert: an empty paragraph at `at` in a section, with the cursor put in it once it renders. */
  const [focusBlock, setFocusBlock] = useState<string | null>(null);
  function insertParagraph(sectionIndex: number, at: number) {
    if (!draft) return;
    const section = draft.sections[sectionIndex];
    editSection(sectionIndex, { blocks: [...section.blocks.slice(0, at), { type: "text", content: "" }, ...section.blocks.slice(at)] });
    setFocusBlock(`${section.id}:${at}`);
  }
  useEffect(() => {
    if (!focusBlock) return;
    editor.current?.querySelector<HTMLTextAreaElement>(`[data-block="${CSS.escape(focusBlock)}"] textarea`)?.focus();
    setFocusBlock(null);
  }, [focusBlock]);
  function appendImage(slug: string, sectionId: string, image: Extract<ContentBlock, { type: "image" }>) {
    setDraft(current => {
      if (!current || current.slug !== slug) return current;
      return { ...current, sections: current.sections.map(section => section.id === sectionId
        ? { ...section, blocks: [...section.blocks, image] } : section) };
    });
    setNotice("");
  }
  function addSection() {
    if (!draft) return;
    const id = `section-${crypto.randomUUID()}`;
    edit({ sections: [...draft.sections, { id, title: "New section", blocks: [{ type: "text", content: "[Draft]" }] }] });
  }
  function reload() {
    if (!document || (dirty && !conflict && !window.confirm("Load the latest saved version? Your draft stays in this browser and is offered back after loading."))) return;
    void load(document.kind, document.item.slug);
  }
  function downloadDraft(item: Item | undefined = draft) {
    if (!item || !document) return;
    const intro = document.kind === "writing" ? (item as WritingEntry).body : item.summary;
    const text = [`# ${item.title}`, intro, ...item.sections.flatMap(section => [`## ${section.title}`, ...section.blocks.filter(block => block.type === "text" || block.type === "latex").map(block => block.content)])].join("\n\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = window.document.createElement("a"); link.href = url; link.download = `${item.slug}-draft.txt`; link.click(); URL.revokeObjectURL(url);
  }
  async function save() {
    if (!draft || !document || saving) return;
    if (document.kind === "projects" && !isYearOnlyProjectPeriod((draft as Project).period)) {
      setError("Use a year or an ascending year range for the period, such as 2026 or 2025–2026.");
      return;
    }
    const { api, key } = kinds[document.kind];
    // Paragraphs left blank (an insert never typed into) are dropped, as long as their section keeps a block.
    let cleaned = draft;
    if (draft.sections.some(section => section.blocks.some(block => block.type === "text" && !block.content.trim()))) {
      cleaned = { ...draft, sections: draft.sections.map(section => {
        const blocks = section.blocks.filter(block => block.type !== "text" || block.content.trim());
        return blocks.length ? { ...section, blocks } : section;
      }) } as Item;
      setDraft(cleaned);
    }
    const submitted = clone(cleaned);
    setSaving(true); setError(""); setNotice("");
    try {
      const result = await request<Record<string, unknown> & { revision: string }>(`${api}/${encodeURIComponent(document.item.slug)}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [key]: submitted, revision: document.revision }) });
      const saved = result[key] as Item;
      setDocument({ kind: document.kind, item: saved, revision: result.revision });
      // Preserve typing that happens while the save is in flight.
      setDraft(current => JSON.stringify(current) === JSON.stringify(submitted) ? clone(saved) : current);
      setLists(current => ({ ...current, [document.kind]: current[document.kind].map(item => item.slug === saved.slug ? { ...item, title: saved.title } : item) }));
      setConflict(false); setNotice("Saved. A backup of the previous version is available locally.");
    } catch (reason) {
      const failure = reason as Error & { status?: number };
      setConflict(failure.status === 409);
      setError(failure.status === 409 ? `This ${noun} changed outside the editor, so it was not saved. Your draft is kept in this browser: load the latest version and the editor offers it back, or download it to combine your edits by hand.` : failure.message);
    } finally { setSaving(false); }
  }

  const project = document?.kind === "projects" ? draft as Project | undefined : undefined;
  const entry = document?.kind === "writing" ? draft as WritingEntry | undefined : undefined;
  const savedPath = document && (document.kind === "projects" ? projectPath(document.item as Project) : `/writing/${document.item.slug}`);
  const tagsField = <label>Topics, separated by commas<input value={tagsText} onChange={event => { setTagsText(event.target.value); edit({ tags: event.target.value.split(",").map(tag => tag.trim()).filter(Boolean) }); }} /></label>;

  return <div className="project-editor" ref={editor}>
    <header className="editor-heading"><div><p className="editor-kicker">Local workspace</p><h1>Edit {kind === "projects" ? "projects" : "writing"}</h1><p>Drag the handles or use the arrows to reorder sections and their contents.</p></div></header>
    <div className="editor-actions" ref={toolbar}>
      <div className="editor-picker">
        <div className="editor-kind-switch" role="group" aria-label="Content to edit">{kindOrder.map(item => <button key={item} type="button" aria-pressed={kind === item} disabled={saving} onClick={() => switchKind(item)}>{kinds[item].label}</button>)}</div>
        <label className="editor-project-select">{config.noun === "project" ? "Project" : "Article"}<select aria-label={config.noun === "project" ? "Project" : "Article"} value={document?.kind === kind ? document.item.slug : ""} disabled={!lists[kind].length || loading || saving} onChange={event => { if (!dirty || window.confirm(`Discard unsaved changes and switch ${config.noun}s?`)) void load(kind, event.target.value); }}>
          {document?.kind !== kind && <option value="">Choose {config.noun === "project" ? "a project" : "an article"}</option>}{lists[kind].map(option => <option key={option.slug} value={option.slug}>{option.title}</option>)}
        </select></label>
      </div>
      <div className="editor-save-actions"><span className="editor-save-state" aria-live="polite">{saving ? "Saving…" : dirty ? "Unsaved changes" : document ? "All changes saved" : ""}</span><button type="button" className="editor-primary-button" disabled={!dirty || loading || saving || conflict} onClick={save}>{saving ? "Saving…" : "Save changes"}</button>{savedPath && <Link href={savedPath} target="_blank" rel="noopener noreferrer">Open saved page ↗</Link>}</div>
    </div>
    {error && <div role="alert" className="editor-error"><p>{error}</p>{conflict && <div className="editor-inline-actions"><button type="button" onClick={() => downloadDraft()}>Download my draft</button><button type="button" onClick={reload}>Load latest saved version</button></div>}</div>}
    {recovery && document && recovery.kind === document.kind && recovery.slug === document.item.slug && <div role="status" className="editor-recovery">
      <p>Unsaved changes to this {noun} from {new Date(recovery.storedAt).toLocaleString()} were kept in this browser.{recovery.revision !== document.revision && ` The saved ${noun} has changed since then, so restoring and saving would replace those changes.`}</p>
      <div className="editor-inline-actions"><button type="button" onClick={restoreDraft}>Restore my draft</button><button type="button" onClick={() => downloadDraft(recovery.draft)}>Download it</button><button type="button" onClick={discardRecovery}>Discard it</button></div>
    </div>}
    {notice && <p role="status" className="editor-notice">{notice}</p>}
    <div className="editor-view-switch" role="group" aria-label="Editor view"><button type="button" aria-pressed={mobileView === "edit"} onClick={() => setMobileView("edit")}>Edit</button><button type="button" aria-pressed={mobileView === "preview"} onClick={() => setMobileView("preview")}>Preview</button></div>
    {loading ? <p role="status" className="editor-loading">Loading {config.noun}…</p> : draft && document && <div className={`editor-workspace editor-view-${mobileView}`}>
      <form className="editor-form" onSubmit={event => { event.preventDefault(); void save(); }} aria-label={project ? "Project writing editor" : "Article editor"}>
        {project && <>
          <section className="editor-form-section"><h2>Introduction</h2><label>Project title<input value={project.title} maxLength={200} onChange={event => edit({ title: event.target.value })} /></label><label>Summary<textarea aria-label="Summary" rows={3} value={project.summary} onChange={event => edit({ summary: event.target.value })} /></label></section>
          <details className="editor-project-details"><summary>Project details</summary><label>Your role<input value={project.role} onChange={event => edit({ role: event.target.value })} /></label><label>Period · years only<input value={project.period} placeholder="2026 or 2025–2026" maxLength={9} pattern="[0-9]{4}(–[0-9]{4})?" onChange={event => edit({ period: event.target.value })} /></label><label>Outcome<textarea aria-label="Outcome" rows={3} value={project.outcome} onChange={event => edit({ outcome: event.target.value })} /></label>{tagsField}</details>
        </>}
        {entry && <>
          <section className="editor-form-section"><h2>Introduction</h2><label>Article title<input value={entry.title} maxLength={200} onChange={event => edit({ title: event.target.value })} /></label><label>Subtitle · optional<input value={entry.subtitle ?? ""} maxLength={300} onChange={event => edit({ subtitle: event.target.value || undefined })} /></label><label>Opening paragraph · shown under the title and in previews<textarea aria-label="Opening paragraph" rows={4} value={entry.body} onChange={event => edit({ body: event.target.value })} /></label></section>
          <details className="editor-project-details"><summary>Article details</summary><label>Summary · the page description in search results and link previews<textarea aria-label="Summary" rows={3} value={entry.summary} onChange={event => edit({ summary: event.target.value })} /></label>{tagsField}</details>
        </>}
        <div className="editor-sections-heading"><h2>Sections</h2><button type="button" onClick={addSection}>+ Add section</button></div>
        <p className="editor-syntax-hint">In paragraphs, captions and the opening: <code>*italic*</code>, <code>[link text](https://…)</code> or <code>[link text](/projects/slug)</code>, <code>$formula$</code>.</p>
        {draft.sections.map((section, sectionIndex) => <section key={section.id} className="editor-form-section editor-content-section" aria-label={`Edit section ${sectionIndex + 1}`} {...order.dropProps({ sectionId: section.id })}>
          <div className="editor-section-toolbar"><span>Section {sectionIndex + 1}</span><div>{order.controls({ sectionId: section.id }, `section ${sectionIndex + 1}`)}<button type="button" disabled={hasDiagram(section) || draft.sections.length === 1} title={hasDiagram(section) ? "This section contains a preserved diagram." : undefined} onClick={() => { if (window.confirm("Remove this section and its contents from the draft?")) edit({ sections: draft.sections.filter((_, i) => i !== sectionIndex) }); }}>Remove section</button></div></div>
          <label>{section.hideTitle ? "Section heading · hidden on the page" : "Section heading"}<input value={section.title} onChange={event => editSection(sectionIndex, { title: event.target.value })} /></label>
          {section.blocks.map((block, blockIndex) => {
            const item = { sectionId: section.id, blockIndex };
            const label = { text: "Paragraph", latex: "Formula", image: "Image", diagram: "Diagram" }[block.type];
            function removeBlock() {
              const blocks = section.blocks.filter((_, i) => i !== blockIndex);
              editSection(sectionIndex, { blocks: blocks.length ? blocks : [{ type: "text", content: "[Draft]" }] });
            }
            return <div className="editor-content-block" key={`${section.id}-${blockIndex}`} data-block={`${section.id}:${blockIndex}`} {...order.dropProps(item)}>
              <div className="editor-insert"><button type="button" title="Insert a paragraph here" aria-label={`Insert a paragraph before ${label.toLowerCase()} ${blockIndex + 1} in section ${sectionIndex + 1}`} onClick={() => insertParagraph(sectionIndex, blockIndex)}><span aria-hidden="true">+</span></button></div>
              <div className="editor-block-toolbar"><span>{label}</span>{order.controls(item, `${label.toLowerCase()} ${blockIndex + 1} in section ${sectionIndex + 1}`)}</div>
              {block.type === "text" || block.type === "latex" ? <>
                <textarea aria-label={label} rows={block.type === "latex" ? 3 : Math.min(14, Math.max(4, Math.ceil(block.content.length / 75)))} value={block.content} onChange={event => editBlock(sectionIndex, blockIndex, { content: event.target.value })} spellCheck={block.type !== "latex"} />
                <button type="button" className="editor-text-button" disabled={section.blocks.length === 1} onClick={removeBlock}>Remove {label.toLowerCase()}</button>
              </> : block.type === "image" ? <EditorImage block={block} onChange={updated => editBlock(sectionIndex, blockIndex, updated)} onRemove={removeBlock} />
                : <p className="editor-preserved-media">{block.title}</p>}
            </div>;
          })}
          <AddImage key={`${document.kind}-${draft.slug}-${section.id}`} uploadUrl={`${kinds[document.kind].api}/${encodeURIComponent(draft.slug)}/images`} onAdd={image => appendImage(draft.slug, section.id, image)} />
          <button type="button" onClick={() => insertParagraph(sectionIndex, section.blocks.length)}>+ Add paragraph</button>
        </section>)}
        <div className="editor-bottom-actions"><button type="button" className="editor-primary-button" disabled={!dirty || saving || conflict} onClick={save}>Save changes</button><button type="button" onClick={reload} disabled={saving}>Reload saved version</button><button type="button" onClick={() => downloadDraft()}>Download draft</button></div>
      </form>
      <section className="editor-preview-panel" aria-label={`Live ${noun} preview`}><div className="editor-preview-heading"><h2>Live preview</h2><span>{entry || hasFullProjectWriteup(draft.slug) ? "Unsaved changes appear here" : "Draft preview · public write-up is marked WIP"}</span></div><div className="editor-preview-scroll">
        {project && <ArticlePage kind="projects" title={project.title} intro={project.summary} tags={project.tags} sections={project.sections} facts={[{ label: "Role", value: project.role }, { label: "Period", value: project.period }]} cover={projectCover(project.cover, project.coverAlt)} />}
        {entry && <ArticlePage kind="writing" title={entry.title} subtitle={entry.subtitle} published={entry.publishedAt} intro={entry.body} tags={entry.tags} sections={entry.sections} />}
      </div></section>
    </div>}
  </div>;
}
