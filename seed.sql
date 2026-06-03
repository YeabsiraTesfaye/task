DO $$
DECLARE
  user1 UUID := '<USER_1_UUID>';
  user2 UUID := '<USER_2_UUID>';
  ws1   UUID := uuid_generate_v4();
  ws2   UUID := uuid_generate_v4();
  p1    UUID := uuid_generate_v4();
  p2    UUID := uuid_generate_v4();
  p3    UUID := uuid_generate_v4();
  p4    UUID := uuid_generate_v4();
BEGIN

  -- Workspaces
  INSERT INTO workspaces (id, name) VALUES
    (ws1, 'Acme Corporation'),
    (ws2, 'Open Source Labs');

  -- Members
  INSERT INTO workspace_members (workspace_id, user_id, role) VALUES
    (ws1, user1, 'owner'),
    (ws1, user2, 'member'),
    (ws2, user1, 'owner');

  -- Projects
  INSERT INTO projects (id, workspace_id, name, description) VALUES
    (p1, ws1, 'Website Redesign',   'Overhaul the marketing site for Q3 launch'),
    (p2, ws1, 'Mobile App v2',      'iOS and Android feature parity release'),
    (p3, ws2, 'CLI Toolchain',      'Developer tooling for the open source project'),
    (p4, ws2, 'Documentation Site', 'New docs portal with search and versioning');

  INSERT INTO tasks (project_id, title, description, status, assignee_id, due_date) VALUES
    (p1, 'Audit current site performance', 'Run Lighthouse on all pages, export report', 'done', user1, NOW() - INTERVAL '10 days'),
    (p1, 'Design system tokens',           'Define color, spacing, and typography vars', 'done', user2, NOW() - INTERVAL '5 days'),
    (p1, 'Rebuild homepage hero',          'New headline, animation, and CTA button',   'in_progress', user1, NOW() + INTERVAL '3 days'),
    (p1, 'Update pricing page',            'New tier structure with comparison table',   'todo', user2, NOW() + INTERVAL '7 days'),
    (p1, 'SEO meta tag audit',             'Fix missing OG tags and structured data',    'todo', NULL, NOW() + INTERVAL '14 days'),

    (p2, 'Push notification setup',        'FCM and APNS integration, opt-in flow',     'in_progress', user1, NOW() + INTERVAL '2 days'),
    (p2, 'Offline mode',                   'Local SQLite cache with sync on reconnect',  'todo', user2, NOW() + INTERVAL '10 days'),
    (p2, 'Dark mode polish',               'Fix 12 remaining edge cases in dark theme',  'done', user1, NOW() - INTERVAL '3 days'),
    (p2, 'App Store screenshots',          'New 6.7" screenshots for all 5 locales',    'todo', NULL, NOW() + INTERVAL '5 days'),

    (p3, 'Plugin API design',             'Draft RFC for plugin system architecture',   'in_progress', user1, NOW() - INTERVAL '1 day'),  -- OVERDUE
    (p3, 'Write unit tests',              'Coverage target: 90% on core modules',       'todo', user1, NOW() + INTERVAL '6 days'),
    (p3, 'Publish to npm',                'Set up GitHub Actions release pipeline',     'todo', NULL, NOW() + INTERVAL '12 days'),

    (p4, 'Migrate MDX content',           'Port 80+ pages from old Confluence space',   'in_progress', user2, NOW() - INTERVAL '2 days'),  -- OVERDUE
    (p4, 'Implement search',              'Algolia DocSearch integration',               'todo', user1, NOW() + INTERVAL '8 days'),
    (p4, 'Version switcher',              'Dropdown to switch docs between v1 and v2',  'todo', user2, NOW() + INTERVAL '15 days');

END $$;
