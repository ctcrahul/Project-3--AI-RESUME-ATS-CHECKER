FROM node:24-slim AS build
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build
FROM python:3.12-slim
WORKDIR /app/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd -m resume && mkdir /data && chown resume /data
COPY backend/ .
COPY --from=build /frontend/dist /app/frontend/dist
USER resume
ENV DATABASE_URL=sqlite:////data/resumeiq.db
EXPOSE 8000
CMD ["sh","-c","uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
