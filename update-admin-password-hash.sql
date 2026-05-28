-- Run this on your existing database to migrate admin password from plaintext to BCrypt hash
UPDATE UserLogins
SET PasswordHash = '$2a$11$ozvnlU6GWyd2Pn4SVhuUl.vMJvqX4/0NGsnUvp6/JY4zZzIwT9KWm'
WHERE Username = 'admin';
