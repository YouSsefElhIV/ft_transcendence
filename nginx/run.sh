#!/bin/bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/nginx-selfsigned.key -out /etc/ssl/certs/nginx-selfsigned.crt -subj "/C=MO/L=KH/O=1337/OU=student/CN=${DOMAIN_NAME}"

rm -rif /etc/nginx/sites-available/default /etc/nginx/sites-enabled/default

ln -s /etc/nginx/sites-available/2Chess.conf /etc/nginx/sites-enabled/2Chess.conf

cat > /etc/nginx/sites-available/2Chess.conf << EOF 
map \$http_upgrade \$connection_upgrade {
    default upgrade;
    ""      close;
}

map \$request_method \$target {
    POST    "http://spring:8080";
    # default "http://spring:8080";
    default "http://react:5173";
}

server {
    listen 443 ssl;
    # listen 80;
    server_name www.$DOMAIN_NAME $DOMAIN_NAME localhost;

    client_max_body_size 6M;


    ssl_certificate /etc/ssl/certs/nginx-selfsigned.crt;
    ssl_certificate_key /etc/ssl/private/nginx-selfsigned.key;


    resolver 127.0.0.11;
    proxy_http_version 1.1;
    proxy_set_header Host \$http_host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_set_header X-Forwarded-Host \$http_host;
    proxy_set_header X-Forwarded-Port 4343;


    # location ~ ^/(api|verify|register|refresh|forgot|otp-status|reset|verify-reset|ws)(/|$) {

    location / {
        proxy_pass http://react:5173;
    }

    # location / {
    #     proxy_pass http://spring:8080;
    # }

    location /login {
        proxy_pass \$target\$request_uri;
    }

    location /login/ {
        proxy_pass http://spring:8080;
    }

    location /oauth2 {
        proxy_pass http://spring:8080;

    }

    location /api {
        proxy_pass http://spring:8080;
    }

    location /verify {
        proxy_pass http://spring:8080;
    }

    location /logout {
        proxy_pass http://spring:8080;
    }

    location /register {
        proxy_pass http://spring:8080;
    }

    location /refresh {
        proxy_pass http://spring:8080;
    }

    location /forgot {
        proxy_pass http://spring:8080;
    }

    location /otp-status {
        proxy_pass http://spring:8080;
    }

    location /reset {
        proxy_pass http://spring:8080;
    }

    location /verify-reset {
        proxy_pass http://spring:8080;
    }

    

    location /ws {
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection \$connection_upgrade;

        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
        proxy_buffering off;

        proxy_pass http://spring:8080;
    }


}

server {
    listen 80;
    server_name www.$DOMAIN_NAME $DOMAIN_NAME localhost;

    return 301 https://\$host:4343\$request_uri;
    
}
EOF

nginx -t

exec nginx -g "daemon off;"