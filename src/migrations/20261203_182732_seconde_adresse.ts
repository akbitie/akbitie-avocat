import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "coordonnees" ADD COLUMN "adresse2_libelle" varchar;
  ALTER TABLE "coordonnees" ADD COLUMN "adresse2" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "coordonnees" DROP COLUMN "adresse2_libelle";
  ALTER TABLE "coordonnees" DROP COLUMN "adresse2";`)
}
