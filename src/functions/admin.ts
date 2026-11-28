import { createServerFn } from '@tanstack/react-start';
import { assertNotPreviewMode } from '@/lib/preview-data';

async function loadAdminService() {
  assertNotPreviewMode('Admin operations');
  return import('@/services/admin');
}

export const adminGetApplications = createServerFn({ method: 'POST' })
  .validator((data: {
    idToken: string;
    statusFilter?: string;
    page?: number;
    pageSize?: number;
    searchQuery?: string;
  }) => data)
  .handler(async ({ data }) => {
    const { getApplications } = await loadAdminService();
    return getApplications(data.idToken, data);
  });

export const adminGetApplication = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; id: string }) => data)
  .handler(async ({ data }) => {
    const { getApplication } = await loadAdminService();
    return getApplication(data.idToken, data.id);
  });

export const adminUpdateApplicationStatus = createServerFn({ method: 'POST' })
  .validator((data: {
    idToken: string;
    id: string;
    status: 'ACCEPTED' | 'WAITLISTED' | 'DECLINED' | 'PENDING';
    adminNotes?: string;
  }) => data)
  .handler(async ({ data }) => {
    const { updateApplicationStatus } = await loadAdminService();
    return updateApplicationStatus(data.idToken, data.id, data.status, data.adminNotes);
  });

export const adminAllocateParty = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; applicationId: string; partyId: string }) => data)
  .handler(async ({ data }) => {
    const { allocateParty } = await loadAdminService();
    return allocateParty(data.idToken, data.applicationId, data.partyId);
  });

export const adminGetParties = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { getParties } = await loadAdminService();
    return getParties(data.idToken);
  });

export const adminUpsertParty = createServerFn({ method: 'POST' })
  .validator((data: {
    idToken: string;
    id?: string;
    name: string;
    abbreviation?: string;
    ideology?: string;
    historyDescription?: string;
    logoId?: string;
    sortOrder?: number;
    classification?: string;
    formationDate?: string;
  }) => data)
  .handler(async ({ data }) => {
    const { upsertParty } = await loadAdminService();
    return upsertParty(data.idToken, data);
  });

export const adminDeleteParty = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; id: string }) => data)
  .handler(async ({ data }) => {
    const { deleteParty } = await loadAdminService();
    return deleteParty(data.idToken, data.id);
  });

export const adminGetSponsors = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { getSponsors } = await loadAdminService();
    return getSponsors(data.idToken);
  });

export const adminUpsertSponsor = createServerFn({ method: 'POST' })
  .validator((data: {
    idToken: string;
    id?: string;
    name: string;
    category: string;
    websiteUrl?: string;
    description?: string;
    logoId?: string;
    displayOrder?: number;
    isActive?: boolean;
  }) => data)
  .handler(async ({ data }) => {
    const { upsertSponsor } = await loadAdminService();
    return upsertSponsor(data.idToken, data);
  });

export const adminDeleteSponsor = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; id: string }) => data)
  .handler(async ({ data }) => {
    const { deleteSponsor } = await loadAdminService();
    return deleteSponsor(data.idToken, data.id);
  });

export const adminGetResultsStatus = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { getResultsStatus } = await loadAdminService();
    return getResultsStatus(data.idToken);
  });

export const adminSetResultsStatus = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; released: boolean }) => data)
  .handler(async ({ data }) => {
    const { setResultsStatus } = await loadAdminService();
    return setResultsStatus(data.idToken, data.released);
  });

export const adminGetAdminUsers = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { getAdminUsers } = await loadAdminService();
    return getAdminUsers(data.idToken);
  });

export const adminAddAdminUser = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; email: string; role?: 'ADMIN' | 'SUPER_ADMIN' }) => data)
  .handler(async ({ data }) => {
    const { addAdminUser } = await loadAdminService();
    return addAdminUser(data.idToken, data.email, data.role);
  });

export const adminRemoveAdminUser = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; email: string }) => data)
  .handler(async ({ data }) => {
    const { removeAdminUser } = await loadAdminService();
    return removeAdminUser(data.idToken, data.email);
  });

export const adminGetAuditLogs = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; limit?: number }) => data)
  .handler(async ({ data }) => {
    const { getAuditLogs } = await loadAdminService();
    return getAuditLogs(data.idToken, data.limit);
  });

export const adminGetStats = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { getStats } = await loadAdminService();
    return getStats(data.idToken);
  });

export const adminUpsertPartyFull = createServerFn({ method: 'POST' })
  .validator((data: {
    idToken: string;
    id?: string;
    name: string;
    abbreviation?: string;
    ideology?: string;
    historyDescription?: string;
    logoId?: string;
    sortOrder?: number;
    classification?: string;
    formationDate?: string;
  }) => data)
  .handler(async ({ data }) => {
    const { upsertParty } = await loadAdminService();
    return upsertParty(data.idToken, data);
  });

// ── Organisers ────────────────────────────────────────────────────────────────

export const adminGetOrganisers = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { getOrganisers } = await loadAdminService();
    return getOrganisers(data.idToken);
  });

export const adminUpsertOrganiser = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; id?: string; name: string; designation: string; photoId?: string; displayOrder?: number; isActive?: boolean; linkedinUrl?: string }) => data)
  .handler(async ({ data }) => {
    const { upsertOrganiser } = await loadAdminService();
    return upsertOrganiser(data.idToken, data);
  });

export const adminDeleteOrganiser = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; id: string }) => data)
  .handler(async ({ data }) => {
    const { deleteOrganiser } = await loadAdminService();
    return deleteOrganiser(data.idToken, data.id);
  });

// ── Co-Organisers ─────────────────────────────────────────────────────────────

export const adminGetCoOrganisers = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { getCoOrganisers } = await loadAdminService();
    return getCoOrganisers(data.idToken);
  });

export const adminUpsertCoOrganiser = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; id?: string; name: string; designation: string; photoId?: string; displayOrder?: number; isActive?: boolean; linkedinUrl?: string }) => data)
  .handler(async ({ data }) => {
    const { upsertCoOrganiser } = await loadAdminService();
    return upsertCoOrganiser(data.idToken, data);
  });

export const adminDeleteCoOrganiser = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; id: string }) => data)
  .handler(async ({ data }) => {
    const { deleteCoOrganiser } = await loadAdminService();
    return deleteCoOrganiser(data.idToken, data.id);
  });

// ── Developers ────────────────────────────────────────────────────────────────

export const adminGetDevelopers = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { getDevelopers } = await loadAdminService();
    return getDevelopers(data.idToken);
  });

export const adminUpsertDeveloper = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string; id: string; githubUrl?: string; linkedinUrl?: string; photoId?: string }) => data)
  .handler(async ({ data }) => {
    const { upsertDeveloper } = await loadAdminService();
    return upsertDeveloper(data.idToken, data);
  });

// ── DB Stats & Export ─────────────────────────────────────────────────────────

export const adminGetDbStats = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { getDbStats } = await loadAdminService();
    return getDbStats(data.idToken);
  });

export const adminExportData = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { exportAllData } = await loadAdminService();
    return exportAllData(data.idToken);
  });

// ── Master Compendium & Export ────────────────────────────────────────────────

export const adminGetCompendium = createServerFn({ method: 'POST' })
  .validator((data: {
    idToken: string;
    statusFilter?: string;
    collegeFilter?: string;
    dateRange?: string;
    customDateFrom?: string;
    customDateTo?: string;
    searchQuery?: string;
    sortBy?: 'submittedAt' | 'teamName' | 'leaderName' | 'college' | 'status';
    sortOrder?: 1 | -1;
    page?: number;
    pageSize?: number;
  }) => data)
  .handler(async ({ data }) => {
    const { getCompendium } = await loadAdminService();
    const { idToken, ...opts } = data;
    return getCompendium(idToken, opts);
  });

export const adminExportCompendium = createServerFn({ method: 'POST' })
  .validator((data: {
    idToken: string;
    statusFilter?: string;
    collegeFilter?: string;
    dateRange?: string;
    customDateFrom?: string;
    customDateTo?: string;
    searchQuery?: string;
    format: 'CSV' | 'PDF';
    includePartyAllocation?: boolean;
  }) => data)
  .handler(async ({ data }) => {
    const { exportCompendium } = await loadAdminService();
    const { idToken, ...opts } = data;
    return exportCompendium(idToken, opts);
  });

// ── Clear All Applications (SUPER ADMIN only) ─────────────────────────────────
export const adminClearApplications = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    const { clearAllApplications } = await loadAdminService();
    return clearAllApplications(data.idToken);
  });



