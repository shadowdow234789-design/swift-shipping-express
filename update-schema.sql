-- Add new columns to consignments table
ALTER TABLE consignments ADD COLUMN IF NOT EXISTS shipment_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE consignments ADD COLUMN IF NOT EXISTS receiving_date TIMESTAMP WITH TIME ZONE;

-- Verify the changes
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'consignments' 
ORDER BY ordinal_position;
