DROP USER IF EXISTS 'bwapp'@'localhost';
CREATE USER 'bwapp'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('bwapp');
GRANT ALL PRIVILEGES ON *.* TO 'bwapp'@'localhost';
FLUSH PRIVILEGES;
