
========================================
          STUDYSPHERE PROJECT
========================================

Project Type:
Student Study Community Website

Technologies Used:
1. HTML
2. CSS
3. JavaScript
4. Supabase
5. PostgreSQL Database


========================================
          PROJECT FILES
========================================

1. index.html
2. style.css
3. script.js
4. supabase-config.js
5. supabase-schema.sql
6. profile.html
7. profile.css
8. profile.js
9. matches.html
10. matches.css
11. matches.js
12. README-SETUP.txt


========================================
          SETUP INSTRUCTIONS
========================================

STEP 1: SUPABASE

1. Create a Supabase account.
2. Create a new project named StudySphere.
3. Open SQL Editor.
4. Run supabase-schema.sql.
5. Open Project Settings or Connect.
6. Copy your Project URL and Publishable Key.
7. Add both values to supabase-config.js.


STEP 2: EMAIL AUTHENTICATION

1. Open Supabase Authentication.
2. Open Sign In / Providers.
3. Enable Email authentication.
4. Configure email confirmation according to
   your project requirements.


STEP 3: RUN THE WEBSITE

Option A: VS CODE LIVE SERVER

1. Open the StudySphere folder in VS Code.
2. Install the Live Server extension.
3. Right-click index.html.
4. Select Open with Live Server.


Option B: PYTHON SERVER

1. Open terminal inside the project folder.
2. Run:

   python -m http.server 5500

3. Open your browser.
4. Visit:

   http://localhost:5500


========================================
          WEBSITE FEATURES
========================================

1. Student registration and login.
2. Student profile creation.
3. Custom subject addition and removal.
4. Study preference selection.
5. Shared student profiles.
6. Compatibility score calculation.
7. Common subject matching.
8. Study partner discovery.
9. Connection request sending.
10. Logout functionality.


========================================
          IMPORTANT NOTES
========================================

1. Never expose your Supabase secret or
   service_role key in frontend code.

2. Use the Publishable Key in the frontend.

3. Students must verify their email if
   email confirmation is enabled.

4. Use two or more student accounts to
   test the matching functionality.

5. Incoming request acceptance and rejection
   functionality is not implemented yet.


========================================
             END PROJECT
========================================
