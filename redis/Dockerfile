FROM alpine:latest

RUN apk add redis --no-cache

COPY --chmod=777 ./run.sh /run.sh

EXPOSE 6379

ENTRYPOINT ["/run.sh"]