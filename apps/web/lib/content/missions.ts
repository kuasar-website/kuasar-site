/**
 * Mission facts (`design/content-model.md`, "Mission"). `status` here is
 * the mission's own lifecycle fact — deliberately not the same name-space
 * as a locale file's `translationStatus` marker (`entries.ts`); see
 * design.md, "Two different meanings of 'status' are named apart, on
 * purpose."
 */

import { parseISO } from "../time/date.ts";
import { loadEntries, type Entry } from "./entries.ts";

export type MissionType = "competition" | "research" | "test";
export type MissionLifecycleStatus = "planned" | "active" | "flown" | "retired";

export type MissionLink = { readonly label: string; readonly url: string };
export type MissionTeamMember = { readonly name: string; readonly role: string };

/** Numbers and names for the facts ledger. Every key is optional: a fact that is not known is left out. */
export const SPEC_KEYS = {
  lengthMm: "number",
  diameterMm: "number",
  motor: "string",
  noseProfile: "string",
  finCount: "number",
  designLiftoffMassKg: "number",
  simApogeeM: "number",
  simMaxSpeedMs: "number",
  simStabilityCal: "number",
  designThrustN: "number",
  designBurnTimeS: "number",
  designChamberPressureBar: "number",
  designTotalImpulseNs: "number",
} as const;

export type MissionSpecKey = keyof typeof SPEC_KEYS;
export type MissionSpecs = {
  readonly [K in MissionSpecKey]?: (typeof SPEC_KEYS)[K] extends "number" ? number : string;
};

export type MissionDrawingPart = {
  readonly id: string;
  /** Where the part's middle sits across the section drawing, 0 (left) to 1 (right). */
  readonly at: number;
  /** How far down the drawing the part's surface is, 0 (top edge) to 1: where its marker's line ends. */
  readonly depth: number;
  readonly en: string;
  readonly tr: string;
  /** False for a part known from a poster or report only; the drawing shows it as an outline. */
  readonly inCad: boolean;
};

/** Written by `scripts/missions/draw.mjs`, never by hand. */
export type MissionDrawing = {
  readonly kind: "rocket" | "motor";
  readonly viewBox: readonly [number, number, number, number];
  readonly sectionViewBox: readonly [number, number, number, number];
  readonly parts: readonly MissionDrawingPart[];
};

export type MissionFacts = {
  readonly id: string;
  readonly year: number;
  readonly type: MissionType;
  readonly competition: string | null;
  readonly status: MissionLifecycleStatus;
  readonly launchDate: string | null;
  readonly apogeeMetres: number | null;
  readonly patch: string;
  readonly gallery: readonly string[];
  readonly links: readonly MissionLink[];
  readonly team: readonly MissionTeamMember[];
  readonly accent: string | null;
  readonly specs: MissionSpecs;
  readonly drawing: MissionDrawing | null;
};

export type Mission = Entry<MissionFacts>;

/** A launch whose day is not on record is stored as its month: `2024-09`. */
export const LAUNCH_MONTH = /^\d{4}-(?:0[1-9]|1[0-2])$/;

const MISSION_TYPES = new Set<MissionType>(["competition", "research", "test"]);
const MISSION_STATUSES = new Set<MissionLifecycleStatus>([
  "planned",
  "active",
  "flown",
  "retired",
]);

function fail(entryId: string, message: string): never {
  throw new Error(`Mission "${entryId}": ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

const ACCENT = /^#[0-9a-f]{6}$/;

function isViewBox(value: unknown): value is [number, number, number, number] {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    value.every((item) => typeof item === "number" && Number.isFinite(item)) &&
    value[2] > 0 &&
    value[3] > 0
  );
}

function validateDrawing(raw: unknown, entryId: string): MissionDrawing | null {
  if (raw === undefined || raw === null) return null;
  if (!isRecord(raw) || (raw.kind !== "rocket" && raw.kind !== "motor")) {
    fail(entryId, `"drawing.kind" must be rocket | motor`);
  }
  if (!isViewBox(raw.viewBox) || !isViewBox(raw.sectionViewBox)) {
    fail(entryId, `"drawing.viewBox" and "drawing.sectionViewBox" must be four numbers`);
  }
  const partsRaw = Array.isArray(raw.parts) ? raw.parts : [];
  const parts = partsRaw.map((item, index) => {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      typeof item.en !== "string" ||
      typeof item.tr !== "string" ||
      typeof item.inCad !== "boolean" ||
      ![item.at, item.depth].every(
        (value) => typeof value === "number" && value >= 0 && value <= 1,
      )
    ) {
      fail(
        entryId,
        `"drawing.parts[${index}]" must be { id, at, depth (both 0 to 1), en, tr, inCad }; run scripts/missions/draw.mjs`,
      );
    }
    return {
      id: item.id as string,
      at: item.at as number,
      depth: item.depth as number,
      en: item.en as string,
      tr: item.tr as string,
      inCad: item.inCad as boolean,
    };
  });
  return {
    kind: raw.kind as MissionDrawing["kind"],
    viewBox: raw.viewBox,
    sectionViewBox: raw.sectionViewBox,
    parts,
  };
}

function validateSpecs(raw: unknown, entryId: string): MissionSpecs {
  if (raw === undefined || raw === null) return {};
  if (!isRecord(raw)) fail(entryId, `"specs" must be an object`);
  for (const [key, value] of Object.entries(raw)) {
    const expected = (SPEC_KEYS as Record<string, string>)[key];
    if (!expected) fail(entryId, `"specs.${key}" is not a known fact`);
    if (typeof value !== expected || (expected === "number" && !Number.isFinite(value))) {
      fail(entryId, `"specs.${key}" must be a ${expected}`);
    }
  }
  return raw as MissionSpecs;
}

export function validateMissionFacts(raw: unknown, entryId: string): MissionFacts {
  if (!isRecord(raw)) fail(entryId, "index.json must be an object");

  if (typeof raw.year !== "number" || !Number.isFinite(raw.year)) {
    fail(entryId, `"year" must be a number`);
  }

  if (typeof raw.type !== "string" || !MISSION_TYPES.has(raw.type as MissionType)) {
    fail(entryId, `"type" must be one of competition | research | test`);
  }

  if (
    typeof raw.status !== "string" ||
    !MISSION_STATUSES.has(raw.status as MissionLifecycleStatus)
  ) {
    fail(entryId, `"status" must be one of planned | active | flown | retired`);
  }

  if (typeof raw.patch !== "string" || raw.patch.length === 0) {
    fail(entryId, `"patch" must be a non-empty image path`);
  }

  let launchDate: string | null = null;

  if (raw.launchDate !== undefined && raw.launchDate !== null) {
    if (
      typeof raw.launchDate !== "string" ||
      (parseISO(raw.launchDate) === null && !LAUNCH_MONTH.test(raw.launchDate))
    ) {
      fail(entryId, `"launchDate" must be a valid ISO date or month (YYYY-MM)`);
    }
    launchDate = raw.launchDate;
  }

  let apogeeMetres: number | null = null;

  if (raw.apogeeMetres !== undefined && raw.apogeeMetres !== null) {
    if (typeof raw.apogeeMetres !== "number" || !Number.isFinite(raw.apogeeMetres)) {
      fail(entryId, `"apogeeMetres" must be a number`);
    }
    apogeeMetres = raw.apogeeMetres;
  }

  const galleryRaw = Array.isArray(raw.gallery) ? raw.gallery : [];

  if (!galleryRaw.every((item) => typeof item === "string")) {
    fail(entryId, `"gallery" must be an array of image paths`);
  }

  const linksRaw = Array.isArray(raw.links) ? raw.links : [];
  const links: MissionLink[] = linksRaw.map((item, index) => {
    if (!isRecord(item) || typeof item.label !== "string" || typeof item.url !== "string") {
      fail(entryId, `"links[${index}]" must be { label: string, url: string }`);
    }
    return { label: item.label as string, url: item.url as string };
  });

  const teamRaw = Array.isArray(raw.team) ? raw.team : [];
  const team: MissionTeamMember[] = teamRaw.map((item, index) => {
    if (!isRecord(item) || typeof item.name !== "string" || typeof item.role !== "string") {
      fail(entryId, `"team[${index}]" must be { name: string, role: string }`);
    }
    return { name: item.name as string, role: item.role as string };
  });

  if (raw.accent !== undefined && (typeof raw.accent !== "string" || !ACCENT.test(raw.accent))) {
    fail(entryId, `"accent" must be a six-digit lowercase hex colour`);
  }

  return {
    id: entryId,
    year: raw.year as number,
    type: raw.type as MissionType,
    competition: typeof raw.competition === "string" ? raw.competition : null,
    status: raw.status as MissionLifecycleStatus,
    launchDate,
    apogeeMetres,
    patch: raw.patch as string,
    gallery: galleryRaw as string[],
    links,
    team,
    accent: typeof raw.accent === "string" ? raw.accent : null,
    specs: validateSpecs(raw.specs, entryId),
    drawing: validateDrawing(raw.drawing, entryId),
  };
}

export function loadMissions(): Mission[] {
  return loadEntries("missions", validateMissionFacts);
}
