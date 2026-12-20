-- Temporarily disable RLS on profiles table to allow admin login
-- This is a quick fix - you should re-enable with proper policies later

-- Drop ALL existing policies
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'profiles') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON profiles';
    END LOOP;
END $$;

-- Disable RLS completely (temporary solution)
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Grant full access to authenticated users (temporary)
GRANT ALL ON profiles TO authenticated;
GRANT ALL ON profiles TO anon;
GRANT ALL ON profiles TO service_role;
