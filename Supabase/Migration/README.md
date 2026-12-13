GREENCONNECT 3.0

Supabase Database Migrations

This folder contains database migration files for the GREENCONNECT renewable energy management portal.

Project Structure

supabase/
├── schema.sql
├── seed.sql
└── migrations/
    └── README.md

Database Schema

The main database schema is maintained in "schema.sql".

It includes:

- User profiles
- Energy records
- Solar predictions
- Community projects
- Community events
- Event registrations
- User notifications
- Row Level Security (RLS) policies

Sample Data

The "seed.sql" file contains sample community projects and events for testing.

Migration Guidelines

1. Create a new SQL file for every future database change.
2. Use sequential numbering.
3. Never modify an already-applied migration in a deployed database.
4. Test migrations before applying them to production.
5. Keep database security policies enabled.
6. Never store secret keys or passwords in migration files.

Naming Convention

001_initial_schema.sql
002_add_energy_features.sql
003_update_community_tables.sql

Applying Migrations

For this beginner project, SQL scripts can be executed through:

Supabase Dashboard → SQL Editor → New Query → Run.

Keep this folder updated whenever the database structure changes.

---

GREENCONNECT 3.0

Empowering Communities, Building a Sustainable Future.