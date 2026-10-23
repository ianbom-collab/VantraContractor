import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import content from "../src/data/content.json";
import { cn } from "../src/lib/utils";
import { inquiryUrl, validateInquiry, type Inquiry } from "../src/lib/inquiry";

const valid: Inquiry = { name: "Alex & Sam", email: "alex@example.com", projectType: "Residential", message: "A courtyard home in Jakarta.\nBudget: to discuss." };

test("all nine studio studies have ten local gallery assets and complete metadata", () => {
  assert.equal(content.projects.length, 9);
  assert.equal(new Set(content.projects.map(project => project.slug)).size, 9);
  for (const project of content.projects) {
    assert.equal(project.images.length, 10, project.slug);
    assert.equal(new Set(project.images.map(photo => photo.src)).size, 10);
    for (const key of ["name", "context", "status", "materials", "spatialFocus", "initiative", "concept"] as const) assert.ok(project[key].trim());
    for (const photo of project.images) { assert.ok(existsSync("public" + photo.src), photo.src); assert.ok(photo.alt.trim()); assert.ok(photo.width > 0 && photo.height > 0); }
  }
  assert.equal(content.hero.length, 5);
  assert.equal(content.process.length, 6);
  assert.equal(content.services.length, 4);
});

test("whitespace-only fields, invalid email and unknown project types are rejected", () => {
  assert.deepEqual(validateInquiry(valid), {});
  for (const email of ["wrong", "a@", "a@b", "a b@example.com", "a@example..com "]) {
    assert.ok(validateInquiry({ ...valid, email }).email, email);
  }
  assert.ok(validateInquiry({ ...valid, name: "  " }).name);
  assert.ok(validateInquiry({ ...valid, message: "\n " }).message);
  assert.ok(validateInquiry({ ...valid, projectType: "Unknown" }).projectType);
  assert.ok(validateInquiry({ ...valid, message: "a".repeat(2001) }).message);
  assert.throws(() => inquiryUrl({ ...valid, email: "invalid" }));
});

test("inquiry handoff encodes input and project context without sending a message", () => {
  const url = new URL(inquiryUrl(valid, "Sela Residence"));
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.pathname, "/628123456789");
  const message = url.searchParams.get("text")!;
  assert.ok(message.includes("Name: Alex & Sam"));
  assert.ok(message.includes("Regarding: Sela Residence"));
  assert.ok(message.includes("\nEmail: alex@example.com\n"));
  assert.ok(message.includes(valid.message));
});

test("active assets are licensed photography or original studio artwork", () => {
  const manifest = JSON.parse(readFileSync("artifacts/asset-manifest.json", "utf8"));
  assert.ok(manifest.length > 40);
  assert.equal(manifest.filter((asset: { url?: string }) => asset.url?.includes("arctex.id")).length, 0);
  for (const asset of manifest) assert.ok(existsSync(asset.file), asset.file);
  for (const asset of manifest.filter((asset: { license?: string }) => asset.license)) assert.equal(asset.license, "https://www.pexels.com/license/");
  for (const member of content.team) {
    assert.ok(member.alt.includes("not a portrait"));
    assert.ok(existsSync("public" + member.image));
  }
});

test("rebrand uses nine unique new routes and honest study metadata", () => {
  assert.deepEqual(content.projects.map(project => project.slug), ["sela-residence", "nocturne-house", "the-avara-villa", "forme-workspace", "terra-courtyard", "maison-kova", "the-luma-house", "atelier-sora", "pavilion-nusa"]);
  assert.equal(new Set(content.projects.map(project => project.concept)).size, 9);
  for (const project of content.projects) {
    assert.equal(project.status, "Design study");
    assert.equal(project.initiative, "Self-directed");
    assert.equal(project.format, "Visual study");
    assert.ok(project.context.length > 5);
    assert.ok(project.materials.length > 5);
    assert.ok(project.spatialFocus.length > 5);
    assert.ok(!JSON.stringify(project).includes("Not assigned"));
  }
  assert.deepEqual(content.team.map(member => member.name), ["Adrian Wiratama", "Nadia Prameswari"]);
  assert.ok(!/arctex|hans dian|munawar zikri|62811288399/i.test(JSON.stringify(content)));
});

test("fullscreen menu removes inherited centred-dialog translation utilities", () => {
  const header = readFileSync("src/components/site-header.tsx", "utf8");
  assert.ok(header.includes('className="navigation-dialog translate-none"'));
  const merged = cn("translate-x-[-50%] translate-y-[-50%]", "navigation-dialog translate-none");
  assert.equal(merged, "navigation-dialog translate-none");
});

test("every old project route permanently redirects to its renamed study", async () => {
  const { default: config } = await import("../next.config");
  const redirects = await config.redirects!();
  assert.equal(redirects.length, 9);
  for (const [index, redirect] of redirects.entries()) {
    assert.equal(redirect.permanent, true);
    assert.equal(redirect.destination, "/works/" + content.projects[index].slug);
  }
});
