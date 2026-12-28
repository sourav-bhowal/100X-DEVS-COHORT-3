import express from "express";
import prisma from "./db";

const app = express();

const port = 8000;

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.get("/test", async (req, res) => {
  await prisma.user.create({
    data: {
      name: "John Doe",
      email: "john@gmail.com",
      password: "123456",
    },
  });

  res.send("User created");
});

app.get("/test2", async (req, res) => {
  const users = await prisma.user.findMany();
  res.json(users);
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
