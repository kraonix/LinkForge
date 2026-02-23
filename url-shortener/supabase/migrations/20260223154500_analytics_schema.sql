CREATE TABLE public.clicks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    url_hash VARCHAR(15) REFERENCES public.urls(hash) ON DELETE CASCADE,
    click_timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    ip_hash VARCHAR(64),
    user_agent TEXT,
    country_code VARCHAR(2)
);

CREATE INDEX idx_clicks_url_hash ON public.clicks(url_hash);
CREATE INDEX idx_clicks_timestamp ON public.clicks(click_timestamp);
