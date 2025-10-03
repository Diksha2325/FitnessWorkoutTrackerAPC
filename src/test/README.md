# Fitness Tracker Testing Documentation

This document outlines the testing approach for the Fitness Tracker application, focusing on the ActivityService component.

## Test Types Implemented

### 1. Unit Tests with Mockito

Unit tests for the `ActivityService` class using Mockito to mock dependencies:

- Located in: `src/test/java/com/example/service/ActivityServiceTest.java`
- Tests all major service methods including:
  - Activity creation
  - Retrieval operations
  - Update operations
  - Delete operations
  - Error handling

### 2. Integration Tests with Testcontainers

Integration tests using Spring Boot Test and Testcontainers for PostgreSQL:

- Located in: `src/test/java/com/example/integration/ActivityServiceIntegrationTest.java`
- Uses real PostgreSQL database in a Docker container
- Tests end-to-end functionality with actual database operations
- Verifies persistence and retrieval across service operations

### 3. Load Testing with JMeter

JMeter test plan to simulate 50 concurrent users adding activities:

- Located in: `src/test/resources/ActivityLoadTest.jmx`
- Simulates 50 concurrent users
- Each user performs 5 activity creation operations
- Randomizes activity types, durations, and calorie values
- Includes detailed reporting and visualization

## Running the Tests

### Unit Tests

```bash
# Run all unit tests
mvn test

# Run only ActivityService tests
mvn test -Dtest=ActivityServiceTest
```

### Integration Tests

Ensure Docker is running on your system before executing these tests.

```bash
# Run integration tests
mvn test -Dtest=ActivityServiceIntegrationTest
```

### Load Tests

1. Install Apache JMeter
2. Open the JMeter GUI: `jmeter`
3. Load the test plan: `src/test/resources/ActivityLoadTest.jmx`
4. Ensure the application is running on localhost:8080
5. Run the test and analyze results

## Dependencies

For Testcontainers integration tests, add the following dependencies to your `pom.xml`:

```xml
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>testcontainers</artifactId>
    <version>1.17.6</version>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>junit-jupiter</artifactId>
    <version>1.17.6</version>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>postgresql</artifactId>
    <version>1.17.6</version>
    <scope>test</scope>
</dependency>
```