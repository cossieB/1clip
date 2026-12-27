FROM nginx:alpine
# The official image runs envsubst on *.template files at startup
ENV MAINTENANCE_MODE=off
COPY maintenance.html /usr/share/nginx/maintenance/maintenance.html
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY page-cache.conf /etc/nginx/snippets/page-cache.conf
COPY --chmod=755 purge-cache /usr/local/bin/purge-cache
# guard against Windows line endings
RUN sed -i 's/\r$//' /usr/local/bin/purge-cache
