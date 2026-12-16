import fs from 'node:fs';
import { parse } from 'yaml';
import { it, expect } from 'vitest';

const wf = parse(fs.readFileSync('.github/workflows/deploy.yml', 'utf8'));

it('triggers on push to main and manually', () => {
  expect(wf.on.push.branches).toEqual(['main']);
  expect(wf.on).toHaveProperty('workflow_dispatch');
});

it('has Pages permissions', () => {
  expect(wf.permissions).toEqual({ contents: 'read', pages: 'write', 'id-token': 'write' });
});

it('build job runs tests then build and uploads out/', () => {
  const steps = wf.jobs.build.steps;
  const runs = steps.map((s: any) => s.run).filter(Boolean);
  expect(runs).toEqual(['npm ci', 'npm run test:unit', 'npm run build']);
  const cfg = steps.find((s: any) => s.uses?.startsWith('actions/configure-pages@'));
  expect(cfg).toBeDefined();
  expect(cfg.with?.static_site_generator).toBeUndefined();
  expect(
    steps.find((s: any) => s.uses?.startsWith('actions/upload-pages-artifact@')).with.path,
  ).toBe('out');
});

it('deploy job deploys to github-pages', () => {
  expect(wf.jobs.deploy.needs).toBe('build');
  expect(wf.jobs.deploy.environment.name).toBe('github-pages');
  expect(wf.jobs.deploy.steps.some((s: any) => s.uses?.startsWith('actions/deploy-pages@'))).toBe(
    true,
  );
});
