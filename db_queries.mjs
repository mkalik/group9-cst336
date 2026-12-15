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

	// user_session varchar(60)
	createUser: sql`
	CREATE TABLE IF NOT EXISTS userinfo(
		user_id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
		user_name VARCHAR(60) UNIQUE,
		user_password TEXT NOT NULL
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
		user_name VARCHAR(60) REFERENCES userInfo (user_name)
		ON DELETE CASCADE
	)
	`,

	createCategories: sql`
	CREATE TABLE IF NOT EXISTS userCategories (
		cat_id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
		cat_name VARCHAR(60),
		user_name VARCHAR(60) REFERENCES userInfo (user_name)
		ON DELETE CASCADE
	)
	`,
};

const query_db = {
	//for testing
	getCount: async function () {
		const usercount = await sql`
		SELECT COUNT(user_id) FROM userinfo`.count;
		return usercount;
	},
	getHashedPass: async function (name) {
		try {
			const hash = await sql`
			SELECT user_password FROM userinfo
			WHERE user_name = ${name}
			`;
			console.log(hash);
			return hash[0];
		} catch (err) {
			console.log(`no hash: ${err}`);
			return false;
		}
	},
	insertUser: async function (user) {
		try {
			console.log(user);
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
	getUser: async function (user_name) {
		const rows = await sql`
			SELECT * FROM userinfo
			WHERE user_name = ${user_name}
			`;
		return rows;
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
	getAllTasks: async function (task_id, user_name) {
		const rows = await sql`
			SELECT userTasks.task_name,
			userTasks.task_priority,
			userTasks.task_id,
			userTasks.task_date,
			userTasks.task_course
			FROM userTasks
			WHERE userTasks.user_name = ${user_name}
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
