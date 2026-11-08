FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y redis-server

COPY --chmod=777 ./run.sh /run.sh

EXPOSE 6379

ENTRYPOINT ["/run.sh"]