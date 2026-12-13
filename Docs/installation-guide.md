
# GREENCONNECT 3.0
## Installation and Setup Guide

**Project:** Community Renewable Energy Awareness and Management Portal

**Tagline:** Empowering Communities, Building a Sustainable Future.

---

# 1. Introduction

This guide explains how to set up and run the GREENCONNECT project.

GREENCONNECT uses HTML, CSS, JavaScript, Supabase, PostgreSQL and Supabase Edge Functions.

# 2. System Requirements

Required software and services:

- Android phone, Windows or Linux computer
- Acode or another code editor
- Modern web browser
- Internet connection
- GitHub account
- Supabase account
- OpenAI API account (for the AI chatbot)

# 3. Project Download

1. Open the GREENCONNECT GitHub repository.
2. Download or clone the project.
3. Extract the project folder if downloaded as ZIP.
4. Open the project folder in your code editor.

# 4. Project Structure

GREENCONNECT/
|
|-- index.html
|-- login.html
|-- register.html
|-- README.md
|
|-- css/
|   |-- style.css
|   |-- components.css
|
|-- js/
|   |-- main.js
|   |-- auth.js
|   |-- dashboard.js
|
|-- pages/
|   |-- awareness.html
|   |-- dashboard.html
|   |-- solar-calculator.html
|   |-- schemes.html
|   |-- community.html
|   |-- smart-grid.html
|   |-- carbon-calculator.html
|   |-- ai-insights.html
|   |-- event.html
|   |-- prediction.html
|   |-- profile.html
|   |-- admin.html
|
|-- assets/
|   |-- images/
|   |-- icons/
|   |-- logo/
|
|-- supabase/
|   |-- schema.sql
|   |-- seed.sql
|   |-- migrations/
|   |-- functions/
|       |-- energy-prediction/
|       |-- ai-chatbot/
|       |-- solar-recommendation/
|       |-- carbon-analysis/
|
|-- docs/
|   |-- database-design.md
|   |-- features.md
|   |-- installation.md

Note: This is the intended structure. Keep any additional files and folders already present in your actual project.

# 5. Frontend Setup

Step 1: Open the project in Acode.

Step 2: Locate index.html.

Step 3: Check that CSS and JavaScript paths match the actual project structure.

Step 4: Save all files.

Step 5: Preview the website using Acode Preview or a local web server.

# 6. Supabase Setup

Step 1: Visit https://supabase.com/

Step 2: Sign in or create an account.

Step 3: Create a new Supabase project.

Step 4: Open SQL Editor.

Step 5: Copy the contents of supabase/schema.sql.

Step 6: Execute the SQL and verify that the expected tables are created.

Step 7: Open SQL Editor again.

Step 8: Run supabase/seed.sql to insert demonstration community projects and events.

Important: Run seed.sql only after schema.sql has executed successfully.

# 7. Supabase API Configuration

1. Open Project Settings in Supabase.
2. Find the API settings.
3. Copy the project URL.
4. Obtain the publishable key or legacy anon key supported by your client setup.
5. Configure these values in your frontend Supabase client.

Example:

const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

Use the public publishable/anon key in the frontend with properly configured RLS policies.

Never place a service-role key or secret key in frontend JavaScript or GitHub.

# 8. Edge Function Setup

GREENCONNECT uses the following Supabase Edge Functions:

1. energy-prediction
2. ai-chatbot
3. solar-recommendation
4. carbon-analysis

Each function should be deployed separately using the Supabase Dashboard or Supabase CLI.

For Dashboard deployment:

1. Open your Supabase project.
2. Navigate to Edge Functions.
3. Create a function using the matching folder name.
4. Paste the corresponding index.ts code.
5. Deploy the function.
6. Test the function using valid request data.

# 9. AI Chatbot Configuration

The AI chatbot requires an OpenAI API key.

1. Create or access your OpenAI API account.
2. Generate an API key.
3. Open Supabase project secrets.
4. Add the secret:

OPENAI_API_KEY

5. Deploy or redeploy the ai-chatbot function.
6. Test the chatbot using an authenticated request.

Never expose the OpenAI API key in frontend JavaScript.

API usage may incur separate charges. A ChatGPT subscription does not automatically include OpenAI API credits.

# 10. Running the Website

For local testing:

1. Open the project folder in Acode.
2. Open index.html.
3. Start the available preview or local server.
4. Test navigation and page links.
5. Check browser console errors.
6. Test forms and interactive features.

Some authentication and backend features require a deployed site and configured Supabase project.

# 11. GitHub Deployment

1. Open your GitHub repository.
2. Upload the project files.
3. Commit and push the latest changes.
4. Open repository Settings.
5. Select Pages.
6. Choose the correct deployment branch and folder.
7. Save the configuration.
8. Open the published website URL.

GitHub Pages hosts static frontend files. It does not run Supabase Edge Functions itself. Those functions must be deployed to Supabase.

# 12. Testing Checklist

- [ ] Homepage opens successfully.
- [ ] Navigation links work.
- [ ] Login and registration are configured.
- [ ] Awareness page displays correctly.
- [ ] Dashboard charts load.
- [ ] Solar calculator works.
- [ ] Solar recommendation function responds.
- [ ] Carbon calculator works.
- [ ] Carbon analysis function responds.
- [ ] AI chatbot responds.
- [ ] Community page loads.
- [ ] Event page loads.
- [ ] Database tables exist.
- [ ] RLS policies are enabled and tested.
- [ ] Website works on mobile screens.

# 13. Troubleshooting

Problem: Website CSS is missing.

Solution: Check relative CSS file paths.

Problem: Supabase connection fails.

Solution: Verify project URL, public key and network connection.

Problem: Database tables are missing.

Solution: Check SQL Editor execution results.

Problem: AI chatbot does not respond.

Solution: Verify OpenAI API key, function deployment, authentication and API usage availability.

Problem: GitHub Pages shows a 404 error.

Solution: Verify the repository Pages configuration and index.html location.

Problem: Edge Function returns an error.

Solution: Check function logs and request data.

# 14. Important Security Notes

- Never publish private API keys.
- Enable and test RLS policies.
- Validate user input on the backend.
- Restrict administrative operations.
- Configure production CORS to allow only trusted origins.
- Add rate limiting and usage controls to public functions.

# 15. Conclusion

GREENCONNECT can be developed and tested using the setup steps in this guide.

Configure the frontend, Supabase database, authentication and Edge Functions before treating the application as a fully operational platform.
