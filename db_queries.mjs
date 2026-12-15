import postgres from 'postgres';

//db connection to postgres
//local
const sql = postgres({
	user: 'postgres',
	password: 'root',
	host: 'localhost',
	port: 3306,
	database: 'plannerDb',
	connectionLimit: 5,
});

const create_db = {
	createDb: sql`
		CREATE DATABASE IF NOT EXISTS plannerDb
		`,

	dropCategories: sql`
		DROP TABLE IF EXISTS ${sql('usercategories')}
		`,
	dropTasks: sql`
		DROP TABLE IF EXISTS ${sql('usertasks')}
		`,
	dropUsers: sql`
		DROP TABLE IF EXISTS ${sql('userinfo')}
		`,

	createUser: sql`
	CREATE TABLE IF NOT EXISTS userinfo(
		user_id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
		user_name varchar(60),
		CONSTRAINT unique_name UNIQUE (user_name),
		user_password TEXT NOT NULL,
		user_session varchar(60)
	)
	`,
	//Pass 0 for incomplete, 1 for completed
	createTasks: sql`
	CREATE TABLE IF NOT EXISTS userTasks(
		task_id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
		task_name VARCHAR(60) NOT NULL,
		task_date DATE,
		task_desc VARCHAR(100),
		task_course VARCHAR(60),
		task_priority VARCHAR(60),
		user_name VARCHAR(60)
		CONSTRAINT fk_user_name
		FOREIGN KEY (user_name)
		REFERENCES userInfo(user_name)
		ON DELETE CASCADE
	)
	`,

	createCategories: sql`
	CREATE TABLE IF NOT EXISTS userCategories (
		cat_id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
		cat_name VARCHAR(60),
		user_name VARCHAR(60)
		CONSTRAINT fk_cat_user FOREIGN KEY (user_name)
		REFERENCES userInfo(user_name)
		ON DELETE CASCADE
	)
	`,
};

const query_db = {
	//for testing
	getCount: async function () {
		const usercount = await sql`
		SELECT COUNT(user_id) FROM userinfo`;
		return usercount[0];
	},
	getHashedPass: async function (name) {
		try {
			const hash = await sql`
			SELECT user_password FROM userinfo
			WHERE user_name = ${name}
			`;
			return hash[0];
		} catch (err) {
			console.log(`Could not insert: ${err}`);
			return false;
		}
	},
	insertUser: async function (user) {
		try {
			const rows = await sql`
			INSERT INTO userinfo
			${sql(user)}
			`.values();
			console.log(rows);
			return rows;
		} catch (err) {
			console.log(`Could not insert: ${err}`);
			return false;
		}
	},
	getUser: async function (user_id) {
		const rows = await sql`
			SELECT * FROM userinfo
			WHERE user_id = ${user_id}
			`;
		return rows[0];
	},
	insertTask: async function (task_info) {
		try {
			const rows = await sql`
			INSERT INTO userTasks
			${sql(task_info)}
			`;
			return rows;
		} catch (err) {
			console.log(`Could not insert: ${err}`);
			return false;
		}
	},
	getAllTasks: async function (task_id) {
		const rows = await sql`
			SELECT userTasks.task_name,
			userTasks.task_status,
			userTasks.task_id,
			userTasks.task_date,
			userCategories.cat_name
			FROM userTasks
			JOIN userCategories
			ON userTasks.user_name = userCategories.user_name
		`;
		return rows;
	},
	updateTask: async function (task_info) {
		const rows = sql`
			UPDATE userTasks
			SET task_name = ${task_info.task_name},
			task_desc = ${task_info.task_desc},
			task_status = ${task_info.task_status},
			WHERE task_id = ${task_info.task_id}
		`;
		console.log(rows.count);
		return rows.command;
	},

	deleteTask: async function (task_info) {
		const rows = await sql`
			DELETE FROM userTasks
			WHERE task_id = ${task_info.task_id}
		`;
		console.log(rows.command);
		return rows.command;
	},

	insertCategory: async function (category_info) {
		const rows = await sql`
			INSERT INTO userCategories
			${sql(category_info)}
			`;
		console.log(rows.count);
		return rows.command;
	},
};
export { sql, create_db, query_db };
