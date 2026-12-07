-- srs-english: базовая схема
-- Время хранится в UTC. DATETIME без таймзоны, интерпретация — через пул (timezone:'Z').

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL
) CHARACTER SET utf8mb4;

CREATE TABLE cards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  level ENUM('A1','A2','B1','B2','C1','C2') NOT NULL,
  topic VARCHAR(100),
  front VARCHAR(255) NOT NULL,
  back VARCHAR(255) NOT NULL,
  example VARCHAR(500),
  created_at DATETIME NOT NULL,
  INDEX idx_cards_level (level)
) CHARACTER SET utf8mb4;

CREATE TABLE user_cards (
  user_id INT NOT NULL,
  card_id INT NOT NULL,
  ease_factor DECIMAL(4,2) NOT NULL DEFAULT 2.50,
  interval_days INT NOT NULL DEFAULT 0,
  repetitions INT NOT NULL DEFAULT 0,
  due_date DATETIME NOT NULL,
  introduced_at DATETIME NOT NULL,
  last_reviewed_at DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (user_id, card_id),
  INDEX idx_uc_due (user_id, due_date),
  INDEX idx_uc_intro (user_id, introduced_at),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (card_id) REFERENCES cards(id)
) CHARACTER SET utf8mb4;

CREATE TABLE reviews (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  card_id INT NOT NULL,
  quality TINYINT NOT NULL,
  interval_after INT NOT NULL,
  reviewed_at DATETIME NOT NULL,
  INDEX idx_rev_user_time (user_id, reviewed_at),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (card_id) REFERENCES cards(id)
) CHARACTER SET utf8mb4;

CREATE TABLE user_settings (
  user_id INT PRIMARY KEY,
  current_level ENUM('A1','A2','B1','B2','C1','C2') NOT NULL DEFAULT 'A1',
  new_cards_per_day INT NOT NULL DEFAULT 10,
  FOREIGN KEY (user_id) REFERENCES users(id)
) CHARACTER SET utf8mb4;