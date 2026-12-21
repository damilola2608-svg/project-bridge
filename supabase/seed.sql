-- =============================================================================
-- Project Bridge — Seed data (reference content)
-- Run AFTER schema.sql. Safe to re-run: uses stable keys where possible.
--
-- NOTE: These opportunities are ILLUSTRATIVE demo data for the MVP. Organisation
-- names are generic on purpose so nothing is misrepresented as a real, live
-- posting. In production, opportunities come from verified sources (#24).
-- =============================================================================

insert into public.opportunities (title, organization, type, location, remote, description, tags, url, deadline, verified)
values
  ('Junior Frontend Developer', 'Lagos Tech Collective', 'job', 'Lagos, Nigeria', true,
   'Build responsive web interfaces with React. Great for someone with 0-2 years experience who has shipped small projects.',
   array['react','javascript','css','entry-level'], null, current_date + 21, true),

  ('Data Analyst Internship', 'Sahel Analytics', 'internship', 'Remote', true,
   'Three-month paid internship working with real datasets. Learn SQL, spreadsheets and dashboards alongside a mentor.',
   array['data','sql','excel','internship'], null, current_date + 14, true),

  ('Pan-African Tech Scholarship', 'Bridge Futures Fund', 'scholarship', 'Africa-wide', true,
   'Full scholarship covering a 12-month software engineering programme for promising students with financial need.',
   array['scholarship','software','funding'], null, current_date + 30, true),

  ('Climate Solutions Hackathon', 'GreenCode Africa', 'competition', 'Nairobi, Kenya', false,
   'Weekend hackathon building climate-tech prototypes. Cash prizes and mentorship for winning teams.',
   array['hackathon','climate','teamwork'], null, current_date + 18, true),

  ('Product Design Fundamentals', 'DesignLab Open', 'training', 'Remote', true,
   'Free six-week online course covering UX research, wireframing and Figma. Certificate on completion.',
   array['design','ux','figma','free'], null, current_date + 45, true),

  ('Freelance Content Writer', 'Open Markets Media', 'freelance', 'Remote', true,
   'Ongoing freelance writing on tech and careers. Pay per article; flexible hours; portfolio-building.',
   array['writing','freelance','remote'], null, null, true),

  ('Backend Engineer (Node.js)', 'Accra Payments Co.', 'job', 'Accra, Ghana', true,
   'Work on payment APIs. Looking for strong fundamentals in Node.js and Postgres; mid-level.',
   array['nodejs','postgres','backend','mid-level'], null, current_date + 25, true),

  ('Women in STEM Bursary', 'Equal Futures Initiative', 'scholarship', 'Africa-wide', true,
   'Bursary supporting women pursuing STEM degrees. Covers tuition and a laptop stipend.',
   array['scholarship','women-in-stem','funding'], null, current_date + 40, true),

  ('Cybersecurity Starter Bootcamp', 'SecureSkills Academy', 'training', 'Remote', true,
   'Beginner-friendly introduction to security fundamentals, with hands-on labs. Low-data friendly.',
   array['cybersecurity','training','beginner'], null, current_date + 28, true),

  ('Mobile App Design Contest', 'Bridge Futures Fund', 'competition', 'Remote', true,
   'Design a mobile app concept that helps young people find work. Judged on impact and usability.',
   array['design','mobile','competition'], null, current_date + 22, true),

  ('Virtual Assistant (Part-time)', 'Remote Hands NG', 'freelance', 'Remote', true,
   'Part-time VA role: scheduling, email and research. Reliable internet required a few hours daily.',
   array['freelance','admin','remote','part-time'], null, null, true),

  ('Software Engineering Internship', 'Lagos Tech Collective', 'internship', 'Lagos, Nigeria', false,
   'On-site internship pairing you with a senior engineer on a live product. Transport stipend provided.',
   array['software','internship','mentorship'], null, current_date + 16, true)
on conflict do nothing;

-- Achievement badges (feature #21) ------------------------------------------
insert into public.badges (slug, name, description, icon) values
  ('first_steps', 'First Steps', 'Completed onboarding and set up your profile.', '👣'),
  ('self_aware', 'Self-Aware', 'Finished the career discovery quiz.', '🧭'),
  ('curious_mind', 'Curious Mind', 'Had your first conversation with the AI mentor.', '💬'),
  ('go_getter', 'Go-Getter', 'Applied to your first opportunity.', '🚀'),
  ('on_a_roll', 'On a Roll', 'Reached a 3-day activity streak.', '🔥'),
  ('rising_star', 'Rising Star', 'Reached Level 5.', '⭐')
on conflict (slug) do nothing;
