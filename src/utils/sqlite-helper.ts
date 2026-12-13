import { Prisma, PrismaClient } from "../../generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
// import { PrismaBunSQLite } from "prisma-sqlite-bun-adapter";

// const connectionString = Bun.env.DATABASE_URL;
//
// if (!connectionString) {
//   throw new Error("Setup your database connection in your environment system.");
// }

// if using local aqlite
// const adapter = new PrismaBunSQLite(
//   { url: "file:./prisma/ffp-server.db" },
//   { timestampFormat: "unixepoch-ms" },
// );

const adapter = new PrismaLibSql({
  url: String(process.env.TURSO_DATABASE_URL),
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export const basePrisma = new PrismaClient({ adapter });

export const prisma = basePrisma.$extends({
  model: {
    $allModels: {
      async paginate<T>(
        this: T,
        args: Prisma.Args<T, "findMany"> & {
          page?: number;
          limit?: number;
        },
      ) {
        const page = args.page ?? 1;
        const requestedLimit = args.limit ?? 10;

        if (page < 1) {
          throw new Error("Pagination page must be greater than 0.");
        }

        if (requestedLimit < 1) {
          throw new Error("Pagination limit must be greater than 0.");
        }

        const limit = Math.min(requestedLimit, 50);
        const skip = (page - 1) * limit;

        const take = limit;

        const { page: _, limit: __, ...prismaArgs } = args;

        const [data, total] = await Promise.all([
          (this as any).findMany({
            ...prismaArgs,
            skip,
            take,
          }),
          (this as any).count({
            where: (prismaArgs as any).where,
          }),
        ]);

        const lastPage = Math.ceil(total / limit);

        return {
          data,
          meta: {
            total,
            page,
            limit,
            lastPage,
            hasNextPage: page < lastPage,
            hasPrevPage: page > 1,
          },
        };
      },
    },
  },
});
