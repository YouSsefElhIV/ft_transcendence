all: build up

build:
	mkdir -p $(HOME)/data/db
	mkdir -p $(HOME)/data/logs
	mkdir -p $(HOME)/data/images
	docker compose -f ./docker-compose.yml build

up:
	docker compose -f ./docker-compose.yml up -d

down:
	docker compose -f ./docker-compose.yml down

clean:
	docker compose -f ./docker-compose.yml down --rmi all

delete: down
	docker run --rm -v $(HOME)/data:/data alpine rm -rf /data/db

restart: clean delete all

re: clean all

.PHONY: build up down clean