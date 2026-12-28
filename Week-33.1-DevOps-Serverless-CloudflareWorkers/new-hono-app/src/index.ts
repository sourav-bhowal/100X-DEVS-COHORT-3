import { Hono } from "hono";

// App initialization using Hono
const app = new Hono();

// Signup and login routes
app.post("/user/signup", async (c) => {
  const body = await c.req.json();
  const header = c.req.header("Authorization");

  return c.json({
    message: "User signed up successfully",
    user: body,
    header,
  });
});

app.post("/user/login", (c) => {
  return c.json({
    message: "User logged in successfully",
    user: c.req.json(),
  });
});

app.get("/user/:id", (c) => {
  const userId = c.req.param("id");
  return c.json({
    message: "User details fetched successfully",
    userId,
  });
});

export default app;
