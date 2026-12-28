-- psql quotes the environment values as SQL literals on first initialization.
\getenv user_password USER_DB_PASSWORD
CREATE USER user_user WITH PASSWORD :'user_password';
CREATE DATABASE user_db OWNER user_user;

\getenv product_password PRODUCT_DB_PASSWORD
CREATE USER product_user WITH PASSWORD :'product_password';
CREATE DATABASE product_db OWNER product_user;

\getenv order_password ORDER_DB_PASSWORD
CREATE USER order_user WITH PASSWORD :'order_password';
CREATE DATABASE order_db OWNER order_user;

\getenv payment_password PAYMENT_DB_PASSWORD
CREATE USER payment_user WITH PASSWORD :'payment_password';
CREATE DATABASE payment_db OWNER payment_user;

\getenv notification_password NOTIFICATION_DB_PASSWORD
CREATE USER notification_user WITH PASSWORD :'notification_password';
CREATE DATABASE notification_db OWNER notification_user;
