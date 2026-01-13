# Database Documentation - Household Inventory & Document Manager

A comprehensive guide to the database schema, structure, relationships, and migration strategies for the Household Inventory & Document Manager application.

## 📋 Table of Contents

- [Overview](#overview)
- [Database Choice](#database-choice)
- [Schema Design](#schema-design)
- [Core Tables](#core-tables)
- [Relationships](#relationships)
- [Indexes](#indexes)
- [Migration Scripts](#migration-scripts)
- [Data Seeding](#data-seeding)
- [Extension Guidelines](#extension-guidelines)
- [Performance Optimization](#performance-optimization)
- [Backup and Recovery](#backup-and-recovery)

## 🎯 Overview

The database schema is designed to support a comprehensive household inventory management system with the following core functionalities:

- **Physical Product Management** - Track appliances, electronics, furniture
- **Digital Asset Management** - Software licenses, subscriptions, digital purchases
- **Accessory Organization** - Cables, adapters, components with compatibility tracking
- **Document Storage** - Bills, receipts, manuals, warranties
- **Maintenance Tracking** - Service logs, AMCs, warranty management
- **Financial Planning** - Purchase planning, insurance, budgeting
- **Location Management** - Physical space organization
- **User Preferences** - Settings, notifications, customization

## 🗄️ Database Choice

### Recommended: PostgreSQL 14+

**Advantages:**
- Excellent JSON support for flexible schemas
- Full-text search capabilities
- Advanced indexing options
- ACID compliance
- Scalability
- Rich ecosystem

**Alternative Options:**
- **SQLite** - For single-user desktop applications
- **MySQL 8.0+** - For shared hosting environments
- **MongoDB** - For document-heavy use cases

## 🏗️ Schema Design

### Design Principles

1. **Normalization** - Proper 3NF structure to eliminate redundancy
2. **Flexibility** - JSON fields for extensible metadata
3. **Performance** - Strategic indexing and query optimization
4. **Integrity** - Foreign key constraints and data validation
5. **Auditability** - Created/updated timestamps on all entities
6. **Scalability** - Prepared for multi-user scenarios

### Entity Relationship Overview

```
Users (1) → (∞) Products → (∞) Documents
     ↓           ↓             ↓
Categories ← Products → Warranties → ServiceLogs
     ↓           ↓             ↓
Locations ← Products → AMCs → Notifications
     ↓           ↓             ↓
Settings    Accessories    CalendarEvents
```

## 📊 Core Tables

### 1. Users Table

Manages user accounts and authentication.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    household_name VARCHAR(255),
    default_currency VARCHAR(3) DEFAULT 'INR',
    date_format VARCHAR(20) DEFAULT 'DD/MM/YYYY',
    timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
    avatar_url TEXT,
    email_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
```

### 2. Categories Table

Organizes items into logical groups with visual theming.

```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    color VARCHAR(7) NOT NULL, -- Hex color code
    icon VARCHAR(50), -- Icon name from Lucide
    type VARCHAR(50) DEFAULT 'product', -- product, accessory, digital
    parent_category_id UUID REFERENCES categories(id),
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT unique_user_category_name UNIQUE(user_id, name, type)
);

-- Indexes
CREATE INDEX idx_categories_user_id ON categories(user_id);
CREATE INDEX idx_categories_type ON categories(type);
CREATE INDEX idx_categories_parent_id ON categories(parent_category_id);
```

### 3. Locations Table

Manages physical spaces and storage areas.

```sql
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL, -- room, area, storage
    parent_location_id UUID REFERENCES locations(id),
    image_url TEXT,
    qr_code TEXT, -- For quick location identification
    coordinates JSONB, -- {x: number, y: number} for floor plans
    metadata JSONB, -- Flexible additional data
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT unique_user_location_name UNIQUE(user_id, name)
);

-- Indexes
CREATE INDEX idx_locations_user_id ON locations(user_id);
CREATE INDEX idx_locations_type ON locations(type);
CREATE INDEX idx_locations_parent_id ON locations(parent_location_id);
CREATE INDEX idx_locations_coordinates ON locations USING GIN(coordinates);
```

### 4. Products Table

Core physical product inventory management.

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id),
    location_id UUID REFERENCES locations(id),
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(255),
    model VARCHAR(255),
    serial_number VARCHAR(255),
    purchase_date DATE,
    purchase_price DECIMAL(15,2),
    current_value DECIMAL(15,2), -- For depreciation tracking
    purchase_location VARCHAR(255), -- Store/website where purchased
    description TEXT,
    status VARCHAR(50) DEFAULT 'active', -- active, disposed, under-repair, lost, sold
    condition VARCHAR(50) DEFAULT 'excellent', -- excellent, good, fair, poor
    warranty_period_months INTEGER,
    energy_rating VARCHAR(10), -- Energy efficiency rating
    specifications JSONB, -- Technical specifications
    images JSONB, -- Array of image URLs
    tags JSONB, -- Array of searchable tags
    qr_code TEXT, -- For quick identification
    barcode TEXT, -- Product barcode/UPC
    notes TEXT,
    is_favorite BOOLEAN DEFAULT FALSE,
    depreciation_rate DECIMAL(5,2) DEFAULT 0.00, -- Annual depreciation %
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_status CHECK (status IN ('active', 'disposed', 'under-repair', 'lost', 'sold')),
    CONSTRAINT check_condition CHECK (condition IN ('excellent', 'good', 'fair', 'poor'))
);

-- Indexes
CREATE INDEX idx_products_user_id ON products(user_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_location_id ON products(location_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_purchase_date ON products(purchase_date);
CREATE INDEX idx_products_brand_model ON products(brand, model);
CREATE INDEX idx_products_serial_number ON products(serial_number);
CREATE INDEX idx_products_tags ON products USING GIN(tags);
CREATE INDEX idx_products_search ON products USING GIN(to_tsvector('english', name || ' ' || COALESCE(brand, '') || ' ' || COALESCE(model, '')));
```

### 5. Accessories Table

Manages device accessories and components.

```sql
CREATE TABLE accessories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id),
    location_id UUID REFERENCES locations(id),
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(255),
    model VARCHAR(255),
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10,2),
    total_value DECIMAL(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    purchase_date DATE,
    condition VARCHAR(50) DEFAULT 'new', -- new, good, fair, poor
    compatible_devices JSONB, -- Array of compatible product IDs or device names
    specifications JSONB, -- Technical specifications
    images JSONB, -- Array of image URLs
    usage_frequency VARCHAR(50), -- daily, weekly, monthly, rarely
    last_used_date DATE,
    notes TEXT,
    is_consumable BOOLEAN DEFAULT FALSE, -- Batteries, cables that wear out
    minimum_quantity INTEGER DEFAULT 1, -- For stock alerts
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_quantity_positive CHECK (quantity >= 0),
    CONSTRAINT check_condition CHECK (condition IN ('new', 'good', 'fair', 'poor'))
);

-- Indexes
CREATE INDEX idx_accessories_user_id ON accessories(user_id);
CREATE INDEX idx_accessories_category_id ON accessories(category_id);
CREATE INDEX idx_accessories_location_id ON accessories(location_id);
CREATE INDEX idx_accessories_quantity ON accessories(quantity);
CREATE INDEX idx_accessories_compatible ON accessories USING GIN(compatible_devices);
```

### 6. Digital Products Table

Software licenses and digital purchases.

```sql
CREATE TABLE digital_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id),
    name VARCHAR(255) NOT NULL,
    vendor VARCHAR(255) NOT NULL,
    version VARCHAR(100),
    platform VARCHAR(100), -- Windows, macOS, Web, iOS, Android, etc.
    purchase_date DATE,
    purchase_price DECIMAL(10,2),
    purchase_platform VARCHAR(255), -- Steam, App Store, Direct, etc.
    license_type VARCHAR(50) NOT NULL, -- perpetual, subscription, trial, free
    license_key TEXT, -- Encrypted license key
    download_url TEXT,
    max_users INTEGER DEFAULT 1,
    current_users INTEGER DEFAULT 0,
    system_requirements TEXT,
    installation_notes TEXT,
    status VARCHAR(50) DEFAULT 'active', -- active, expired, cancelled, trial
    expiry_date DATE,
    auto_renewal BOOLEAN DEFAULT FALSE,
    subscription_details JSONB, -- Subscription-specific data
    backup_files JSONB, -- Installation files/backup locations
    activation_limit INTEGER,
    current_activations INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_license_type CHECK (license_type IN ('perpetual', 'subscription', 'trial', 'free')),
    CONSTRAINT check_status CHECK (status IN ('active', 'expired', 'cancelled', 'trial')),
    CONSTRAINT check_users CHECK (current_users <= max_users)
);

-- Indexes
CREATE INDEX idx_digital_products_user_id ON digital_products(user_id);
CREATE INDEX idx_digital_products_category_id ON digital_products(category_id);
CREATE INDEX idx_digital_products_vendor ON digital_products(vendor);
CREATE INDEX idx_digital_products_license_type ON digital_products(license_type);
CREATE INDEX idx_digital_products_status ON digital_products(status);
CREATE INDEX idx_digital_products_expiry ON digital_products(expiry_date);
```

### 7. Subscriptions Table

Recurring service management.

```sql
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id),
    linked_digital_product_id UUID REFERENCES digital_products(id),
    name VARCHAR(255) NOT NULL,
    provider VARCHAR(255) NOT NULL,
    service_type VARCHAR(50) NOT NULL, -- digital-service, insurance, maintenance, entertainment, utility, other
    cost DECIMAL(10,2) NOT NULL,
    billing_cycle VARCHAR(50) NOT NULL, -- monthly, quarterly, yearly, one-time
    currency VARCHAR(3) DEFAULT 'INR',
    next_billing_date DATE NOT NULL,
    auto_renewal BOOLEAN DEFAULT TRUE,
    payment_method VARCHAR(255),
    status VARCHAR(50) DEFAULT 'active', -- active, cancelled, paused, expired
    start_date DATE NOT NULL,
    end_date DATE, -- For fixed-term subscriptions
    cancellation_date DATE,
    description TEXT,
    website TEXT,
    contact_info VARCHAR(255),
    account_details JSONB, -- Login info, account numbers
    billing_history JSONB, -- Past billing records
    usage_metrics JSONB, -- Usage tracking data
    renewal_reminders JSONB, -- Reminder preferences
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_service_type CHECK (service_type IN ('digital-service', 'insurance', 'maintenance', 'entertainment', 'utility', 'other')),
    CONSTRAINT check_billing_cycle CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly', 'one-time')),
    CONSTRAINT check_status CHECK (status IN ('active', 'cancelled', 'paused', 'expired'))
);

-- Indexes
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_category_id ON subscriptions(category_id);
CREATE INDEX idx_subscriptions_next_billing ON subscriptions(next_billing_date);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_provider ON subscriptions(provider);
```

### 8. Documents Table

File storage and document management.

```sql
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    related_entity_type VARCHAR(50) NOT NULL, -- product, accessory, digital_product, subscription, warranty
    related_entity_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    document_type VARCHAR(50) NOT NULL, -- bill, warranty, manual, service, insurance, other
    description TEXT,
    file_url TEXT, -- Storage URL (local/cloud)
    file_name VARCHAR(255),
    file_size BIGINT, -- File size in bytes
    mime_type VARCHAR(255),
    file_hash VARCHAR(255), -- For integrity checking
    bill_details JSONB, -- Bill-specific information
    ocr_text TEXT, -- OCR extracted text for search
    tags JSONB, -- Searchable tags
    is_encrypted BOOLEAN DEFAULT FALSE,
    encryption_key_id UUID, -- Reference to encryption key
    upload_date TIMESTAMPTZ DEFAULT NOW(),
    last_accessed TIMESTAMPTZ,
    expiry_date DATE, -- For documents with expiration
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_document_type CHECK (document_type IN ('bill', 'warranty', 'manual', 'service', 'insurance', 'other')),
    CONSTRAINT check_entity_type CHECK (related_entity_type IN ('product', 'accessory', 'digital_product', 'subscription', 'warranty', 'insurance'))
);

-- Indexes
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_entity ON documents(related_entity_type, related_entity_id);
CREATE INDEX idx_documents_type ON documents(document_type);
CREATE INDEX idx_documents_upload_date ON documents(upload_date);
CREATE INDEX idx_documents_tags ON documents USING GIN(tags);
CREATE INDEX idx_documents_search ON documents USING GIN(to_tsvector('english', name || ' ' || COALESCE(description, '') || ' ' || COALESCE(ocr_text, '')));
```

### 9. Warranties Table

Product warranty tracking.

```sql
CREATE TABLE warranties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    provider VARCHAR(255) NOT NULL,
    warranty_type VARCHAR(50) DEFAULT 'manufacturer', -- manufacturer, extended, third-party
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    coverage_details TEXT,
    terms_and_conditions TEXT,
    claim_process TEXT,
    contact_info JSONB, -- Support contact information
    registration_number VARCHAR(255),
    purchase_price DECIMAL(10,2), -- Price of warranty (for extended warranties)
    coverage_amount DECIMAL(15,2), -- Maximum coverage amount
    deductible DECIMAL(10,2) DEFAULT 0.00,
    transferable BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) DEFAULT 'active', -- active, expired, claimed, cancelled
    reminder_days INTEGER DEFAULT 30, -- Days before expiry to remind
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_warranty_type CHECK (warranty_type IN ('manufacturer', 'extended', 'third-party')),
    CONSTRAINT check_status CHECK (status IN ('active', 'expired', 'claimed', 'cancelled')),
    CONSTRAINT check_dates CHECK (end_date > start_date)
);

-- Indexes
CREATE INDEX idx_warranties_user_id ON warranties(user_id);
CREATE INDEX idx_warranties_product_id ON warranties(product_id);
CREATE INDEX idx_warranties_end_date ON warranties(end_date);
CREATE INDEX idx_warranties_status ON warranties(status);
```

### 10. AMCs (Annual Maintenance Contracts) Table

Service contract management.

```sql
CREATE TABLE amcs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    provider VARCHAR(255) NOT NULL,
    contract_number VARCHAR(255),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    cost DECIMAL(10,2) NOT NULL,
    billing_frequency VARCHAR(50) DEFAULT 'yearly', -- monthly, quarterly, yearly
    services_included JSONB, -- Array of included services
    exclusions TEXT,
    contact_info JSONB,
    response_time VARCHAR(100), -- Emergency response commitment
    coverage_hours VARCHAR(100), -- Service hours coverage
    parts_coverage BOOLEAN DEFAULT TRUE,
    labor_coverage BOOLEAN DEFAULT TRUE,
    emergency_support BOOLEAN DEFAULT FALSE,
    auto_renewal BOOLEAN DEFAULT FALSE,
    renewal_notice_days INTEGER DEFAULT 30,
    status VARCHAR(50) DEFAULT 'active', -- active, expired, cancelled, suspended
    last_service_date DATE,
    next_service_due DATE,
    service_frequency VARCHAR(50), -- monthly, quarterly, bi-annual, annual
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_billing_frequency CHECK (billing_frequency IN ('monthly', 'quarterly', 'yearly')),
    CONSTRAINT check_status CHECK (status IN ('active', 'expired', 'cancelled', 'suspended')),
    CONSTRAINT check_dates CHECK (end_date > start_date)
);

-- Indexes
CREATE INDEX idx_amcs_user_id ON amcs(user_id);
CREATE INDEX idx_amcs_product_id ON amcs(product_id);
CREATE INDEX idx_amcs_end_date ON amcs(end_date);
CREATE INDEX idx_amcs_next_service ON amcs(next_service_due);
CREATE INDEX idx_amcs_status ON amcs(status);
```

### 11. Service Logs Table

Maintenance and repair history.

```sql
CREATE TABLE service_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    amc_id UUID REFERENCES amcs(id), -- If part of AMC
    service_date DATE NOT NULL,
    service_type VARCHAR(50) NOT NULL, -- maintenance, repair, installation, cleaning, inspection, upgrade
    provider VARCHAR(255) NOT NULL,
    technician_name VARCHAR(255),
    cost DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'INR',
    description TEXT NOT NULL,
    work_performed TEXT,
    parts_replaced JSONB, -- Array of parts with costs
    issues_found TEXT,
    recommendations TEXT,
    next_service_date DATE,
    service_rating INTEGER, -- 1-5 rating of service quality
    warranty_work BOOLEAN DEFAULT FALSE,
    emergency_service BOOLEAN DEFAULT FALSE,
    response_time_hours DECIMAL(4,2), -- How quickly they responded
    completion_time_hours DECIMAL(6,2), -- How long the work took
    before_images JSONB, -- Array of image URLs
    after_images JSONB, -- Array of image URLs
    documents JSONB, -- Service receipts, certificates
    status VARCHAR(50) DEFAULT 'completed', -- scheduled, in-progress, completed, cancelled
    scheduled_datetime TIMESTAMPTZ,
    completed_datetime TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_service_type CHECK (service_type IN ('maintenance', 'repair', 'installation', 'cleaning', 'inspection', 'upgrade')),
    CONSTRAINT check_rating CHECK (service_rating >= 1 AND service_rating <= 5),
    CONSTRAINT check_status CHECK (status IN ('scheduled', 'in-progress', 'completed', 'cancelled'))
);

-- Indexes
CREATE INDEX idx_service_logs_user_id ON service_logs(user_id);
CREATE INDEX idx_service_logs_product_id ON service_logs(product_id);
CREATE INDEX idx_service_logs_amc_id ON service_logs(amc_id);
CREATE INDEX idx_service_logs_service_date ON service_logs(service_date);
CREATE INDEX idx_service_logs_next_service ON service_logs(next_service_date);
CREATE INDEX idx_service_logs_provider ON service_logs(provider);
CREATE INDEX idx_service_logs_type ON service_logs(service_type);
```

### 12. Planned Purchases Table

Purchase planning and wishlist management.

```sql
CREATE TABLE planned_purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    estimated_cost DECIMAL(12,2),
    currency VARCHAR(3) DEFAULT 'INR',
    priority VARCHAR(50) DEFAULT 'medium', -- low, medium, high, urgent
    target_date DATE,
    research_notes TEXT,
    specifications_wanted JSONB,
    brands_considered JSONB, -- Array of brand preferences
    stores_to_check JSONB, -- Array of stores to compare prices
    price_alerts JSONB, -- Price tracking information
    reviews_research TEXT,
    alternatives JSONB, -- Alternative products considered
    budget_allocated DECIMAL(12,2),
    savings_progress DECIMAL(12,2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'researching', -- researching, ready, purchased, cancelled, on-hold
    purchase_decision_factors TEXT,
    seasonal_timing BOOLEAN DEFAULT FALSE, -- Wait for sales/seasons
    necessity_level VARCHAR(50) DEFAULT 'want', -- need, want, luxury
    replacement_for_product_id UUID REFERENCES products(id),
    purchased_product_id UUID REFERENCES products(id), -- Link when purchased
    purchase_date DATE,
    actual_cost DECIMAL(12,2),
    purchase_location VARCHAR(255),
    satisfaction_rating INTEGER, -- 1-5 rating after purchase
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    CONSTRAINT check_status CHECK (status IN ('researching', 'ready', 'purchased', 'cancelled', 'on-hold')),
    CONSTRAINT check_necessity CHECK (necessity_level IN ('need', 'want', 'luxury')),
    CONSTRAINT check_satisfaction CHECK (satisfaction_rating >= 1 AND satisfaction_rating <= 5)
);

-- Indexes
CREATE INDEX idx_planned_purchases_user_id ON planned_purchases(user_id);
CREATE INDEX idx_planned_purchases_category_id ON planned_purchases(category_id);
CREATE INDEX idx_planned_purchases_priority ON planned_purchases(priority);
CREATE INDEX idx_planned_purchases_status ON planned_purchases(status);
CREATE INDEX idx_planned_purchases_target_date ON planned_purchases(target_date);
```

### 13. Insurance Policies Table

Insurance coverage management.

```sql
CREATE TABLE insurance_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(255) NOT NULL,
    policy_number VARCHAR(255) NOT NULL,
    policy_type VARCHAR(50) NOT NULL, -- home, auto, life, health, personal-property
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    premium_amount DECIMAL(10,2) NOT NULL,
    premium_frequency VARCHAR(50) DEFAULT 'annual', -- monthly, quarterly, semi-annual, annual
    currency VARCHAR(3) DEFAULT 'INR',
    deductible DECIMAL(10,2) DEFAULT 0.00,
    coverage_limit DECIMAL(15,2),
    coverage_details JSONB, -- Detailed coverage information
    beneficiaries JSONB, -- Array of beneficiary information
    agent_info JSONB, -- Agent contact information
    payment_method VARCHAR(255),
    auto_pay BOOLEAN DEFAULT FALSE,
    policy_documents JSONB, -- Array of document references
    exclusions TEXT,
    claim_process TEXT,
    renewal_date DATE,
    grace_period_days INTEGER DEFAULT 30,
    status VARCHAR(50) DEFAULT 'active', -- active, expired, cancelled, lapsed
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_policy_type CHECK (policy_type IN ('home', 'auto', 'life', 'health', 'personal-property')),
    CONSTRAINT check_premium_frequency CHECK (premium_frequency IN ('monthly', 'quarterly', 'semi-annual', 'annual')),
    CONSTRAINT check_status CHECK (status IN ('active', 'expired', 'cancelled', 'lapsed')),
    CONSTRAINT check_dates CHECK (end_date > start_date)
);

-- Indexes
CREATE INDEX idx_insurance_policies_user_id ON insurance_policies(user_id);
CREATE INDEX idx_insurance_policies_policy_number ON insurance_policies(policy_number);
CREATE INDEX idx_insurance_policies_end_date ON insurance_policies(end_date);
CREATE INDEX idx_insurance_policies_renewal_date ON insurance_policies(renewal_date);
CREATE INDEX idx_insurance_policies_status ON insurance_policies(status);
```

### 14. Insurance Claims Table

Insurance claim tracking.

```sql
CREATE TABLE insurance_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    policy_id UUID NOT NULL REFERENCES insurance_policies(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id), -- If claim is for specific product
    claim_number VARCHAR(255) NOT NULL,
    claim_date DATE NOT NULL,
    incident_date DATE NOT NULL,
    claim_type VARCHAR(50) NOT NULL, -- theft, damage, loss, natural-disaster, accident, other
    claim_amount DECIMAL(12,2) NOT NULL,
    approved_amount DECIMAL(12,2),
    deductible_paid DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'INR',
    description TEXT NOT NULL,
    incident_location VARCHAR(255),
    police_report_number VARCHAR(255),
    witness_info JSONB,
    supporting_documents JSONB, -- Array of document references
    photos JSONB, -- Array of image URLs
    repair_estimates JSONB, -- Array of repair cost estimates
    status VARCHAR(50) DEFAULT 'filed', -- filed, under-review, approved, denied, paid, closed
    adjuster_info JSONB, -- Insurance adjuster contact
    timeline JSONB, -- Array of status updates with timestamps
    payment_date DATE,
    payment_method VARCHAR(255),
    denial_reason TEXT,
    appeal_info JSONB,
    settlement_details TEXT,
    lessons_learned TEXT, -- Prevention notes for future
    satisfaction_rating INTEGER, -- 1-5 rating of claim process
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_claim_type CHECK (claim_type IN ('theft', 'damage', 'loss', 'natural-disaster', 'accident', 'other')),
    CONSTRAINT check_status CHECK (status IN ('filed', 'under-review', 'approved', 'denied', 'paid', 'closed')),
    CONSTRAINT check_satisfaction CHECK (satisfaction_rating >= 1 AND satisfaction_rating <= 5),
    CONSTRAINT check_incident_date CHECK (incident_date <= claim_date)
);

-- Indexes
CREATE INDEX idx_insurance_claims_user_id ON insurance_claims(user_id);
CREATE INDEX idx_insurance_claims_policy_id ON insurance_claims(policy_id);
CREATE INDEX idx_insurance_claims_product_id ON insurance_claims(product_id);
CREATE INDEX idx_insurance_claims_claim_number ON insurance_claims(claim_number);
CREATE INDEX idx_insurance_claims_status ON insurance_claims(status);
CREATE INDEX idx_insurance_claims_incident_date ON insurance_claims(incident_date);
```

### 15. Calendar Events Table

Scheduling and reminder system.

```sql
CREATE TABLE calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    related_entity_type VARCHAR(50), -- product, warranty, amc, subscription, service_log, planned_purchase
    related_entity_id UUID,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_type VARCHAR(50) NOT NULL, -- warranty-expiry, amc-renewal, service-due, purchase-target, reminder, maintenance
    event_date DATE NOT NULL,
    event_time TIME,
    all_day BOOLEAN DEFAULT TRUE,
    location VARCHAR(255),
    priority VARCHAR(50) DEFAULT 'medium', -- low, medium, high, urgent
    status VARCHAR(50) DEFAULT 'scheduled', -- scheduled, completed, cancelled, postponed
    reminder_settings JSONB, -- Multiple reminder configurations
    recurrence_rule JSONB, -- Recurring event configuration
    attendees JSONB, -- For shared households
    cost_estimate DECIMAL(10,2),
    completion_notes TEXT,
    completion_date TIMESTAMPTZ,
    rescheduled_from_date DATE,
    rescheduled_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_event_type CHECK (event_type IN ('warranty-expiry', 'amc-renewal', 'service-due', 'purchase-target', 'reminder', 'maintenance')),
    CONSTRAINT check_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    CONSTRAINT check_status CHECK (status IN ('scheduled', 'completed', 'cancelled', 'postponed'))
);

-- Indexes
CREATE INDEX idx_calendar_events_user_id ON calendar_events(user_id);
CREATE INDEX idx_calendar_events_entity ON calendar_events(related_entity_type, related_entity_id);
CREATE INDEX idx_calendar_events_date ON calendar_events(event_date);
CREATE INDEX idx_calendar_events_type ON calendar_events(event_type);
CREATE INDEX idx_calendar_events_status ON calendar_events(status);
```

### 16. Notifications Table

System alerts and user notifications.

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL, -- warranty, amc, service, subscription, insurance, system, reminder
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    priority VARCHAR(50) DEFAULT 'medium', -- low, medium, high, urgent
    related_entity_type VARCHAR(50), -- product, warranty, amc, subscription, etc.
    related_entity_id UUID,
    action_required BOOLEAN DEFAULT FALSE,
    action_url TEXT, -- Deep link to relevant page
    read_at TIMESTAMPTZ,
    dismissed_at TIMESTAMPTZ,
    delivery_method VARCHAR(50) DEFAULT 'in-app', -- in-app, email, sms, push
    delivery_status VARCHAR(50) DEFAULT 'pending', -- pending, sent, delivered, failed
    delivery_attempt_count INTEGER DEFAULT 0,
    scheduled_for TIMESTAMPTZ, -- For scheduled notifications
    expires_at TIMESTAMPTZ,
    metadata JSONB, -- Additional notification data
    template_id VARCHAR(100), -- For consistent notification templates
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_notification_type CHECK (notification_type IN ('warranty', 'amc', 'service', 'subscription', 'insurance', 'system', 'reminder')),
    CONSTRAINT check_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    CONSTRAINT check_delivery_method CHECK (delivery_method IN ('in-app', 'email', 'sms', 'push')),
    CONSTRAINT check_delivery_status CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'failed'))
);

-- Indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(notification_type);
CREATE INDEX idx_notifications_read_at ON notifications(read_at);
CREATE INDEX idx_notifications_scheduled_for ON notifications(scheduled_for);
CREATE INDEX idx_notifications_entity ON notifications(related_entity_type, related_entity_id);
```

### 17. User Settings Table

User preferences and configuration.

```sql
CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(50) DEFAULT 'string', -- string, number, boolean, json, encrypted
    category VARCHAR(50) DEFAULT 'general', -- general, notifications, privacy, display, integrations
    description TEXT,
    is_encrypted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT unique_user_setting UNIQUE(user_id, setting_key),
    CONSTRAINT check_setting_type CHECK (setting_type IN ('string', 'number', 'boolean', 'json', 'encrypted'))
);

-- Indexes
CREATE INDEX idx_user_settings_user_id ON user_settings(user_id);
CREATE INDEX idx_user_settings_category ON user_settings(category);
CREATE INDEX idx_user_settings_key ON user_settings(setting_key);
```

### 18. Audit Logs Table

System activity tracking and security.

```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL, -- create, read, update, delete, login, logout
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    session_id VARCHAR(255),
    request_id VARCHAR(255),
    api_endpoint TEXT,
    http_method VARCHAR(10),
    response_status INTEGER,
    execution_time_ms INTEGER,
    additional_info JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
-- Partition by month for better performance
CREATE INDEX idx_audit_logs_created_at_month ON audit_logs(DATE_TRUNC('month', created_at));
```

## 🔗 Relationships

### Primary Relationships

1. **Users → All Entities** (1:N)
   - Every entity belongs to a specific user
   - Cascade delete for data privacy

2. **Categories → Products/Accessories/Digital Products** (1:N)
   - Organizational structure
   - Soft delete to preserve history

3. **Products → Documents/Warranties/AMCs/Service Logs** (1:N)
   - Product-centric data organization
   - Cascade delete for consistency

4. **Locations → Products/Accessories** (1:N)
   - Physical organization
   - Nullable for flexibility

### Secondary Relationships

1. **Planned Purchases → Products** (1:1)
   - Links planning to actual purchase
   - Optional relationship

2. **Digital Products → Subscriptions** (1:1)
   - Links software to recurring billing
   - Optional relationship

3. **AMCs → Service Logs** (1:N)
   - Service history under contracts
   - Optional relationship

4. **Insurance Policies → Claims** (1:N)
   - Claims under specific policies
   - Required relationship

## 📈 Indexes

### Performance Indexes

```sql
-- Composite indexes for common query patterns
CREATE INDEX idx_products_user_category_status ON products(user_id, category_id, status);
CREATE INDEX idx_warranties_user_status_enddate ON warranties(user_id, status, end_date);
CREATE INDEX idx_subscriptions_user_status_billing ON subscriptions(user_id, status, next_billing_date);
CREATE INDEX idx_service_logs_user_product_date ON service_logs(user_id, product_id, service_date DESC);

-- Search indexes
CREATE INDEX idx_products_full_text ON products USING GIN(
    to_tsvector('english', name || ' ' || COALESCE(brand, '') || ' ' || COALESCE(model, ''))
);
CREATE INDEX idx_documents_full_text ON documents USING GIN(
    to_tsvector('english', name || ' ' || COALESCE(description, '') || ' ' || COALESCE(ocr_text, ''))
);

-- Date-based indexes for alerts and reporting
CREATE INDEX idx_warranties_expiry_alert ON warranties(end_date) WHERE status = 'active';
CREATE INDEX idx_amcs_renewal_alert ON amcs(end_date) WHERE status = 'active';
CREATE INDEX idx_subscriptions_billing_alert ON subscriptions(next_billing_date) WHERE status = 'active';

-- JSON field indexes
CREATE INDEX idx_products_tags ON products USING GIN(tags);
CREATE INDEX idx_accessories_compatible ON accessories USING GIN(compatible_devices);
CREATE INDEX idx_digital_products_subscription ON digital_products USING GIN(subscription_details);
```

## 🔄 Migration Scripts

### Initial Schema Migration

```sql
-- Migration: 001_initial_schema.sql
-- Description: Create initial database schema for Household Inventory Manager

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- Create enums for better type safety
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');
CREATE TYPE product_status AS ENUM ('active', 'disposed', 'under-repair', 'lost', 'sold');
CREATE TYPE product_condition AS ENUM ('excellent', 'good', 'fair', 'poor');
CREATE TYPE warranty_status AS ENUM ('active', 'expired', 'claimed', 'cancelled');
CREATE TYPE notification_priority AS ENUM ('low', 'medium', 'high', 'urgent');

-- Create tables (include all table creation scripts from above)
-- ... (All table creation scripts go here)

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to all tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- ... (Apply to all tables with updated_at column)

-- Create audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values)
        VALUES (COALESCE(current_setting('app.current_user_id', true)::UUID, NULL), 'delete', TG_TABLE_NAME, OLD.id, to_jsonb(OLD));
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
        VALUES (COALESCE(current_setting('app.current_user_id', true)::UUID, NULL), 'update', TG_TABLE_NAME, NEW.id, to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values)
        VALUES (COALESCE(current_setting('app.current_user_id', true)::UUID, NULL), 'create', TG_TABLE_NAME, NEW.id, to_jsonb(NEW));
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Apply audit triggers to key tables
CREATE TRIGGER audit_products_trigger AFTER INSERT OR UPDATE OR DELETE ON products FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
CREATE TRIGGER audit_warranties_trigger AFTER INSERT OR UPDATE OR DELETE ON warranties FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
-- ... (Apply to other important tables)
```

### Data Migration Scripts

```sql
-- Migration: 002_seed_default_data.sql
-- Description: Insert default categories and sample data

-- Default product categories
INSERT INTO categories (id, user_id, name, description, color, icon, type) VALUES
('cat-appliances', NULL, 'Appliances', 'Kitchen and home appliances', '#3B82F6', 'Home', 'product'),
('cat-electronics', NULL, 'Electronics', 'TVs, computers, and gadgets', '#14B8A6', 'Monitor', 'product'),
('cat-furniture', NULL, 'Furniture', 'Home furniture and decor', '#F97316', 'Armchair', 'product'),
('cat-plumbing', NULL, 'Plumbing', 'Water systems and fixtures', '#8B5CF6', 'Droplets', 'product'),
('cat-hvac', NULL, 'HVAC', 'Heating and cooling systems', '#EF4444', 'Wind', 'product');

-- Default accessory categories
INSERT INTO categories (id, user_id, name, description, color, icon, type) VALUES
('acc-cables', NULL, 'Cables & Adapters', 'USB cables, HDMI cables, power adapters', '#3B82F6', 'Cable', 'accessory'),
('acc-power', NULL, 'Power & Charging', 'Power banks, batteries, chargers', '#10B981', 'Battery', 'accessory'),
('acc-input', NULL, 'Input Devices', 'Mice, keyboards, remotes, controllers', '#8B5CF6', 'Mouse', 'accessory'),
('acc-storage', NULL, 'Storage & Memory', 'USB drives, memory cards, external drives', '#F59E0B', 'HardDrive', 'accessory'),
('acc-audio', NULL, 'Audio & Video', 'Headphones, speakers, microphones', '#EF4444', 'Headphones', 'accessory');

-- Default digital product categories
INSERT INTO categories (id, user_id, name, description, color, icon, type) VALUES
('dig-os', NULL, 'Operating Systems', 'Windows, macOS, Linux distributions', '#3B82F6', 'Monitor', 'digital'),
('dig-productivity', NULL, 'Productivity Software', 'Office suites, document editors', '#10B981', 'FileText', 'digital'),
('dig-creative', NULL, 'Creative Software', 'Photo/video editing, design tools', '#8B5CF6', 'Palette', 'digital'),
('dig-development', NULL, 'Development Tools', 'IDEs, code editors, frameworks', '#F59E0B', 'Code', 'digital'),
('dig-security', NULL, 'Security Software', 'Antivirus, VPN, password managers', '#EF4444', 'Shield', 'digital');

-- Default locations
INSERT INTO locations (id, user_id, name, description, type) VALUES
('loc-kitchen', NULL, 'Kitchen', 'Main kitchen area', 'room'),
('loc-living', NULL, 'Living Room', 'Family living area', 'room'),
('loc-bedroom', NULL, 'Master Bedroom', 'Primary bedroom', 'room'),
('loc-basement', NULL, 'Basement', 'Basement storage and utilities', 'area'),
('loc-garage', NULL, 'Garage', 'Two-car garage with storage', 'area');

-- Default notification templates
INSERT INTO user_settings (user_id, setting_key, setting_value, setting_type, category) VALUES
(NULL, 'warranty_expiry_template', 'Your {product_name} warranty expires in {days_remaining} days. Contact {provider} for renewal options.', 'string', 'notifications'),
(NULL, 'amc_renewal_template', 'Your {product_name} AMC with {provider} expires on {end_date}. Renewal cost: {renewal_price}', 'string', 'notifications'),
(NULL, 'service_due_template', 'Service due for {product_name}. Last serviced: {last_service_date}. Contact: {provider}', 'string', 'notifications');
```

### Feature Migration Scripts

```sql
-- Migration: 003_add_digital_products.sql
-- Description: Add digital products functionality

-- Add digital product tables (if not in initial schema)
-- ... table creation scripts

-- Update existing data
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS linked_digital_product_id UUID REFERENCES digital_products(id);
```

```sql
-- Migration: 004_enhance_search.sql
-- Description: Improve search capabilities

-- Add full-text search indexes
CREATE INDEX IF NOT EXISTS idx_products_search ON products USING GIN(
    to_tsvector('english', 
        COALESCE(name, '') || ' ' || 
        COALESCE(brand, '') || ' ' || 
        COALESCE(model, '') || ' ' || 
        COALESCE(description, '')
    )
);

-- Add trigram indexes for fuzzy search
CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON products USING GIN(name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_brand_trgm ON products USING GIN(brand gin_trgm_ops);

-- Add search function
CREATE OR REPLACE FUNCTION search_products(search_term TEXT, user_uuid UUID)
RETURNS TABLE(
    id UUID,
    name VARCHAR,
    brand VARCHAR,
    model VARCHAR,
    rank REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.name,
        p.brand,
        p.model,
        ts_rank(
            to_tsvector('english', 
                COALESCE(p.name, '') || ' ' || 
                COALESCE(p.brand, '') || ' ' || 
                COALESCE(p.model, '') || ' ' || 
                COALESCE(p.description, '')
            ),
            plainto_tsquery('english', search_term)
        ) as rank
    FROM products p
    WHERE p.user_id = user_uuid
    AND (
        to_tsvector('english', 
            COALESCE(p.name, '') || ' ' || 
            COALESCE(p.brand, '') || ' ' || 
            COALESCE(p.model, '') || ' ' || 
            COALESCE(p.description, '')
        ) @@ plainto_tsquery('english', search_term)
        OR p.name ILIKE '%' || search_term || '%'
        OR p.brand ILIKE '%' || search_term || '%'
        OR p.model ILIKE '%' || search_term || '%'
    )
    ORDER BY rank DESC, p.name;
END;
$$ LANGUAGE plpgsql;
```

### Rollback Scripts

```sql
-- Rollback: rollback_003_digital_products.sql
-- Description: Remove digital products functionality

-- Remove foreign key constraints first
ALTER TABLE subscriptions DROP COLUMN IF EXISTS linked_digital_product_id;

-- Drop dependent tables
DROP TABLE IF EXISTS digital_products CASCADE;

-- Remove categories
DELETE FROM categories WHERE type = 'digital';
```

## 🌱 Data Seeding

### Sample Data Script

```sql
-- Seed: sample_data.sql
-- Description: Insert comprehensive sample data for development/testing

-- Create test user
INSERT INTO users (id, email, password_hash, name, household_name) 
VALUES ('test-user-id', 'test@example.com', '$hashed_password', 'Test User', 'Test Household');

-- Insert sample products
INSERT INTO products (
    user_id, category_id, location_id, name, brand, model, serial_number,
    purchase_date, purchase_price, description, status
) VALUES 
('test-user-id', 'cat-appliances', 'loc-kitchen', 'Samsung Refrigerator', 'Samsung', 'RF28R7351SG', 'SN123456789', '2023-06-15', 108000.00, 'French door refrigerator with ice maker', 'active'),
('test-user-id', 'cat-electronics', 'loc-living', 'LG OLED TV', 'LG', 'OLED55C1PUB', 'LG987654321', '2023-03-20', 125000.00, '55-inch OLED 4K Smart TV', 'active');

-- Insert sample warranties
INSERT INTO warranties (user_id, product_id, provider, start_date, end_date, status) 
SELECT 
    'test-user-id',
    id,
    brand,
    purchase_date,
    purchase_date + INTERVAL '2 years',
    'active'
FROM products WHERE user_id = 'test-user-id';

-- Insert sample documents
INSERT INTO documents (
    user_id, related_entity_type, related_entity_id, name, document_type,
    description, file_url, bill_details
) 
SELECT 
    'test-user-id',
    'product',
    id,
    name || ' Receipt',
    'bill',
    'Purchase receipt from store',
    '/documents/' || id || '_receipt.pdf',
    jsonb_build_object(
        'bill_number', 'INV-' || EXTRACT(year FROM purchase_date) || '-' || LPAD(ROW_NUMBER() OVER()::text, 3, '0'),
        'bill_date', purchase_date,
        'amount', purchase_price
    )
FROM products WHERE user_id = 'test-user-id';
```

### Production Data Migration

```sql
-- Migration: production_data_migration.sql
-- Description: Migrate from existing system to new schema

-- Example: Migrate from old CSV/Excel imports
CREATE TEMP TABLE temp_product_import (
    name TEXT,
    brand TEXT,
    model TEXT,
    purchase_date TEXT,
    purchase_price TEXT,
    category TEXT,
    location TEXT
);

-- Copy data from CSV
\COPY temp_product_import FROM 'products_export.csv' WITH CSV HEADER;

-- Clean and insert data
INSERT INTO products (
    user_id, category_id, location_id, name, brand, model,
    purchase_date, purchase_price, status
)
SELECT 
    'production-user-id',
    c.id,
    l.id,
    TRIM(t.name),
    TRIM(t.brand),
    TRIM(t.model),
    TO_DATE(t.purchase_date, 'DD/MM/YYYY'),
    CAST(REPLACE(t.purchase_price, ',', '') AS DECIMAL(15,2)),
    'active'
FROM temp_product_import t
JOIN categories c ON c.name = TRIM(t.category)
JOIN locations l ON l.name = TRIM(t.location)
WHERE LENGTH(TRIM(t.name)) > 0;

-- Clean up
DROP TABLE temp_product_import;
```

## 🔧 Extension Guidelines

### Adding New Entity Types

#### 1. Define the Entity Schema

```sql
-- New entity: smart_home_devices
CREATE TABLE smart_home_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id), -- Link to physical product if applicable
    device_name VARCHAR(255) NOT NULL,
    device_type VARCHAR(100) NOT NULL, -- sensor, switch, hub, camera, etc.
    manufacturer VARCHAR(255),
    model VARCHAR(255),
    firmware_version VARCHAR(100),
    ip_address INET,
    mac_address MACADDR,
    network_name VARCHAR(255),
    installation_date DATE,
    last_online TIMESTAMPTZ,
    battery_level INTEGER, -- For battery-powered devices
    device_status VARCHAR(50) DEFAULT 'online', -- online, offline, error, updating
    automation_rules JSONB, -- Automation configurations
    usage_statistics JSONB, -- Usage data and metrics
    security_settings JSONB, -- Security configurations
    maintenance_schedule JSONB, -- Update and maintenance info
    integration_config JSONB, -- Third-party integrations
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_device_status CHECK (device_status IN ('online', 'offline', 'error', 'updating'))
);

-- Add indexes
CREATE INDEX idx_smart_devices_user_id ON smart_home_devices(user_id);
CREATE INDEX idx_smart_devices_product_id ON smart_home_devices(product_id);
CREATE INDEX idx_smart_devices_type ON smart_home_devices(device_type);
CREATE INDEX idx_smart_devices_status ON smart_home_devices(device_status);
CREATE INDEX idx_smart_devices_last_online ON smart_home_devices(last_online);

-- Add audit trigger
CREATE TRIGGER audit_smart_devices_trigger 
AFTER INSERT OR UPDATE OR DELETE ON smart_home_devices 
FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
```

#### 2. Update Related Tables

```sql
-- Add to calendar events
ALTER TABLE calendar_events ADD CONSTRAINT check_entity_type_extended 
CHECK (related_entity_type IN ('product', 'warranty', 'amc', 'subscription', 'service_log', 'planned_purchase', 'smart_device'));

-- Add to documents
ALTER TABLE documents ADD CONSTRAINT check_entity_type_extended 
CHECK (related_entity_type IN ('product', 'accessory', 'digital_product', 'subscription', 'warranty', 'insurance', 'smart_device'));

-- Add to notifications
ALTER TABLE notifications ADD CONSTRAINT check_notification_type_extended 
CHECK (notification_type IN ('warranty', 'amc', 'service', 'subscription', 'insurance', 'system', 'reminder', 'smart_device'));
```

#### 3. Create Related Functions

```sql
-- Function to get device health summary
CREATE OR REPLACE FUNCTION get_smart_device_health(user_uuid UUID)
RETURNS TABLE(
    total_devices INTEGER,
    online_devices INTEGER,
    offline_devices INTEGER,
    low_battery_devices INTEGER,
    devices_needing_updates INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::INTEGER as total_devices,
        COUNT(*) FILTER (WHERE device_status = 'online')::INTEGER as online_devices,
        COUNT(*) FILTER (WHERE device_status = 'offline')::INTEGER as offline_devices,
        COUNT(*) FILTER (WHERE battery_level IS NOT NULL AND battery_level < 20)::INTEGER as low_battery_devices,
        COUNT(*) FILTER (WHERE device_status = 'updating' OR 
                                (automation_rules->>'needs_update')::BOOLEAN = true)::INTEGER as devices_needing_updates
    FROM smart_home_devices 
    WHERE user_id = user_uuid AND device_status != 'error';
END;
$$ LANGUAGE plpgsql;
```

### Adding Custom Fields

#### 1. Using JSONB for Flexibility

```sql
-- Add custom fields to existing tables
ALTER TABLE products ADD COLUMN IF NOT EXISTS custom_fields JSONB;
ALTER TABLE accessories ADD COLUMN IF NOT EXISTS custom_fields JSONB;

-- Create index for custom field searches
CREATE INDEX idx_products_custom_fields ON products USING GIN(custom_fields);
CREATE INDEX idx_accessories_custom_fields ON accessories USING GIN(custom_fields);

-- Example usage
UPDATE products 
SET custom_fields = jsonb_build_object(
    'color', 'black',
    'weight_kg', 15.5,
    'energy_efficient', true,
    'smart_features', '["wifi", "bluetooth", "voice_control"]'::jsonb
) 
WHERE id = 'product-id';

-- Query custom fields
SELECT * FROM products 
WHERE custom_fields->>'color' = 'black' 
AND (custom_fields->>'energy_efficient')::boolean = true;
```

#### 2. Creating Field Definition Tables

```sql
-- Define custom field schemas
CREATE TABLE custom_field_definitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    entity_type VARCHAR(50) NOT NULL, -- product, accessory, etc.
    field_name VARCHAR(100) NOT NULL,
    field_label VARCHAR(255) NOT NULL,
    field_type VARCHAR(50) NOT NULL, -- text, number, boolean, date, select, multi_select
    field_options JSONB, -- For select/multi_select fields
    is_required BOOLEAN DEFAULT FALSE,
    validation_rules JSONB,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT unique_user_entity_field UNIQUE(user_id, entity_type, field_name),
    CONSTRAINT check_field_type CHECK (field_type IN ('text', 'number', 'boolean', 'date', 'select', 'multi_select'))
);
```

### Performance Optimization

#### 1. Partitioning Large Tables

```sql
-- Partition audit logs by month
CREATE TABLE audit_logs_partitioned (
    LIKE audit_logs INCLUDING ALL
) PARTITION BY RANGE (created_at);

-- Create monthly partitions
CREATE TABLE audit_logs_y2024m01 PARTITION OF audit_logs_partitioned
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
CREATE TABLE audit_logs_y2024m02 PARTITION OF audit_logs_partitioned
    FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');
-- ... continue for other months

-- Function to automatically create new partitions
CREATE OR REPLACE FUNCTION create_audit_log_partition(start_date DATE)
RETURNS VOID AS $$
DECLARE
    partition_name TEXT;
    end_date DATE;
BEGIN
    partition_name := 'audit_logs_y' || EXTRACT(year FROM start_date) || 'm' || LPAD(EXTRACT(month FROM start_date)::TEXT, 2, '0');
    end_date := start_date + INTERVAL '1 month';
    
    EXECUTE format('CREATE TABLE IF NOT EXISTS %I PARTITION OF audit_logs_partitioned FOR VALUES FROM (%L) TO (%L)',
                   partition_name, start_date, end_date);
END;
$$ LANGUAGE plpgsql;
```

#### 2. Database Views for Complex Queries

```sql
-- View for product summary with all related data
CREATE VIEW product_summary AS
SELECT 
    p.id,
    p.user_id,
    p.name,
    p.brand,
    p.model,
    p.purchase_price,
    p.status,
    c.name as category_name,
    c.color as category_color,
    l.name as location_name,
    w.end_date as warranty_end_date,
    w.status as warranty_status,
    amc.end_date as amc_end_date,
    amc.status as amc_status,
    (SELECT COUNT(*) FROM documents d WHERE d.related_entity_id = p.id AND d.related_entity_type = 'product') as document_count,
    (SELECT MAX(service_date) FROM service_logs sl WHERE sl.product_id = p.id) as last_service_date,
    (SELECT COUNT(*) FROM service_logs sl WHERE sl.product_id = p.id) as service_count
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN locations l ON p.location_id = l.id
LEFT JOIN warranties w ON p.id = w.product_id AND w.status = 'active'
LEFT JOIN amcs amc ON p.id = amc.product_id AND amc.status = 'active'
WHERE p.status = 'active';

-- Materialized view for analytics (refresh periodically)
CREATE MATERIALIZED VIEW monthly_spending_analytics AS
SELECT 
    user_id,
    DATE_TRUNC('month', purchase_date) as month,
    COUNT(*) as items_purchased,
    SUM(purchase_price) as total_spent,
    AVG(purchase_price) as average_price,
    string_agg(DISTINCT c.name, ', ') as categories
FROM products p
JOIN categories c ON p.category_id = c.id
WHERE purchase_date IS NOT NULL
GROUP BY user_id, DATE_TRUNC('month', purchase_date)
ORDER BY user_id, month;

-- Create unique index for fast refreshes
CREATE UNIQUE INDEX idx_monthly_analytics_user_month 
ON monthly_spending_analytics(user_id, month);

-- Refresh schedule (run via cron or application scheduler)
REFRESH MATERIALIZED VIEW CONCURRENTLY monthly_spending_analytics;
```

#### 3. Advanced Indexing Strategies

```sql
-- Partial indexes for specific use cases
CREATE INDEX idx_products_active_with_warranty 
ON products(purchase_date, purchase_price) 
WHERE status = 'active' AND id IN (
    SELECT product_id FROM warranties WHERE status = 'active'
);

-- Expression indexes
CREATE INDEX idx_products_purchase_year 
ON products(EXTRACT(year FROM purchase_date));

-- Multi-column indexes for common filter combinations
CREATE INDEX idx_subscriptions_user_status_billing 
ON subscriptions(user_id, status, next_billing_date) 
WHERE status = 'active';

-- GIN indexes for array and JSONB operations
CREATE INDEX idx_accessories_tags ON accessories USING GIN(
    (COALESCE(tags, '[]'::jsonb) || COALESCE(custom_fields->'tags', '[]'::jsonb))
);
```

### Security Enhancements

#### 1. Row Level Security (RLS)

```sql
-- Enable RLS on all user tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
-- ... enable for all user-specific tables

-- Create RLS policies
CREATE POLICY "Users can only access their own data" 
ON products FOR ALL 
TO authenticated 
USING (user_id = current_setting('app.current_user_id')::UUID);

CREATE POLICY "Users can only access their own categories" 
ON categories FOR ALL 
TO authenticated 
USING (user_id = current_setting('app.current_user_id')::UUID OR user_id IS NULL);

-- Function to set current user context
CREATE OR REPLACE FUNCTION set_current_user_id(user_uuid UUID)
RETURNS VOID AS $$
BEGIN
    PERFORM set_config('app.current_user_id', user_uuid::TEXT, true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

#### 2. Data Encryption

```sql
-- Create encryption extension
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Function to encrypt sensitive data
CREATE OR REPLACE FUNCTION encrypt_sensitive_data(data TEXT, key_id UUID)
RETURNS TEXT AS $$
BEGIN
    -- In production, use proper key management
    RETURN encode(pgp_sym_encrypt(data, get_encryption_key(key_id)), 'base64');
END;
$$ LANGUAGE plpgsql;

-- Function to decrypt sensitive data
CREATE OR REPLACE FUNCTION decrypt_sensitive_data(encrypted_data TEXT, key_id UUID)
RETURNS TEXT AS $$
BEGIN
    RETURN pgp_sym_decrypt(decode(encrypted_data, 'base64'), get_encryption_key(key_id));
END;
$$ LANGUAGE plpgsql;

-- Example: Encrypt license keys
UPDATE digital_products 
SET license_key = encrypt_sensitive_data(license_key, gen_random_uuid())
WHERE license_key IS NOT NULL;
```

## 🔄 Backup and Recovery

### Backup Strategy

```bash
#!/bin/bash
# backup_database.sh - Comprehensive database backup script

# Configuration
DB_NAME="household_inventory"
DB_USER="postgres"
BACKUP_DIR="/backups/database"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Full database backup
pg_dump -h localhost -U "$DB_USER" -d "$DB_NAME" \
    --format=custom \
    --compress=9 \
    --verbose \
    --file="$BACKUP_DIR/full_backup_$DATE.dump"

# Schema-only backup
pg_dump -h localhost -U "$DB_USER" -d "$DB_NAME" \
    --schema-only \
    --format=plain \
    --file="$BACKUP_DIR/schema_backup_$DATE.sql"

# Data-only backup for critical tables
pg_dump -h localhost -U "$DB_USER" -d "$DB_NAME" \
    --data-only \
    --format=custom \
    --table=users \
    --table=products \
    --table=documents \
    --file="$BACKUP_DIR/critical_data_$DATE.dump"

# Cleanup old backups
find "$BACKUP_DIR" -name "*.dump" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR" -name "*.sql" -mtime +$RETENTION_DAYS -delete

echo "Backup completed: $DATE"
```

### Recovery Procedures

```bash
#!/bin/bash
# restore_database.sh - Database restoration script

BACKUP_FILE="$1"
DB_NAME="household_inventory"
DB_USER="postgres"

if [ -z "$BACKUP_FILE" ]; then
    echo "Usage: $0 <backup_file>"
    exit 1
fi

# Create database if it doesn't exist
createdb -h localhost -U "$DB_USER" "$DB_NAME" || true

# Restore from backup
pg_restore -h localhost -U "$DB_USER" -d "$DB_NAME" \
    --clean \
    --if-exists \
    --verbose \
    "$BACKUP_FILE"

echo "Database restored from: $BACKUP_FILE"
```

### Point-in-Time Recovery Setup

```sql
-- Configure WAL archiving in postgresql.conf
-- wal_level = replica
-- archive_mode = on
-- archive_command = 'cp %p /archive/location/%f'

-- Create base backup
SELECT pg_start_backup('backup_label', false, false);
-- Copy data directory to backup location
SELECT pg_stop_backup(false, true);

-- Recovery configuration in recovery.conf
-- restore_command = 'cp /archive/location/%f %p'
-- recovery_target_time = '2024-01-15 14:30:00'
```

## 📋 Best Practices

### Development Guidelines

1. **Schema Changes**
   - Always use migrations for schema changes
   - Never modify production schema directly
   - Test migrations on copy of production data
   - Include rollback scripts for every migration

2. **Query Performance**
   - Use EXPLAIN ANALYZE for complex queries
   - Monitor slow query logs
   - Implement appropriate indexes
   - Use connection pooling

3. **Data Integrity**
   - Use foreign key constraints
   - Implement proper validation
   - Use transactions for multi-table operations
   - Regular integrity checks

4. **Security**
   - Implement RLS for multi-tenant data
   - Encrypt sensitive information
   - Use parameterized queries
   - Regular security audits

### Monitoring and Maintenance

```sql
-- Database health check queries
-- Table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Index usage statistics
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;

-- Connection statistics
SELECT 
    datname,
    numbackends,
    xact_commit,
    xact_rollback,
    blks_read,
    blks_hit,
    tup_returned,
    tup_fetched,
    tup_inserted,
    tup_updated,
    tup_deleted
FROM pg_stat_database;
```

### Maintenance Scripts

```sql
-- Regular maintenance procedures
-- Run weekly via cron job

-- Update table statistics
ANALYZE;

-- Vacuum tables to reclaim space
VACUUM (ANALYZE, VERBOSE);

-- Reindex if needed
REINDEX DATABASE household_inventory;

-- Clean up audit logs older than 1 year
DELETE FROM audit_logs WHERE created_at < NOW() - INTERVAL '1 year';

-- Refresh materialized views
REFRESH MATERIALIZED VIEW CONCURRENTLY monthly_spending_analytics;

-- Check for orphaned records
SELECT 'products without categories' as issue, COUNT(*)
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE c.id IS NULL;
```

## 🚀 Production Deployment

### Database Configuration

```ini
# postgresql.conf - Production settings

# Memory
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB

# Checkpoints
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100

# Logging
logging_collector = on
log_directory = 'pg_log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_statement = 'ddl'
log_min_duration_statement = 1000

# Connection pooling
max_connections = 100
listen_addresses = '*'
```

### Connection Pooling

```ini
# pgbouncer.ini
[databases]
household_inventory = host=localhost port=5432 dbname=household_inventory

[pgbouncer]
pool_mode = transaction
server_reset_query = DISCARD ALL
max_client_conn = 100
default_pool_size = 20
```

This comprehensive database documentation provides a complete foundation for implementing and maintaining the Household Inventory & Document Manager database system. The schema is designed for scalability, performance, and extensibility while maintaining data integrity and security.