
# GREENCONNECT 3.0
## Database Design Documentation

**Project:** Community Renewable Energy Awareness and Management Portal

**Tagline:** Empowering Communities, Building a Sustainable Future.

**Database:** Supabase PostgreSQL

**Backend:** Supabase Auth, Row Level Security and Edge Functions

---

# 1. Introduction

GREENCONNECT uses PostgreSQL to store and manage user profiles, renewable energy records, solar predictions, community projects, events, registrations and notifications.

The database is designed to support secure access, organized data management and future AI and ML integration.

# 2. Database Architecture

The database follows a relational architecture.

Main components:

- Supabase Authentication
- PostgreSQL Database
- Row Level Security (RLS)
- Database Functions and Triggers
- Supabase Edge Functions
- Frontend HTML, CSS and JavaScript

Architecture flow:

Frontend Application
        |
        v
Supabase Authentication
        |
        v
PostgreSQL Database
        |
        v
Supabase Edge Functions
        |
        v
Energy Analysis and Recommendations

# 3. Database Tables

## 3.1 Profiles

Purpose: Stores additional information about registered users.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | User ID from auth.users |
| full_name | TEXT | User's full name |
| phone | TEXT | Phone number |
| avatar_url | TEXT | Profile image |
| role | TEXT | User role |
| created_at | TIMESTAMPTZ | Account creation time |
| updated_at | TIMESTAMPTZ | Last update time |

Primary Key: id

Foreign Key: auth.users(id)

## 3.2 Energy Records

Purpose: Stores renewable energy generation and consumption data.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Record ID |
| user_id | UUID | User reference |
| energy_generated | NUMERIC | Generated energy |
| energy_consumed | NUMERIC | Consumed energy |
| energy_saved | NUMERIC | Estimated saved energy |
| recorded_at | TIMESTAMPTZ | Record date |

Primary Key: id

Foreign Key: profiles(id)

## 3.3 Solar Predictions

Purpose: Stores estimated future solar energy production.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Prediction ID |
| user_id | UUID | User reference |
| predicted_generation | NUMERIC | Estimated generation |
| prediction_date | DATE | Forecast date |
| model_version | TEXT | Model or calculation version |
| created_at | TIMESTAMPTZ | Creation time |

Primary Key: id

Foreign Key: profiles(id)

## 3.4 Community Projects

Purpose: Stores renewable energy projects created by communities.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Project ID |
| title | TEXT | Project title |
| description | TEXT | Project details |
| location | TEXT | Project location |
| energy_type | TEXT | Renewable energy type |
| status | TEXT | Project status |
| created_by | UUID | Project creator |
| created_at | TIMESTAMPTZ | Creation time |

Primary Key: id

Foreign Key: profiles(id)

## 3.5 Community Events

Purpose: Stores awareness programs and renewable energy events.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Event ID |
| title | TEXT | Event title |
| description | TEXT | Event details |
| location | TEXT | Event location |
| event_date | TIMESTAMPTZ | Event date |
| created_at | TIMESTAMPTZ | Creation time |

Primary Key: id

## 3.6 Event Registrations

Purpose: Manages user registrations for community events.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Registration ID |
| event_id | UUID | Event reference |
| user_id | UUID | Registered user |
| registered_at | TIMESTAMPTZ | Registration time |

Primary Key: id

Foreign Keys:
- event_id references community_events(id)
- user_id references profiles(id)

## 3.7 Notifications

Purpose: Stores notifications for users.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Notification ID |
| user_id | UUID | User reference |
| title | TEXT | Notification title |
| message | TEXT | Notification content |
| is_read | BOOLEAN | Read status |
| created_at | TIMESTAMPTZ | Creation time |

Primary Key: id

Foreign Key: profiles(id)

# 4. Entity Relationship Overview

auth.users
    |
    | 1:1
    v
profiles
    |
    | 1:M
    +------ energy_records
    |
    +------ solar_predictions
    |
    +------ community_projects
    |
    +------ event_registrations
    |
    +------ notifications

community_events
    |
    | 1:M
    v
event_registrations

Relationship explanation:

- One authentication user has one profile.
- One profile can have multiple energy records.
- One profile can have multiple solar predictions.
- One profile can create multiple community projects.
- One profile can register for multiple events.
- One community event can have multiple registrations.
- One profile can receive multiple notifications.

# 5. Security Design

GREENCONNECT uses Supabase Row Level Security (RLS).

Security principles:

1. Users can access only their permitted personal records.
2. Users cannot read another user's private energy records.
3. Event registration is restricted to authorized users.
4. Administrative operations require appropriate authorization.
5. Public community information is accessible according to its RLS policies.
6. Supabase service-role keys must never be exposed in frontend code.

# 6. Indexing Strategy

Indexes help improve database query performance.

Recommended indexes:

- energy_records(user_id)
- energy_records(recorded_at)
- solar_predictions(user_id)
- solar_predictions(prediction_date)
- community_projects(created_by)
- event_registrations(event_id)
- event_registrations(user_id)
- notifications(user_id)

Create only indexes that are not already present in schema.sql.

# 7. AI and ML Integration

The database can support future AI and ML features.

Potential applications:

- Solar generation forecasting
- Electricity consumption analysis
- Renewable energy recommendations
- Carbon footprint analysis
- Community energy insights

Current Edge Functions include:

- energy-prediction
- ai-chatbot
- solar-recommendation
- carbon-analysis

Important: These functions currently use rule-based calculations or API-powered language generation. They are not automatically trained machine learning models.

# 8. Data Flow

1. User registers or logs in.
2. Supabase Auth verifies the user.
3. User-specific information is stored in PostgreSQL.
4. Frontend requests authorized data.
5. Edge Functions perform calculations and analysis.
6. Results are returned to the frontend.
7. Dashboard displays the results.

# 9. Future Enhancements

- Weather data integration
- Real-time smart meter integration
- Battery monitoring
- Machine learning model training
- Advanced analytics
- Government scheme verification
- Community energy sharing
- Audit logs and improved security

# 10. Conclusion

The GREENCONNECT database provides a structured foundation for managing renewable energy information, community participation and energy analysis.

The architecture is designed to support future expansion, secure data management and integration with AI and ML technologies.
