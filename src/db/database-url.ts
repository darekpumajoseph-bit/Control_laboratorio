export function createDatabaseUrl(): string {
  const {
    PGHOST = 'localhost',
    PGPORT = '5432',
    PGDATABASE,
    PGUSER,
    PGPASSWORD,
    PGSCHEMA = 'public'
  } = process.env;

  if (!PGDATABASE || !PGUSER || PGPASSWORD === undefined) {
    throw new Error('Configura PGDATABASE, PGUSER y PGPASSWORD en .env.');
  }

  const url = new URL(`postgresql://${PGHOST}:${PGPORT}`);
  url.username = PGUSER;
  url.password = PGPASSWORD;
  url.pathname = `/${PGDATABASE}`;
  url.searchParams.set('schema', PGSCHEMA);

  return url.toString();
}