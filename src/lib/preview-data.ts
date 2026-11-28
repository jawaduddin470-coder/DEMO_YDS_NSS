/**
 * Explicit Read-Only UI Preview Mode data and guards.
 * Enabled ONLY when process.env['PREVIEW_MODE'] === 'true'.
 * Never inferred from missing database credentials.
 */

export function isPreviewMode(): boolean {
  return process.env['PREVIEW_MODE'] === 'true';
}

export function assertNotPreviewMode(context: string): void {
  if (isPreviewMode()) {
    throw new Error(`PREVIEW_MODE: ${context} is disabled in read-only UI preview mode.`);
  }
}

export function getPreviewAnnouncement() {
  return {
    previewMode: true,
    isVisible: false,
    eventStatus: 'REGISTRATION_OPEN' as const,
    freshRegistrationStatus: 'OPEN' as const,
    registrationDeadlineOverride: null,
    revisedDates: null,
    revisedVenue: null,
    announcement: null,
  };
}

const PREVIEW_PARTIES = [
  {
    id: 'preview-party-1',
    name: 'Samvidhan Loktantrik Front',
    shortName: 'SLF',
    abbreviation: 'SLF',
    ideology: 'Constitutional Federalism & Civic Governance',
    alliance: 'Treasury Bench',
    classification: 'National Front (Preview)',
    formationDate: 'Preview Sample',
    historyDescription:
      'Sample preview parliamentary party showcasing chamber positioning, constitutional debate dossiers, and bicameral delegation workflows.',
    logoId: null,
    sortOrder: 1,
    assignedTeamId: null,
    assignedTeamName: null,
  },
  {
    id: 'preview-party-2',
    name: 'Navbharat Yuva Morcha',
    shortName: 'NYM',
    abbreviation: 'NYM',
    ideology: 'Youth Employment & Digital Public Infrastructure',
    alliance: 'Treasury Bench',
    classification: 'Progressive Coalition (Preview)',
    formationDate: 'Preview Sample',
    historyDescription:
      'Sample preview party representing youth policy, legislative innovation, and employment-bill amendments in Lok Sabha and Rajya Sabha.',
    logoId: null,
    sortOrder: 2,
    assignedTeamId: null,
    assignedTeamName: null,
  },
  {
    id: 'preview-party-3',
    name: 'Deccan Secular Alliance',
    shortName: 'DSA',
    abbreviation: 'DSA',
    ideology: 'Social Justice & Regional Autonomy',
    alliance: 'Opposition',
    classification: 'Regional Bloc (Preview)',
    formationDate: 'Preview Sample',
    historyDescription:
      'Sample preview party demonstrating opposition scrutiny, Question Hour interventions, and committee-level floor motions.',
    logoId: null,
    sortOrder: 3,
    assignedTeamId: null,
    assignedTeamName: null,
  },
  {
    id: 'preview-party-4',
    name: 'Pragatisheel Kisan Sabha',
    shortName: 'PKS',
    abbreviation: 'PKS',
    ideology: 'Agrarian Reform & Rural Cooperative Economics',
    alliance: 'Opposition',
    classification: 'Agrarian Front (Preview)',
    formationDate: 'Preview Sample',
    historyDescription:
      'Sample preview party focused on rural infrastructure, minimum support frameworks, and federal fiscal transfers.',
    logoId: null,
    sortOrder: 4,
    assignedTeamId: null,
    assignedTeamName: null,
  },
  {
    id: 'preview-party-5',
    name: 'Harit Bharat Parishad',
    shortName: 'HBP',
    abbreviation: 'HBP',
    ideology: 'Climate Resilience & Sustainable Urbanism',
    alliance: 'Independent / Crossbench',
    classification: 'Green Crossbench (Preview)',
    formationDate: 'Preview Sample',
    historyDescription:
      'Sample preview party highlighting environmental legislation, urban transit policy, and cross-party consensus building.',
    logoId: null,
    sortOrder: 5,
    assignedTeamId: null,
    assignedTeamName: null,
  },
  {
    id: 'preview-party-6',
    name: 'Swatantra Vidhi Manch',
    shortName: 'SVM',
    abbreviation: 'SVM',
    ideology: 'Judicial Independence & Institutional Accountability',
    alliance: 'Independent / Crossbench',
    classification: 'Parliamentary Reformers (Preview)',
    formationDate: 'Preview Sample',
    historyDescription:
      'Sample preview party illustrating independent parliamentary oversight, private member bills, and procedural motions.',
    logoId: null,
    sortOrder: 6,
    assignedTeamId: null,
    assignedTeamName: null,
  },
];

const PREVIEW_ORGANISERS = [
  {
    id: 'preview-org-1',
    name: 'Preview Lead Organiser',
    designation: 'Sample Secretariat Lead · UI Preview',
    photoId: null,
    linkedinUrl: null,
    displayOrder: 1,
  },
  {
    id: 'preview-org-2',
    name: 'Preview Parliamentary Director',
    designation: 'Sample Chamber Protocol · UI Preview',
    photoId: null,
    linkedinUrl: null,
    displayOrder: 2,
  },
  {
    id: 'preview-org-3',
    name: 'Preview Logistics Convener',
    designation: 'Sample Summit Operations · UI Preview',
    photoId: null,
    linkedinUrl: null,
    displayOrder: 3,
  },
  {
    id: 'preview-org-4',
    name: 'Preview Communications Head',
    designation: 'Sample Outreach & Press · UI Preview',
    photoId: null,
    linkedinUrl: null,
    displayOrder: 4,
  },
];

const PREVIEW_CO_ORGANISERS = [
  {
    id: 'preview-coorg-1',
    name: 'Preview Co-Organiser 01',
    designation: 'Sample Delegate Affairs · UI Preview',
    photoId: null,
    linkedinUrl: null,
    displayOrder: 1,
  },
  {
    id: 'preview-coorg-2',
    name: 'Preview Co-Organiser 02',
    designation: 'Sample Floor Coordination · UI Preview',
    photoId: null,
    linkedinUrl: null,
    displayOrder: 2,
  },
  {
    id: 'preview-coorg-3',
    name: 'Preview Co-Organiser 03',
    designation: 'Sample Hospitality Desk · UI Preview',
    photoId: null,
    linkedinUrl: null,
    displayOrder: 3,
  },
  {
    id: 'preview-coorg-4',
    name: 'Preview Co-Organiser 04',
    designation: 'Sample Documentation · UI Preview',
    photoId: null,
    linkedinUrl: null,
    displayOrder: 4,
  },
];

const PREVIEW_DEVELOPERS = [
  {
    id: 'preview-dev-1',
    name: 'Preview Platform Architect',
    role: 'Sample UI Preview · Systems & 3D Chamber',
    photoId: null,
    githubUrl: null,
    linkedinUrl: null,
    displayOrder: 1,
  },
  {
    id: 'preview-dev-2',
    name: 'Preview Interface Engineer',
    role: 'Sample UI Preview · Motion & Editorial Frontend',
    photoId: null,
    githubUrl: null,
    linkedinUrl: null,
    displayOrder: 2,
  },
  {
    id: 'preview-dev-3',
    name: 'Preview Backend Engineer',
    role: 'Sample UI Preview · Registry & Media Pipeline',
    photoId: null,
    githubUrl: null,
    linkedinUrl: null,
    displayOrder: 3,
  },
];

export function getPreviewPublicData() {
  return {
    previewMode: true,
    resultsPublished: false,
    allocations: [],
    stats: {
      totalAccepted: 0,
      totalParties: PREVIEW_PARTIES.length,
    },
    parties: PREVIEW_PARTIES,
    sponsors: [],
    organisers: PREVIEW_ORGANISERS,
    coOrganisers: PREVIEW_CO_ORGANISERS,
    developers: PREVIEW_DEVELOPERS,
  };
}

export function getPreviewPartyById(id: string) {
  const party = PREVIEW_PARTIES.find((p) => p.id === id) ?? PREVIEW_PARTIES[0]!;
  return {
    previewMode: true,
    party,
    assignedTeam: null,
  };
}
