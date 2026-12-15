import { revalidatePath } from 'next/cache';

export function revalidateSitePaths(): void {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/work');
    revalidatePath('/admin');
  } catch {
    // Ignore outside request context
  }
}
