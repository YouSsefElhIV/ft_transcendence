#!/bin/sh

mkdir -p /etc/redis

mkdir -p /var/log/redis/

chown -R redis:redis /var/log/redis/

cat > /etc/redis/redis.conf << EOF

# not enable this in production mode because it is synchronous so it will block your client
#save 60 1000 # take snapshot of redis every 60s if 1000 key has change, !!!!

requirepass $REDIS_PASSWORD

bind 0.0.0.0

port $REDIS_PORT

logfile /var/log/redis/redis.log

EOF


exec redis-server /etc/redis/redis.conf