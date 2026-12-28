import React from "react";
import { prisma } from "@repo/database/prisma";

export default async function Home() {
  const users = await prisma.user.findMany();

  return (
    <div className="text-white">
      <h1 className="text-2xl">Users</h1>
      <ul>
        {users.map((user) => (
          <li key={user.id}>{user.email}</li>
        ))}
      </ul>
    </div>
  );
}
