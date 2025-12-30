---
description: How to setup Fiscana on a new machine
---

1. **Clone the Project**
   Open your terminal and run:

   ```bash
   git clone https://github.com/togay-aytemiz/fiscana.git
   cd fiscana
   ```

2. **Install Dependencies**
   Install the required packages:

   ```bash
   npm install
   ```

3. **Configure Environment**
   Create your local environment file:

   ```bash
   cp .env.example .env
   ```

   Then open `.env` and fill in your Supabase credentials found in your Supabase Dashboard (Settings -> API):
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`

4. **Start the App**
   Run the development server:
   ```bash
   npx expo start --clear
   ```
