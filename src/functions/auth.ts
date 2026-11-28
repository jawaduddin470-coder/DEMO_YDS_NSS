import { createServerFn } from '@tanstack/react-start';
import { assertNotPreviewMode, isPreviewMode } from '@/lib/preview-data';

export const verifyAdminSession = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    assertNotPreviewMode('Admin authentication');
    const { requireAdminByToken } = await import('@/services/auth');
    const admin = await requireAdminByToken(data.idToken);
    return {
      email: admin.email,
      role: admin.role,
      isSuperAdmin: admin.isSuperAdmin,
    };
  });

export const checkAdminSession = createServerFn({ method: 'POST' })
  .validator((data: { idToken: string }) => data)
  .handler(async ({ data }) => {
    if (isPreviewMode()) {
      return { authorized: false, email: null, role: null, isSuperAdmin: false };
    }
    try {
      const { requireAdminByToken } = await import('@/services/auth');
      const admin = await requireAdminByToken(data.idToken);
      return { authorized: true, email: admin.email, role: admin.role, isSuperAdmin: admin.isSuperAdmin };
    } catch (err) {
      console.error('[checkAdminSession] error:', err);
      return { authorized: false, email: null, role: null, isSuperAdmin: false };
    }
  });
