# smartbox

Starter repository for a Smartbox IoT project. This commit establishes the requested project layout; application behavior and hardware-specific settings are not configured yet.

## Structure

- `firmware/` — PlatformIO firmware and sensor, MQTT, and display task entry points.
- `backend/` — Python application, database, MQTT integration, and API routes.
- `frontend/` — frontend application source.
- `mosquitto/` — MQTT broker configuration.
- `docker-compose.yml` — local service orchestration.
- `.env.example` — environment-variable template.

See the TODO placeholders in the source and configuration files before running the project.
