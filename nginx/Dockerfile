FROM nginx:alpine
# The official image runs envsubst on *.template files at startup
ENV MAINTENANCE_MODE=off
COPY maintenance.html /usr/share/nginx/maintenance/maintenance.html
COPY default.conf.template /etc/nginx/templates/default.conf.template