DROP DATABASE IF EXISTS eventhub;

CREATE DATABASE IF NOT EXISTS eventhub CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE eventhub;

CREATE TABLE IF NOT EXISTS Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  image VARCHAR(255) DEFAULT NULL,
  role ENUM('student','organizer','admin') DEFAULT 'student',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(255),
  date DATETIME,
  location VARCHAR(255),
  capacity INT,
  organizerId INT,
  CONSTRAINT fk_events_organizer 
      FOREIGN KEY (organizerId) REFERENCES Users(id) 
      ON DELETE SET NULL,
  image VARCHAR(255) NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP 
      ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS event_participants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_id INT NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_join (event_id, user_id),
    FOREIGN KEY (event_id) REFERENCES Events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);



INSERT INTO Users (name, email, password, role)
VALUES 
('Admin Root', 'admin@uni.edu', '$2b$10$LIt1vXVMF6Iq2dMgLPkSLOH/LjECS0Wkp.djp3VjJJcbxCl2cAWri', 'admin'),
('Omar Organizer', 'omar@uni.edu', '$2a$10$WUZTjv53AjU3x9P5e6TTPuHzn7cY9v0FfLtnuj4/EKe5IVgSMUe6G', 'organizer'),
('Alice Student', 'alice@uni.edu', '$2a$10$WUZTjv53AjU3x9P5e6TTPuHzn7cY9v0FfLtnuj4/EKe5IVgSMUe6G', 'student');




INSERT INTO Events (title, category, date, location, capacity, organizerId)
VALUES 
('Tech Summit 2025', 'Technology', '2025-11-10 10:00:00', 'Engineering Auditorium', 120, 2),
('Sports Day', 'Sports', '2025-11-18 09:00:00', 'Main Field', 200, 2),
('Music Festival', 'Arts', '2025-12-05 18:00:00', 'Arts Center', 350, 2);

SHOW TABLES;
SELECT * FROM Users;
SELECT * FROM Events;
