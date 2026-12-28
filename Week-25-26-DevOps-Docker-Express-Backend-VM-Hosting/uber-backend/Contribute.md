## Manual installation
1. Install node.js and npm
2. Clone the repository 
3. Run `npm install` in the root directory of the project
4. Install Docker
5. Start the DB locally using Docker
- `docker run -d -p 27017:27017 --name docker run --name mongo-db -p 27017:27017
-e MONGO_INITDB_ROOT_USERNAME=myuser
-e MONGO_INITDB_ROOT_PASSWORD=mypassword
-e MONGO_INITDB_DATABASE=mydatabase
-v mongo_data:/data/db
-d mongo:latest`
6. Put the .env file in the root directory of the project
7. Run `npm run dev` in the root directory of the project

## Docker Compose installation
1. Install Docker
2. Clone the repository
3. Put the .env file in the root directory of the project
4. Run `docker-compose up` in the root directory of the project

