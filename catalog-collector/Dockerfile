FROM ghcr.io/astral-sh/uv:python3.14-alpine

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_NO_DEV=1

WORKDIR /app

# Now copy our source code 
COPY pyproject.toml uv.lock ./

# Install final project package
RUN --mount=type=cache,target=/root/.cache/uv uv sync --frozen

COPY config/ config/
COPY src/ src/


CMD ["uv", "run", "python", "src/main.py"]
