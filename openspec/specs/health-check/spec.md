# health-check Specification

## Purpose

Say whether the service is up, for the platform that runs it.

## Requirements

### Requirement: GET /health answers ok

The API SHALL answer `GET /health` with status 200 and the body `{"status":"ok"}`.

#### Scenario: The service is up

- **WHEN** a client asks `GET /health`
- **THEN** it answers 200 with `{"status":"ok"}`
