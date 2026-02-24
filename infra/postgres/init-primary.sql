-- Configure replication for read replica access

-- 1. Create a dedicated replication user
CREATE ROLE repl_user WITH REPLICATION LOGIN PASSWORD 'repl_password';

-- 2. Configure max_wal_senders (usually on by default in modern Postgres)
ALTER SYSTEM SET max_wal_senders TO '10';

-- 3. Configure pg_hba.conf to allow the replica to connect
-- Since this is inside Docker, we'll configure it dynamically via a shell script next to the entrypoint
-- In Alpine it's safe to append to pg_hba.conf using a heredoc in the init DB script context.

-- Ensure the public 'shortener' DB allows repl_user
GRANT CONNECT ON DATABASE shortener TO repl_user;
GRANT USAGE ON SCHEMA public TO repl_user;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO repl_user;

-- The actual WAL stream replication requires changes to postgresql.conf and pg_hba.conf 
-- which will be executed by the postgres-primary container start script automatically.
