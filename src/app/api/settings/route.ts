import { NextResponse } from 'next/server';
import { getSiteSettingsStore, updateSiteSettingsStore, getProfileStore, updateProfileStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function GET() {
  const settings = await getSiteSettingsStore();
  const profile = await getProfileStore();
  return NextResponse.json({ settings, profile });
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const { settings, profile } = await request.json();
    let updatedSettings = null;
    let updatedProfile = null;

    if (settings) {
      updatedSettings = await updateSiteSettingsStore(settings);
    }
    if (profile) {
      updatedProfile = await updateProfileStore(profile);
    }

    revalidateSitePaths();

    return NextResponse.json({
      success: true,
      settings: updatedSettings,
      profile: updatedProfile,
      savedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to update settings' }, { status: 500 });
  }
}
