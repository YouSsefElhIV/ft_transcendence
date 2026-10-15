#!/bin/bash
# openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/nginx-selfsigned.key -out /etc/ssl/certs/nginx-selfsigned.crt -subj "/C=MO/L=KH/O=1337/OU=student/CN=2Chess.42.ma"


# echo "
# server {
#     listen 443 ssl;
#     listen [::]:443 ssl;

#     #server_name www.$DOMAIN_NAME $DOMAIN_NAME;

#     ssl_certificate /etc/ssl/certs/nginx-selfsigned.crt;
#     ssl_certificate_key /etc/ssl/private/nginx-selfsigned.key;" > /etc/nginx/sites-available/default


# echo '
#     ssl_protocols TLSV1.2 TLSv1.3;

#     index index.php;
#     root /var/www/html;

#     location ~ [^/]\.php(/|$) { 
#             try_files $uri =404;
#             fastcgi_pass wordpress:9000;
#             include fastcgi_params;
#             fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
#         }
# } ' >>  /etc/nginx/sites-available/default

echo '
map $http_upgrade $connection_upgrade {
    default upgrade;
    ""      close;
}
server {
    listen 80;
    server_name www.2Chess.ma 2Chess.ma localhost localhost:8080;

    resolver 127.0.0.11;

    location / {
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_pass http://frontend:5173/;

    }
}' >> /etc/nginx/sites-available/default


nginx -g "daemon off;"