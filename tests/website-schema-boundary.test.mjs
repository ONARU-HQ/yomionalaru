import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../'+path, import.meta.url),'utf8');
for (const path of ['src/integrations/supabase/client.ts','src/integrations/supabase/client.server.ts','src/integrations/supabase/auth-middleware.ts','src/routes/sitemap[.]xml.ts']) {
  test(`${path} pins the website schema`, () => assert.match(read(path), /db:\s*\{\s*schema:\s*["']website["']\s*\}/));
}
test('sync requires authentication and server-verified website owner/admin before worker invocation',()=>{
  const source=read('src/lib/integrations.functions.ts').split('export const syncIntegrations')[1];
  assert.match(source,/\.middleware\(\[requireSupabaseAuth\]\)/);
  assert.match(source,/\.from\("staff"\)\.select\("role"\)\.eq\("user_id", context\.userId\)/);
  assert.match(source,/if \(error \|\| !staff \|\| !\["owner", "admin"\]\.includes\(staff\.role\)\)/);
  assert.ok(source.indexOf('throw new Error("Forbidden') < source.indexOf('import("@/lib/integrations.server")'));
});
