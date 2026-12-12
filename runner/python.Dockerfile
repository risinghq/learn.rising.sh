# The grading image of one Python course runtime: the course's environment, built from its
# runtime/ lock as `rising` builds it on a learner's machine, plus `rising` and `grade`. The image
# holds no course content, so it changes only when the lock does. runner/image.sh stages the
# build context: runtime/, rising and grade.
#
#   ENV_NAME    <slug>-<runtime hash>, the environment's folder name that `rising` looks for
#   UV_VERSION  the uv that builds it

ARG UV_VERSION

FROM ghcr.io/astral-sh/uv:${UV_VERSION} AS uv

FROM debian:trixie-slim AS env
ARG ENV_NAME
COPY --from=uv /uv /usr/local/bin/uv
# The interpreter uv downloads and the environment keep these paths in the final image: the
# environment's python links to the interpreter by absolute path.
ENV UV_PYTHON_INSTALL_DIR=/opt/python UV_NO_CACHE=1 UV_LINK_MODE=copy UV_COMPILE_BYTECODE=1
COPY runtime /opt/runtime
RUN env="/opt/rising/cache/rising/runtimes/${ENV_NAME}" && \
	UV_PROJECT_ENVIRONMENT="$env" uv sync --quiet --frozen --no-install-project --project /opt/runtime && \
	touch "$env/.ready"

# No uv here: a run is offline, so the baked environment is the only one it can use.
FROM debian:trixie-slim
COPY --from=env /opt/python /opt/python
COPY --from=env /opt/rising /opt/rising
COPY rising grade /usr/local/bin/
ENV XDG_CACHE_HOME=/opt/rising/cache PYTHONDONTWRITEBYTECODE=1 HOME=/tmp
USER nobody
WORKDIR /tmp
ENTRYPOINT ["grade"]
