# build stage
FROM eclipse-temurin:17-jdk-alpine AS builder

RUN apk add --no-cache maven

RUN mkdir -p /app/uploads/images

WORKDIR /app/uploads/images
COPY images/defaultImage.png ./

WORKDIR /app

COPY pom.xml ./
COPY lombok.config ./

RUN mvn dependency:go-offline

COPY src ./src

RUN mvn clean package -DskipTests

# Run stage
FROM eclipse-temurin:17-jre-alpine AS runner

WORKDIR /app

COPY --from=builder /app/target/*.jar /app/app.jar
COPY --from=builder /app/uploads/images/defaultImage.png /app/uploads/images/defaultImage.png

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]