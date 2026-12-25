# smartbox

Starter repository for a Smartbox IoT project.

## Run the backend

Install [uv](https://docs.astral.sh/uv/getting-started/installation/) (`brew install uv` on macOS), then run these commands from the repository root.

```sh
cd backend
uv sync --locked
uv run uvicorn app.main:app --reload
```

Open [the API docs](http://127.0.0.1:8000/docs) to try the endpoints.
uv uses Python 3.13 by default for this project and creates `backend/.venv` automatically.

To add a dependency, run `uv add <package>` in `backend/`. Commit both `pyproject.toml` and `uv.lock` when dependencies change.

## Structure

- `firmware/` — PlatformIO firmware and sensor, MQTT, and display task entry points.
- `backend/` — Python application, database, MQTT integration, and API routes.
- `frontend/` — frontend application source.
- `mosquitto/` — MQTT broker configuration.
- `docker-compose.yml` — local service orchestration.
- `.env.example` — environment-variable template.

The firmware, database, MQTT, and Docker configurations still have TODOs.
