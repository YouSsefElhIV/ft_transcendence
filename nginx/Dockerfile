FROM debian:bookworm-slim

RUN apt update && apt install nginx openssl libssl-dev -y

# COPY --chmod=777 ./run.sh /run.sh

COPY ./config.conf /etc/nginx/sites-available/default

EXPOSE 80 443

ENTRYPOINT ["nginx", "-g", "daemon off;"]