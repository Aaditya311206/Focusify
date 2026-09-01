# Supabase Database Setup & Connection Guide

To make your **Focusify** project fully production-ready, follow these simple steps to connect it to your Supabase database.

---

## Step 1: Create a Supabase Project
1. Go to [Supabase](https://supabase.com/) and sign in or create a free account.
2. Click **New Project** and select your organization.
3. Choose a project name (e.g., `Focusify`), set a secure database password, choose a hosting region close to you, and click **Create new project**.
4. Wait a couple of minutes for your database to provision.

---

## Step 2: Initialize the Database Schema
1. Once your project dashboard is ready, click on the **SQL Editor** tab in the left-hand navigation panel (it looks like a `SQL` terminal icon).
2. Click **New Query** (or **Blank query**).
3. Open the file [schema.sql](file:///c:/Projects/Focusify%20Final/server/schema.sql) in this workspace.
4. Copy the entire contents of `schema.sql` and paste it into the Supabase SQL editor.
5. Click the **Run** button (top-right of the editor pane).
   - *This will create the tables `focus_config` and `focus_history`, enable Row Level Security (RLS), add public API access policies, and insert a default configuration row.*

---

## Step 3: Copy Your API Credentials
1. Navigate to **Project Settings** (the gear icon at the bottom of the left sidebar).
2. Click on the **API** settings tab under the "Project Settings" menu.
3. Locate the **Project API keys** and copy the following two values:
   - **Project URL** (e.g., `https://your-project-id.supabase.co`)
   - **anon / public** key (the long string next to the `anon` label)

---

## Step 4: Configure Your Backend Environment Variables
1. Open the file [server/.env](file:///c:/Projects/Focusify%20Final/server/.env) in your editor.
2. Replace the placeholder values with your actual Supabase credentials:
   ```env
   PORT=5050
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
3. Save the file.

---

## Step 5: Start/Restart the Server
1. Go to your terminal and run:
   ```bash
   node server.js
   ```
2. The output should now display:
   ```text
   🚀 Supabase Client successfully initialized.
   ✨ Focusify API server listening on http://localhost:5050
   ```

At this point, your Express API server is fully production-ready and connected to your cloud Supabase database! Any sites you add on the React dashboard or any blocks recorded by the extension will be written to Supabase in real-time.
