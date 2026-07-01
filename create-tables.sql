-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  union_id VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255),
  avatar VARCHAR(2000),
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  phone VARCHAR(50),
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create quote_requests table
CREATE TABLE IF NOT EXISTS quote_requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  shipment_type VARCHAR(100) NOT NULL,
  origin VARCHAR(255) NOT NULL,
  destination VARCHAR(255) NOT NULL,
  weight VARCHAR(100),
  dimensions VARCHAR(255),
  description TEXT,
  customer_name VARCHAR(255),
  customer_email VARCHAR(255),
  customer_phone VARCHAR(100),
  company_name VARCHAR(255),
  special_instructions TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create indexes for quote_requests
CREATE INDEX IF NOT EXISTS idx_quote_requests_user_id ON quote_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_quote_requests_status ON quote_requests(status);

-- Create consignments table
CREATE TABLE IF NOT EXISTS consignments (
  id SERIAL PRIMARY KEY,
  tracking_code VARCHAR(50) NOT NULL UNIQUE,
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255),
  customer_phone VARCHAR(100),
  origin VARCHAR(255) NOT NULL,
  destination VARCHAR(255) NOT NULL,
  weight VARCHAR(100),
  dimensions VARCHAR(255),
  service_type VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'PICKUP_SCHEDULED',
  special_instructions TEXT,
  shipment_date TIMESTAMP WITH TIME ZONE,
  receiving_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create indexes for consignments
CREATE INDEX IF NOT EXISTS idx_consignments_tracking_code ON consignments(tracking_code);
CREATE INDEX IF NOT EXISTS idx_consignments_status ON consignments(status);

-- Create consignment_status_updates table
CREATE TABLE IF NOT EXISTS consignment_status_updates (
  id SERIAL PRIMARY KEY,
  consignment_id INTEGER NOT NULL REFERENCES consignments(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL,
  location VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create index for consignment_status_updates
CREATE INDEX IF NOT EXISTS idx_consignment_updates_consignment_id ON consignment_status_updates(consignment_id);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for users
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger for quote_requests
DROP TRIGGER IF EXISTS update_quote_requests_updated_at ON quote_requests;
CREATE TRIGGER update_quote_requests_updated_at
BEFORE UPDATE ON quote_requests
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger for consignments
DROP TRIGGER IF EXISTS update_consignments_updated_at ON consignments;
CREATE TRIGGER update_consignments_updated_at
BEFORE UPDATE ON consignments
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
