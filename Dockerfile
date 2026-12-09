FROM node:20-alpine
COPY probe.js /probe.js
RUN node /probe.js; false
