-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS mental_health_db;
USE mental_health_db;

-- Create users table (if not exists)
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Resources table
CREATE TABLE resources (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    content TEXT,
    resource_type ENUM('article', 'video', 'audio', 'pdf', 'link', 'tool') NOT NULL,
    category_id INT,
    url VARCHAR(500),
    file_path VARCHAR(500),
    image_url VARCHAR(500),
    author VARCHAR(255),
    duration_minutes INT,
    difficulty_level ENUM('beginner', 'intermediate', 'advanced'),
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    view_count INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category_id),
    INDEX idx_type (resource_type),
    INDEX idx_featured (is_featured),
    INDEX idx_rating (rating)
);

-- Resource categories table
CREATE TABLE resource_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(100),
    color VARCHAR(20),
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Resource tags table
CREATE TABLE resource_tags (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Resource tag relationships
CREATE TABLE resource_tag_relations (
    resource_id INT,
    tag_id INT,
    PRIMARY KEY (resource_id, tag_id),
    FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES resource_tags(id) ON DELETE CASCADE
);

-- User resource interactions
CREATE TABLE user_resource_interactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    resource_id INT,
    interaction_type ENUM('view', 'favorite', 'rating', 'bookmark', 'share') NOT NULL,
    rating_value INT CHECK (rating_value >= 1 AND rating_value <= 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
    INDEX idx_user_resource (user_id, resource_id),
    INDEX idx_interaction_type (interaction_type)
);

-- Add foreign key constraint
ALTER TABLE resources ADD FOREIGN KEY (category_id) REFERENCES resource_categories(id);

-- Insert default categories
INSERT INTO resource_categories (name, description, icon, color, sort_order) VALUES
('Mental Health Basics', 'Fundamental concepts and information about mental health', 'brain', '#4A90E2', 1),
('Anxiety & Stress', 'Resources for managing anxiety and stress', 'heart-pulse', '#F5A623', 2),
('Depression', 'Support and information for depression', 'cloud-rain', '#7ED321', 3),
('Mindfulness & Meditation', 'Mindfulness practices and meditation guides', 'lotus', '#50E3C2', 4),
('Self-Care', 'Self-care practices and wellness tips', 'heart', '#E94B3C', 5),
('Crisis Support', 'Emergency resources and crisis intervention', 'phone', '#D0021B', 6),
('Therapy & Treatment', 'Information about therapy and treatment options', 'user-check', '#9013FE', 7),
('Support Groups', 'Community support and group resources', 'users', '#BD10E0', 8);

-- Insert default tags
INSERT INTO resource_tags (name, color) VALUES
('Beginner Friendly', '#4A90E2'),
('Evidence Based', '#7ED321'),
('Quick Read', '#F5A623'),
('Interactive', '#50E3C2'),
('Professional', '#9013FE'),
('Free', '#E94B3C'),
('Mobile App', '#BD10E0'),
('Research', '#D0021B');

-- Insert sample resources
INSERT INTO resources (title, description, content, resource_type, category_id, author, difficulty_level, is_featured) VALUES
('Understanding Anxiety Disorders', 'A comprehensive guide to understanding different types of anxiety disorders and their symptoms', 'Anxiety disorders are among the most common mental health conditions...', 'article', 2, 'Dr. Sarah Johnson', 'beginner', true),
('5-Minute Breathing Exercise', 'Quick breathing technique to reduce stress and anxiety', 'This simple breathing exercise can help calm your mind...', 'audio', 4, 'Mark Thompson', 'beginner', false),
('Introduction to Cognitive Behavioral Therapy', 'Learn the basics of CBT and how it can help with mental health', 'Cognitive Behavioral Therapy (CBT) is a widely used therapeutic approach...', 'article', 7, 'Dr. Emily Chen', 'intermediate', true);
