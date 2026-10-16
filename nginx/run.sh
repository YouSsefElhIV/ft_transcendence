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

map $request_method $target {
    POST    "http://backend:8080";
    default "http://frontend:5173";
}

server {
    listen 80;
    server_name www.2Chess.ma 2Chess.ma localhost;

    resolver 127.0.0.11;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    # location ~ ^/(api|verify|register|refresh|forgot|otp-status|reset|verify-reset|ws)(/|$) {

    location / {
        proxy_pass http://frontend:5173;
    }

    location /login {
        proxy_pass $target$request_uri;
    }

    location /login/otp-status {
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_pass http://backend:8080;
    }

    location /api {
        proxy_pass http://backend:8080;
    }

    location /verify {
        proxy_pass http://backend:8080;
    }

    location /register {
        proxy_pass http://backend:8080;
    }

    location /refresh {
        proxy_pass http://backend:8080;
    }

    location /forgot {
        proxy_pass http://backend:8080;
    }

    location /otp-status {
        proxy_pass http://backend:8080;
    }

    location /reset {
        proxy_pass http://backend:8080;
    }

    location /verify-reset {
        proxy_pass http://backend:8080;
    }

    

    location /ws {
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_pass http://backend:8080;
    }


}' >> /etc/nginx/sites-available/default


nginx -g "daemon off;"