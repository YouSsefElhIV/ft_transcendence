FROM debian:bookworm-slim

RUN apt update && apt install nginx openssl libssl-dev -y

COPY --chmod=777 ./run.sh /run.sh

EXPOSE 80 443

ENTRYPOINT [ "/run.sh" ]