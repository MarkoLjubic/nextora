-- Runs only when the data volume is created from scratch. The e2e suite
-- truncates the tables it touches, so it gets a database of its own rather
-- than emptying the one the running application holds its data in.
CREATE DATABASE nextora_test OWNER nextora;
