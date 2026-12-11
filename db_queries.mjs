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
	createDb: `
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
		user_password TEXT NOT NULL,
		user_name varchar(60),
		user_session varchar(60)
	)
	`,
	createTasks: sql`
	CREATE TABLE IF NOT EXISTS userTasks(
		task_id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
		task_name VARCHAR(60) NOT NULL,
		task_desc VARCHAR(100),
		task_level INT,
		catId INT,
		id_user INT,
		CONSTRAINT fk_userId
		FOREIGN KEY (id_user)
		REFERENCES userInfo(user_id)
		ON DELETE CASCADE
	)
	`,
	createCategories: sql`
	CREATE TABLE IF NOT EXISTS userCategories (
		cat_id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
		cat_name VARCHAR(60),
		cat_user SERIAL,
		CONSTRAINT fk_cat_user FOREIGN KEY (cat_user)
		REFERENCES userInfo(user_id)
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

	insertCategory: async function (category_info) {},
};
export { sql, create_db, query_db };
