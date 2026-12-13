import express from 'express';
import postgres from 'postgres';
import { sql, create_db, query_db } from './db_queries.mjs';
import session from 'express-session';
import bcrypt from 'bcrypt';

const app = express();
app.use(express.urlencoded({ extended: true }));
const saltRounds = 10;

app.set('view engine', 'ejs');
app.set('trust proxy', 1);
app.use(express.static('public'));

//Pulls hash from db based on user name and compares to inputted password
async function compareToHash(name, input) {
	if ((name || input) === '') {
		console.log('blank input');
		return false;
	}
	const hash = await query_db.getHashedPass(name);
	console.log(JSON.stringify(hash));
	if (hash.length < 1) {
		console.log('nothing found/invalid username');
		return false;
	}
	return await bcrypt.compare(input, hash[0].user_password);
}
//
app.get('/', (req, res) => {
	res.render('index');
});
app.get('/login', (req, res) => {
	res.render('login');
});
//login function
app.post('/login', async (req, res) => {
	let body = req.body;
	console.log(body);
	console.log(`user: ${req.body.username} | pass: ${req.body.password}`);
	const valid = await compareToHash(req.body.username, req.body.password);
	console.log(valid);
	res.render('login');
});

app.get('/api/createdb', async (req, res) => {
	//for testing
	// const dropCategories = await sql`${create_db.dropCategories}`;
	// const dropTasks = await sql`${create_db.dropTasks}`;
	// const dropUsers = await sql`${create_db.dropUsers}`;
	// console.log(dropCategories.command);
	// console.log(dropTasks.command);
	// console.log(dropUsers.command);
	const userTable = await sql`${create_db.createUser}`;
	const taskTable = await sql`${create_db.createTasks}`;
	const catTable = await sql`${create_db.createCategories}`;
	console.log(userTable.command);
	console.log(taskTable.command);
	console.log(catTable.command);
	console.log(JSON.stringify(userTable));
	res.send(userTable.count);
});

//User insertion
app.get('/api/iuser', async (req, res) => {
	const count = await query_db.getCount();
	console.log(count.count);
	let name = 'name' + count.count;
	const user = {
		user_password: 'password',
		user_name: name,
	};
	user.user_password = await bcrypt.hash(user.user_password, saltRounds);
	console.log(user.user_password);
	const userInsert = await query_db.insertUser(user);
	console.log(JSON.stringify(userInsert.count));
	res.send(count);
});

//Task insertion
app.get('/api/itask', async (req, res) => {
	//might have to get the id from a session

	const task = {
		task_name: req.body.task_nam,
		task_desc: req.body.task_desc,
		task_level: req.body.task,
		user_name: req.body.user_name,
	};
	const taskInsert = await query_db.insertTask(task);
});

//Category insertion
app.get('/api/icat', async (req, res) => {
	const category = {
		cat_name: '',
		cat_user: '',
	};
	const catInsert = await query_db.insertCategory(category);
});

app.listen(3000, () => {
	console.log('server started');
});
