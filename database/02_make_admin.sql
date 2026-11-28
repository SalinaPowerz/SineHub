-- Promote any registered account to admin (change the email).
UPDATE `users` SET `Role` = 'admin' WHERE `Email` = 'test@sinehub.local';
