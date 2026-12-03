#!/bin/sh

mkdir -p /etc/redis

mkdir -p /var/log/redis/

chown -R redis:redis /var/log/redis/

cat > /etc/redis/redis.conf << EOF

requirepass $REDIS_PASSWORD

bind 0.0.0.0

port $REDIS_PORT

logfile /var/log/redis/redis.log

EOF


exec redis-server /etc/redis/redis.conf