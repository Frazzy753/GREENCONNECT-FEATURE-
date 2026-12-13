
-- =====================================================
-- GREENCONNECT 3.0
-- SAMPLE DATABASE DATA
-- =====================================================

-- 1. COMMUNITY PROJECTS
-- Demo projects are publicly visible.

insert into public.community_projects
(title, description, location, energy_type, capacity_kw, status)
values
(
    'Solar Smart Village',
    'Community rooftop solar energy project.',
    'Mangalore, Karnataka',
    'Solar',
    150,
    'active'
),
(
    'Green Wind Energy',
    'Wind energy awareness and development project.',
    'Mysore, Karnataka',
    'Wind',
    250,
    'planning'
),
(
    'Community Hydro Project',
    'Small-scale renewable hydro energy initiative.',
    'Kodagu, Karnataka',
    'Hydro',
    100,
    'active'
),
(
    'Biomass Green Power',
    'Converting agricultural waste into useful energy.',
    'Mandya, Karnataka',
    'Biomass',
    75,
    'completed'
);


-- 2. COMMUNITY EVENTS
-- Demo event dates are in 2027.

insert into public.community_events
(title, description, location, starts_at, ends_at, capacity)
values
(
    'Solar Awareness Workshop',
    'Learn about rooftop solar systems and their benefits.',
    'Mangalore, Karnataka',
    '2027-01-20 10:00:00+05:30',
    '2027-01-20 13:00:00+05:30',
    100
),
(
    'Green Energy Campaign',
    'Promoting renewable energy in local communities.',
    'Mysore, Karnataka',
    '2027-01-25 09:00:00+05:30',
    '2027-01-25 16:00:00+05:30',
    150
),
(
    'AI and Energy Innovation',
    'Explore AI applications in renewable energy.',
    'Bangalore, Karnataka',
    '2027-02-05 10:00:00+05:30',
    '2027-02-05 15:00:00+05:30',
    80
),
(
    'Community Tree Plantation',
    'A community activity for a greener environment.',
    'Mangalore, Karnataka',
    '2027-02-12 08:00:00+05:30',
    '2027-02-12 12:00:00+05:30',
    200
);


-- =====================================================
-- SEED DATA COMPLETED
-- GREENCONNECT 3.0
-- =====================================================
