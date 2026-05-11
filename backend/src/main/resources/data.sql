-- Users (Passwords are 'password' encoded with BCrypt)
INSERT OR IGNORE INTO users (username, password, email, role, first_name, last_name, major, semester, avatar_url) VALUES 
('alice', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HCGz/v8D7/E8i2v4rC5zW', 'alice@studyhub.edu', 'STUDENT', 'Alice', 'Smith', 'Computer Science', 'Semester 5', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice'),
('bob', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HCGz/v8D7/E8i2v4rC5zW', 'bob@studyhub.edu', 'STUDENT', 'Bob', 'Jones', 'Mathematics', 'Semester 3', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob'),
('charlie', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HCGz/v8D7/E8i2v4rC5zW', 'charlie@studyhub.edu', 'TEACHER', 'Charlie', 'Brown', 'Physics', 'N/A', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie');

-- Modules
INSERT OR IGNORE INTO modules (title, subject, created_at) VALUES 
('Algorithms & Data Structures', 'Core CS module covering trees, graphs, and sorting algorithms.', CURRENT_TIMESTAMP), 
('Calculus II', 'Advanced integration techniques and infinite series.', CURRENT_TIMESTAMP), 
('Quantum Mechanics', 'Introduction to wave functions and the Schrödinger equation.', CURRENT_TIMESTAMP), 
('Database Systems', 'Relational algebra, SQL, and database design.', CURRENT_TIMESTAMP);

-- User Module Grades (The Grade Gate > 14)
-- Alice validated Algorithms (18) and DB (15), failed Calculus (12)
INSERT OR IGNORE INTO user_module_grades (user_id, module_id, grade) VALUES 
(1, 1, 18.5),
(1, 2, 12.0),
(1, 4, 15.0);

-- Bob validated Calculus (16), failed DB (9)
INSERT OR IGNORE INTO user_module_grades (user_id, module_id, grade) VALUES 
(2, 2, 16.0),
(2, 4, 9.0);

-- Posts
-- Alice posts in Algorithms (Allowed: Grade 18.5)
INSERT OR IGNORE INTO posts (title, body, author_id, module_id, created_at, file_url, file_type, file_name, file_size) VALUES 
('My complete notes for Graph Algorithms', 'Here are the cheat sheets I used for Dijkstra and A*. Very helpful for the final!', 1, 1, datetime('now', '-2 days'), 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'PDF', 'graph_cheatsheet.pdf', '1.2 MB');

-- Alice posts in DB (Allowed: Grade 15.0)
INSERT OR IGNORE INTO posts (title, body, author_id, module_id, created_at, file_url, file_type, file_name, file_size) VALUES 
('SQL Joins Visualized', 'This image helped me finally understand Left vs Right vs Inner joins.', 1, 4, datetime('now', '-5 hours'), 'https://upload.wikimedia.org/wikipedia/commons/9/9d/SQL_Joins.svg', 'IMAGE', 'sql_joins.png', '450 KB');

-- Bob posts in Calculus (Allowed: Grade 16.0)
INSERT OR IGNORE INTO posts (title, body, author_id, module_id, created_at, file_url, file_type, file_name, file_size) VALUES 
('Integration by Parts practice problems', 'I compiled a list of hard integration problems.', 2, 2, datetime('now', '-1 days'), 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'PDF', 'calc2_practice.pdf', '2.5 MB');

-- Charlie (Teacher) makes a general post (No Module required)
INSERT OR IGNORE INTO posts (title, body, author_id, module_id, created_at) VALUES 
('Welcome to the new semester!', 'Please make sure to check the syllabus on your respective portals. Good luck to everyone.', 3, NULL, datetime('now', '-7 days'));

-- Comments
INSERT OR IGNORE INTO comments (post_id, author_id, content, created_at) VALUES 
(1, 2, 'These are amazing, Alice. Thanks for sharing!', datetime('now', '-40 hours')),
(2, 2, 'Exactly what I needed, thanks!', datetime('now', '-2 hours'));

-- Likes
INSERT OR IGNORE INTO post_likes (post_id, user_id) VALUES 
(1, 2),
(1, 3),
(2, 2);

-- Saves (Bookmarks)
-- Alice saved Bob's Calculus post
INSERT OR IGNORE INTO saved_posts (post_id, user_id) VALUES 
(3, 1);

-- Bob saved Alice's Algorithms post
INSERT OR IGNORE INTO saved_posts (post_id, user_id) VALUES 
(1, 2);

-- Notifications
INSERT OR IGNORE INTO notifications (user_id, type, content, is_read, created_at) VALUES 
(1, 'COMMENT', 'Bob commented on your post "My complete notes for Graph Algorithms"', FALSE, CURRENT_TIMESTAMP),
(1, 'LIKE', 'Bob liked your post "My complete notes for Graph Algorithms"', TRUE, datetime('now', '-1 hours')),
(1, 'COMMENT', 'Bob commented on your post "SQL Joins Visualized"', FALSE, CURRENT_TIMESTAMP);

-- Messages
-- Alice and Bob chatting
INSERT OR IGNORE INTO messages (sender_id, receiver_id, content, is_read, created_at) VALUES 
(2, 1, 'Hey Alice, do you want to study for the DB exam together?', TRUE, datetime('now', '-1 days')),
(1, 2, 'Sure! Are you free tomorrow afternoon?', TRUE, datetime('now', '-1 days')),
(2, 1, 'Yes, let''s meet at the library at 3 PM.', FALSE, CURRENT_TIMESTAMP);
