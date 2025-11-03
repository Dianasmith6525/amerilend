
-- Database Partitioning for Performance
-- Partition large tables by date for better query performance

-- Partition audit_logs by month
CREATE TABLE IF NOT EXISTS audit_logs_partitioned (
    LIKE audit_logs INCLUDING ALL
) PARTITION BY RANGE (timestamp);

-- Create monthly partitions for audit logs
CREATE TABLE IF NOT EXISTS audit_logs_2024_11 PARTITION OF audit_logs_partitioned
    FOR VALUES FROM ('2024-11-01') TO ('2024-12-01');

CREATE TABLE IF NOT EXISTS audit_logs_2024_12 PARTITION OF audit_logs_partitioned
    FOR VALUES FROM ('2024-12-01') TO ('2025-01-01');

CREATE TABLE IF NOT EXISTS audit_logs_2025_01 PARTITION OF audit_logs_partitioned
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

-- Partition loan_applications by status and creation date
CREATE TABLE IF NOT EXISTS loan_applications_partitioned (
    LIKE loan_applications INCLUDING ALL
) PARTITION BY LIST (status);

CREATE TABLE IF NOT EXISTS loan_applications_active PARTITION OF loan_applications_partitioned
    FOR VALUES IN ('pending', 'under_review', 'approved');

CREATE TABLE IF NOT EXISTS loan_applications_inactive PARTITION OF loan_applications_partitioned
    FOR VALUES IN ('rejected', 'cancelled', 'completed');

-- Partition payments by date
CREATE TABLE IF NOT EXISTS payments_partitioned (
    LIKE payments INCLUDING ALL
) PARTITION BY RANGE (created_at);

-- Create quarterly partitions for payments
CREATE TABLE IF NOT EXISTS payments_2024_q4 PARTITION OF payments_partitioned
    FOR VALUES FROM ('2024-10-01') TO ('2025-01-01');

CREATE TABLE IF NOT EXISTS payments_2025_q1 PARTITION OF payments_partitioned
    FOR VALUES FROM ('2025-01-01') TO ('2025-04-01');

-- Function to create new partitions automatically
CREATE OR REPLACE FUNCTION create_monthly_partition(table_name text, start_date date)
RETURNS void AS $$
DECLARE
    partition_name text;
    end_date date;
BEGIN
    partition_name := table_name || '_' || to_char(start_date, 'YYYY_MM');
    end_date := start_date + interval '1 month';
    
    EXECUTE format('CREATE TABLE IF NOT EXISTS %I PARTITION OF %I
                    FOR VALUES FROM (%L) TO (%L)',
                   partition_name, table_name || '_partitioned', start_date, end_date);
END;
$$ LANGUAGE plpgsql;

-- Schedule partition creation for next 12 months
DO $$
DECLARE
    i integer;
    partition_date date;
BEGIN
    FOR i IN 0..11 LOOP
        partition_date := date_trunc('month', CURRENT_DATE) + (i || ' months')::interval;
        PERFORM create_monthly_partition('audit_logs', partition_date);
        PERFORM create_monthly_partition('payments', partition_date);
    END LOOP;
END $$;
