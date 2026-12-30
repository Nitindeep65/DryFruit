import { NextResponse } from 'next/server';
import { db, isDatabaseConfigured, sql } from '@/lib/db';
import { seedCms, defaultCmsData } from '@/lib/persistence/cms';
import { writeJsonFile } from '@/lib/file-store';
import { requireAdmin } from "@/lib/admin-auth";

export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const result = await seedCms();

    if (result.useSql && isDatabaseConfigured && db && sql) {
      await sql`CREATE TABLE IF NOT EXISTS hero_content (
        id SERIAL PRIMARY KEY, key VARCHAR(50) NOT NULL UNIQUE, headline VARCHAR(255) NOT NULL,
        subheadline TEXT, cta_text VARCHAR(100), cta_link VARCHAR(255), secondary_cta_text VARCHAR(100),
        secondary_cta_link VARCHAR(255), image_url VARCHAR(500), badge_text VARCHAR(100),
        is_active BOOLEAN DEFAULT true, updated_at TIMESTAMP DEFAULT NOW())`;

      // Apply DB migration if the showcase column is missing
      await sql`ALTER TABLE hero_content ADD COLUMN IF NOT EXISTS showcase JSONB`;

      const defaults = defaultCmsData();
      const mainHero = defaults.hero.find(h => h.key === 'main');
      if (mainHero && mainHero.showcase) {
        await sql`
          UPDATE hero_content 
          SET showcase = ${JSON.stringify(mainHero.showcase)}::jsonb 
          WHERE key = 'main' AND showcase IS NULL
        `;
      }

      await writeJsonFile('cms.json', defaults);

      return NextResponse.json({
        success: true,
        message: 'CMS seeded (database + file backup)',
        source: 'database',
      });
    }

    return NextResponse.json({
      success: true,
      message: 'CMS content seeded successfully',
      source: 'file',
    });
  } catch (error: unknown) {
    console.error('Error seeding CMS:', error);
    const message = error instanceof Error ? error.message : 'Failed to seed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
