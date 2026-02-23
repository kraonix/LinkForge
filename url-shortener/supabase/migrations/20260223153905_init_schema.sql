CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    tier VARCHAR(50) DEFAULT 'free'
);

CREATE TABLE public.urls (
    id BIGINT PRIMARY KEY,
    hash VARCHAR(15) UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_urls_hash ON public.urls(hash);
CREATE INDEX idx_urls_user_id ON public.urls(user_id);
