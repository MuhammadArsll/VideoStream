-- Initialize the database
CREATE DATABASE appdb;

-- Connect to the database
\c appdb;

-- Create tables if they don't exist (these will be created by services, but this ensures the DB is ready)
-- The actual schema will be managed by the individual services
