// First-run demo data. Dates are relative to "today" so urgency reads realistically.
import { computeUrgency, deriveProgressState } from "./logic";
import type { ContentEntry, Project, Task, TaskStatus, TaskType } from "./types";
import { uid } from "./util";

function iso(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString("en-CA");
}

interface SeedSpec {
  title: string;
  platformId: string;
  publish: number;
  production?: number;
  projectId?: string;
  sponsor?: string;
  sponsorNotes?: string;
  notes?: string;
  tasks: [TaskType, TaskStatus][];
  forceBadgeNotStarted?: boolean; // create a deliberate badge/task mismatch
  lockOnTrack?: boolean; // locked manual override
}

export interface SeedData {
  projects: Project[];
  entries: ContentEntry[];
  tasks: Task[];
}

export function buildSeed(): SeedData {
  const pChannel: Project = { id: "p-channel", name: "Channel A", color: "#9aa98f", createdAt: iso(-40) };
  const pEdu: Project = { id: "p-edu", name: "Education", color: "#8fa6b0", createdAt: iso(-40) };
  const pSpon: Project = { id: "p-spon", name: "Sponsorships", color: "#c2a47e", createdAt: iso(-40) };
  const projects = [pChannel, pEdu, pSpon];

  const specs: SeedSpec[] = [
    {
      title: "Summer Q&A — overdue cut",
      platformId: "youtube",
      publish: -2,
      production: -12,
      projectId: pChannel.id,
      notes: "Fix audio on intro before publishing.",
      tasks: [["Edit", "In Progress"], ["Review", "Not Started"], ["Publish", "Not Started"]],
      forceBadgeNotStarted: true,
    },
    {
      title: "Gear review reel",
      platformId: "instagram",
      publish: 1,
      production: -1,
      projectId: pSpon.id,
      sponsor: "AudioPro",
      sponsorNotes: "Code GEAR15, 1x story + 1x reel",
      notes: "Production date passed, not yet in production.",
      tasks: [["Film", "Not Started"], ["Edit", "Not Started"]],
    },
    {
      title: "Behind the scenes vlog",
      platformId: "tiktok",
      publish: 4,
      production: 1,
      projectId: pChannel.id,
      tasks: [["Film", "Complete"], ["Edit", "In Progress"], ["Publish", "Not Started"]],
    },
    {
      title: "Newsletter teaser",
      platformId: "linkedin",
      publish: 9,
      tasks: [],
    },
    {
      title: "Tutorial: lighting basics",
      platformId: "youtube",
      publish: 12,
      production: 7,
      projectId: pEdu.id,
      tasks: [["Edit", "Complete"], ["Review", "Complete"]],
      lockOnTrack: true,
    },
    {
      title: "Monthly recap",
      platformId: "tiktok",
      publish: -1,
      projectId: pChannel.id,
      sponsor: "NordVPN",
      sponsorNotes: "30s mid-roll read",
      tasks: [["Publish", "Complete"]],
    },
    // Archived sponsored placements (past, published) — enrich the Sponsorships view.
    {
      title: "Mic shootout",
      platformId: "youtube",
      publish: -230,
      projectId: pChannel.id,
      sponsor: "AudioPro",
      sponsorNotes: "Dedicated 60s segment",
      tasks: [["Publish", "Complete"]],
    },
    {
      title: "Travel setup tour",
      platformId: "youtube",
      publish: -300,
      projectId: pChannel.id,
      sponsor: "NordVPN",
      sponsorNotes: "Affiliate link in description",
      tasks: [["Publish", "Complete"]],
    },
    {
      title: "Portfolio build vlog",
      platformId: "youtube",
      publish: -420,
      projectId: pEdu.id,
      sponsor: "Squarespace",
      sponsorNotes: "Code CREATOR for 10% off",
      tasks: [["Publish", "Complete"]],
    },
    {
      title: "How I plan content",
      platformId: "youtube",
      publish: -500,
      projectId: pEdu.id,
      sponsor: "Notion",
      sponsorNotes: "Template giveaway",
      tasks: [["Publish", "Complete"]],
    },
  ];

  const entries: ContentEntry[] = [];
  const tasks: Task[] = [];
  const now = new Date();

  for (const s of specs) {
    const id = uid();
    const linked: Task[] = s.tasks.map(([type, status]) => ({
      id: uid(),
      contentId: id,
      projectId: s.projectId,
      projectInherited: true,
      type,
      status,
      createdAt: iso(-30),
    }));
    tasks.push(...linked);

    const derived = deriveProgressState(linked);
    const entry: ContentEntry = {
      id,
      projectId: s.projectId,
      title: s.title,
      platformId: s.platformId,
      publishDate: iso(s.publish),
      productionDate: s.production !== undefined ? iso(s.production) : undefined,
      progressState: s.forceBadgeNotStarted ? "Not Started" : derived,
      urgencyRank: "On Track",
      urgencyOverride: s.lockOnTrack ? "On Track" : undefined,
      overrideLockedByUser: !!s.lockOnTrack,
      isSponsored: !!s.sponsor,
      sponsorBrand: s.sponsor,
      sponsorNotes: s.sponsorNotes,
      notes: s.notes,
      createdAt: iso(-30),
    };
    entry.urgencyRank = computeUrgency(entry, linked, now);
    entries.push(entry);
  }

  return { projects, entries, tasks };
}
