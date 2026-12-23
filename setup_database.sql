-- ============================================================
-- V-SHINE MySQL Database Schema & Seed Script
-- Run with: mysql -u root -p < setup_database.sql
-- ============================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS vshine_db;
USE vshine_db;

-- Table for Users (Authentication)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL, -- Stored as bcrypt hash
    role ENUM('customer', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Table for Newsletter Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table for Contact Form Messages
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table for Products
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    image VARCHAR(255),
    category VARCHAR(100),
    description TEXT,
    featured TINYINT(1) DEFAULT 0,    -- 1 = shown in Featured section on home page
    new_arrival TINYINT(1) DEFAULT 0, -- 1 = shown in New Arrival carousel on home page
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tables for Orders (header record + child line items)
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_no VARCHAR(30) NOT NULL UNIQUE,
    customer_name VARCHAR(120),
    phone VARCHAR(20),
    address_line VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    pin_code VARCHAR(12) NOT NULL,
    shipping_address VARCHAR(500) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'confirmed',
    tracking_id VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Line items linked to an order; automatically removed if parent order is deleted
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT,
    product_name VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON DELETE CASCADE
);

-- Truncate existing data to prevent duplicates on re-run (resets AUTO_INCREMENT)
TRUNCATE TABLE products;

-- Insert Sample Products (18 unique high-fidelity items: IDs 1-8 Featured, IDs 9-18 New Arrivals)
INSERT INTO products (name, brand, price, image, category, description, featured, new_arrival) VALUES 
('Classic Cartoon Astronaut Shirt', 'Adidas', 699.00, 'image/product/product1.jpg', 'T-Shirt', 'Crafted from premium 220 GSM 100% combed cotton, this Classic Astronaut Shirt offers structured streetwear style with exceptional breathability. It features a stunning high-density graphic print of an astronaut drifting in deep space, a seamless double-needle collar, and taped neck and shoulders for premium comfort and long-lasting durability.', 1, 0),

('Cosmic Nebula Aura Tee', 'Adidas', 799.00, 'image/product/pro2.jpg', 'T-Shirt', 'Unleash your inner stardust with this Cosmic Nebula Tee. Featuring a vibrant, color-rich nebula backdrop printed using eco-friendly water-based inks, this relaxed-fit jersey shirt is pre-shrunk and incredibly soft to the touch. Perfect for setting casual street trends or pairing with dark utility joggers.', 1, 0),

('Retro Orbit Space-Walk Tee', 'Adidas', 849.00, 'image/product/product3.jpg', 'T-Shirt', 'A nod to retro-futuristic space exploration, this tee highlights stylized vintage schematics of space stations. Styled in an off-white premium knit fabric, it is double-stitched at the hem and sleeves for added resilience. Breathable and sweat-wicking, it will keep you cool from summer strolls to late-night hangouts.', 1, 0),

('Galactic Voyage Floral Shirt', 'Adidas', 1299.00, 'image/product/pro4.jpg', 'T-Shirt', 'The ultimate hybrid of tropical flora and deep-space star charts. This lightweight summer shirt features custom floral constellations printed on ultra-smooth viscose fabric. It features a sleek resort collar, regular drape, and high moisture-absorption capabilities for hot sunny afternoons.', 1, 0),

('Stellar Eclipse Premium Tee', 'Adidas', 749.00, 'image/product/pro5.jpg', 'T-Shirt', 'Simplicity meets the celestial. Featuring a minimalist embroidery of a golden solar eclipse on the left chest, this jet-black t-shirt is designed for everyday luxury. Spun from premium long-staple cotton-modal blend, it maintains its velvety texture and shape even after multiple washes.', 1, 0),

('Quantum Explorer Windbreaker', 'Adidas', 2499.00, 'image/product/pro6.jpg', 'Hoodies', 'A premium, water-resistant utility windbreaker jacket lined with soft insulating mesh. Features detailed reflective stardust sleeve graphics, a concealed adjustable hood, double-zipped secure pockets, and adjustable Velcro cuffs to block out wind and rain in style.', 1, 0),

('Solar Flare Knitted Joggers', 'Adidas', 1499.00, 'image/product/pro7.jpg', 'Pants', 'Elevate your lounge style with these extremely soft French Terry cargo joggers. Accented with subtle galaxy-patterned side taping, they feature a thick elastic waistband, heavy-duty metallic drawstring tips, and spacious side-seam pockets to safely carry all your modern essentials.', 1, 0),

('Chrono-Casual Urban Cargo', 'Adidas', 1899.00, 'image/product/pro8.jpg', 'Pants', 'Perfect for the modern urban wanderer, these technical cargo pants are woven from high-durability ripstop nylon with a touch of spandex stretch. Outfitted with multiple geometric utility pockets, elastic drawstrings at the ankle cuffs, and a tailored tapered fit.', 1, 0),

('Retro Floral Vacation Tee', 'Puma', 649.00, 'image/product/pro9.jpg', 'T-Shirt', 'Soak in the summer sun with this vintage floral pattern shirt. Made from a highly breathable linen-cotton blend, it is exceptionally airy and drapes elegantly for a relaxed silhouette. A perfect choice for beach trips, music festivals, or weekend getaways.', 0, 1),

('Indigo Blossom Cotton Shirt', 'Puma', 1199.00, 'image/product/pro10.jpg', 'T-Shirt', 'A sophisticated cotton shirt featuring rich indigo floral block prints. Structured with a classic button-down collar and tailored sleeves, it transitions effortlessly from a semi-casual workspace to evening social dinners.', 0, 1),

('Geometric Geo-Print Crewneck', 'Puma', 899.00, 'image/product/pro11.jpg', 'T-Shirt', 'Make a sharp graphic statement with this geometric print tee. Incorporating retro neon color blocks, it is crafted from a high-performance moisture-wicking poly-cotton blend, making it as functional for active jogs as it is stylish for streetwear.', 0, 1),

('Sunset Gradient Casual Tee', 'Puma', 799.00, 'image/product/pro12.jpg', 'T-Shirt', 'Showcasing a breathtaking pastel sunset gradient fade, this premium tee is spun from lightweight slub cotton. It features a unique organic texture, a slightly dropped shoulder, and an split side hem for comfortable movement.', 0, 1),

('Astronaut Oasis Graphic Tee', 'Puma', 749.00, 'image/product/pro13.jpg', 'T-Shirt', 'Featuring a whimsical graphic of an astronaut relaxing on a tropical island hammock. Woven from 100% organic cotton, this t-shirt is dyed using eco-friendly non-toxic methods, presenting a super comfortable shirt that is gentle on your skin and the environment.', 0, 1),

('Cyberpunk Neon Graphic Shirt', 'Puma', 999.00, 'image/product/pro14.jpg', 'T-Shirt', 'Inspired by futuristic cityscapes, this tee displays abstract neon wireframe prints across a deep charcoal background. Featuring a comfortable crewneck collar, relaxed-fit drape, and highly durable screen-printed graphics that resist cracking.', 0, 1),

('Stripe Accent Utility Joggers', 'Puma', 1399.00, 'image/product/pro15.jpg', 'Pants', 'These slim-fit premium fleece joggers feature reflective side athletic stripes and zips. Engineered with a multi-panel gusseted structure, they allow wide-range motion while maintaining an extremely cozy and warm feel for active winter outings.', 0, 1),

('Classic Suede Utility Shorts', 'Puma', 1099.00, 'image/product/pro16.jpg', 'Pants', 'Engineered from heavy-weight cotton twill for an elegant, structured drape, these utility shorts feature dual cargo pockets and a hidden security coin pouch. Pre-washed for a soft worn-in feel and built to survive years of outdoor adventures.', 0, 1),

('Urban Expedition Crewneck', 'Puma', 1299.00, 'image/product/pro17.jpg', 'Hoodies', 'A premium heavy-knit crewneck sweater designed with high-density ribbed collar and cuffs. Adorned with a detailed mountain landscape embroidery, this comfortable layer keeps you cozy during chilly morning commutes.', 0, 1),

('Vanguard Urban Cargo Pants', 'Puma', 1799.00, 'image/product/pro18.jpg', 'Pants', 'Woven from a heavy military-grade cotton ripstop, these vanguard cargo pants offer maximum protection and utility. Outfitted with reinforced knee panels, a comfortable adjustable waist belt, and deep cargo pockets with secure snap buttons.', 0, 1);
