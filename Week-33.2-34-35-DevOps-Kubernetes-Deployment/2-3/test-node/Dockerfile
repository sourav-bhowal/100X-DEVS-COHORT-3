FROM oven/bun:1

ARG DATABASE_URL
ENV DATABASE_URL=$DATABASE_URL

WORKDIR /app

COPY . .

RUN bun install

RUN bun run generate:db

EXPOSE 8000

CMD ["bun", "run", "start"]