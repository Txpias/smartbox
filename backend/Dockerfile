FROM python:3.13-slim

# Install uv from the official image.
COPY --from=ghcr.io/astral-sh/uv:0.11.28 /uv /uvx /bin/

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency metadata first for better caching
COPY pyproject.toml uv.lock* ./

# Install Python dependencies into the system environment.
RUN uv sync --locked --no-dev --no-install-project

# Copy application code
COPY app ./app

# Install the application itself after the source files are available.
RUN uv sync --locked --no-dev

# Expose port
EXPOSE 8000

# Create a virtual environment and install dependencies
ENV PATH="/app/.venv/bin:$PATH"

# Run the application
CMD ["python", "-m", "app.main"]
