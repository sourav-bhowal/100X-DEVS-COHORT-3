import { prismaClient } from "db";

export default async function Home() {
  const users = await prismaClient.user.findMany();
  return (
    <div>
      <h1>Users</h1>
      {users.map((user) => (
        <div key={user.id}>
          <h2>{user.username}</h2>
          <p>{user.password}</p>
        </div>
      ))}
    </div>
  );
}

// export const revalidate = 60 // revalidate every 60 seconds
// or
// export const dynamic = 'force-dynamic'
