# The grading image of one Python course runtime: the course's environment, built from its
# runtime/ lock as `rising` builds it on a learner's machine, plus `rising` and `grade`. The image
# holds no course content, so it changes only when the lock does. It builds from the repository
# root; .dockerignore lets in only the files below. app/images.ts lists one build per course.
#
#   COURSE   the course's folder under courses/
#   RUNTIME  the hash of its runtime lock; <COURSE>-<RUNTIME> names the environment `rising`
#            looks for
#   RISING   the Linux x64 `rising` binary to put in the image

FROM ghcr.io/astral-sh/uv:0.13.3 AS uv

FROM debian:trixie-slim AS env
ARG COURSE
ARG RUNTIME
COPY --from=uv /uv /usr/local/bin/uv
# The interpreter uv downloads and the environment keep these paths in the final image: the
# environment's python links to the interpreter by absolute path.
ENV UV_PYTHON_INSTALL_DIR=/opt/python UV_NO_CACHE=1 UV_LINK_MODE=copy UV_COMPILE_BYTECODE=1
COPY courses/${COURSE}/runtime /opt/runtime
RUN env="/opt/rising/cache/rising/runtimes/${COURSE}-${RUNTIME}" && \
	UV_PROJECT_ENVIRONMENT="$env" uv sync --quiet --frozen --no-install-project --project /opt/runtime && \
	touch "$env/.ready"

# No uv here: a run is offline, so the baked environment is the only one it can use.
FROM debian:trixie-slim
ARG RISING=app/public/dl/rising-linux-x64
COPY --from=env /opt/python /opt/python
COPY --from=env /opt/rising /opt/rising
COPY --chmod=755 ${RISING} /usr/local/bin/rising
COPY --chmod=755 runner/grade /usr/local/bin/grade
ENV XDG_CACHE_HOME=/opt/rising/cache PYTHONDONTWRITEBYTECODE=1 HOME=/tmp
USER nobody
WORKDIR /tmp
ENTRYPOINT ["grade"]
