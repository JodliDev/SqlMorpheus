import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SqliteDialect from "../../src/lib/dialects/SqliteDialect.ts";
import { DatabaseAccess } from "../../src/index.ts";
import { createSQLiteAccess } from "./dialects.integration.test.ts";

describe("SqliteDialect", () => {
	const mockAccess = {
		runReadStatement: vi.fn(),
		runWriteStatement: vi.fn(),
		runTransaction: vi.fn(),
	} satisfies DatabaseAccess;
	
	const mockDialect = new SqliteDialect(mockAccess);
	
	describe("formatValueToSql", () => {
		it("should format date values correctly", () => {
			const result = mockDialect.formatValueToSql(new Date("2025-07-20"), "date");
			expect(result).toBe(new Date("2025-07-20").getTime().toString());
		});
		
		it("should format datetime values correctly", () => {
			const result = mockDialect.formatValueToSql(new Date("2025-07-20T15:30:00"), "dateTime");
			expect(result).toBe(new Date("2025-07-20T15:30:00").getTime().toString());
		});
		
		it("should format time values correctly", () => {
			const result = mockDialect.formatValueToSql(new Date("2025-07-20T15:30:00"), "time");
			expect(result).toBe(new Date("2025-07-20T15:30:00").getTime().toString());
		});
		
		it("should format true boolean values correctly", () => {
			const result = mockDialect.formatValueToSql(true, "boolean");
			expect(result).toBe("1");
		});
		
		it("should format false boolean values correctly", () => {
			const result = mockDialect.formatValueToSql(false, "boolean");
			expect(result).toBe("0");
		});
	});
	
	describe("getForeignKeys", () => {
		const dbAccess = createSQLiteAccess();
		let sqlDialect: SqliteDialect;
		
		beforeEach(() => {
			sqlDialect = new SqliteDialect(dbAccess);
		});
		afterEach(() => {
			dbAccess.close();
		});

		it("should return foreign key to primary key correctly when the column is not explicitly defined", async () => {
			await dbAccess.runTransaction(
				sqlDialect.createTable("parent", [
					sqlDialect.columnDefinition("id", sqlDialect.getSqlType("number"), true),
				])
			);
			await dbAccess.runTransaction(`CREATE TABLE IF NOT EXISTS "child" (
    			"id" INTEGER PRIMARY KEY,
                "parentId" INTEGER,
                FOREIGN KEY ("parentId") REFERENCES "parent"
            );`);
			
			expect(await sqlDialect.getForeignKeys("child")).toEqual([
				{
					fromTable: "child",
					fromColumn: "parentId",
					toTable: "parent",
					toColumn: "id",
					onUpdate: "NO ACTION",
					onDelete: "NO ACTION",
				}
			]);
		});
	})
});