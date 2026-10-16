all: build up

build:
	docker compose -f ./docker-compose.yml build

up:
	docker compose -f ./docker-compose.yml up -d

down:
	docker compose -f ./docker-compose.yml down

clean:
	docker compose -f ./docker-compose.yml down --rmi all

re: clean all

.PHONY: build up down clean