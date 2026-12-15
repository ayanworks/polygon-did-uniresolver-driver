FROM oven/bun:1.4.4-alpine

# Create Directory for the Container
WORKDIR /usr/src/app

# Only copy the package manifest and lockfile to work directory
COPY package.json bun.lock ./

# Install all Packages
RUN bun install --frozen-lockfile

# Copy all other source code to work directory
ADD . /usr/src/app
RUN bun run build

EXPOSE 8080

CMD [ "bun", "run", "start" ]
