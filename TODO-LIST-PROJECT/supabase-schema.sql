
-- ==========================================
-- STUDYSPHERE DATABASE
-- ==========================================

-- 1. STUDENT PROFILES TABLE

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

    full_name TEXT NOT NULL DEFAULT '',
    subjects TEXT[] NOT NULL DEFAULT '{}',

    study_style TEXT DEFAULT '',
    preferred_time TEXT DEFAULT '',
    interaction_preference TEXT DEFAULT '',
    group_size TEXT DEFAULT '',

    bio TEXT DEFAULT '',

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- 2. CONNECTION REQUESTS TABLE

CREATE TABLE IF NOT EXISTS public.connection_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'rejected')),

    created_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT different_users CHECK (sender_id <> receiver_id),

    CONSTRAINT unique_connection UNIQUE (sender_id, receiver_id)
);


-- 3. INDEXES

CREATE INDEX IF NOT EXISTS profiles_subjects_idx
ON public.profiles USING GIN (subjects);

CREATE INDEX IF NOT EXISTS connection_receiver_idx
ON public.connection_requests (receiver_id);

CREATE INDEX IF NOT EXISTS connection_sender_idx
ON public.connection_requests (sender_id);


-- 4. ENABLE ROW LEVEL SECURITY

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connection_requests ENABLE ROW LEVEL SECURITY;


-- 5. PROFILE POLICIES

CREATE POLICY "Authenticated users can view profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can create their own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);


-- 6. CONNECTION REQUEST POLICIES

CREATE POLICY "Users can view their own requests"
ON public.connection_requests
FOR SELECT
TO authenticated
USING (
    auth.uid() = sender_id
    OR auth.uid() = receiver_id
);

CREATE POLICY "Users can send connection requests"
ON public.connection_requests
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Receivers can respond to requests"
ON public.connection_requests
FOR UPDATE
TO authenticated
USING (auth.uid() = receiver_id)
WITH CHECK (auth.uid() = receiver_id);


-- 7. AUTOMATIC PROFILE CREATION AFTER SIGNUP

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')
    );

    RETURN NEW;
END;
$$;


-- 8. CREATE SIGNUP TRIGGER

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();
