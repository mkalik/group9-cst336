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
app.use(
	session({
		secret: 'plannerDb',
		resave: false,
		saveUninitialized: false,
	}),
);
var valid = false;

//Pulls hash from db based on user name and compares to inputted password
async function compareToHash(name, input) {
	if ((name || input) === '') {
		console.log('blank input');
		return false;
	}
	const hash = await query_db.getHashedPass(name);
	console.log('in Compare');
	console.log(hash.user_password);
	console.log(JSON.stringify(hash[0]));
	if (hash.length < 1) {
		console.log('nothing found/invalid username');
		return false;
	}
	return await bcrypt.compare(input, hash.user_password);
}

//Routes
app.get('/', async (req, res) => {
	console.log('in / get');
	console.log(req.session.user_name);
	if (valid) {
		const tasks = await query_db.getAllTasks(req.session.user_name);
		res.render('index');
	} else {
		res.render('login');
	}
});

// Displays the Add Assignment page
app.get('/assignment/new', (req, res) => {
	res.render('addAssn');
});

// Receives the new assignment form data
// Needs to add session username
app.post('/assignment/new', async (req, res) => {
	console.log(req.body);
	// const task = {
	// 	task_name: req.body.task_name,
	// 	task_date: req.body.task_date,
	// 	task_desc: req.body.task_desc,
	// 	task_course: req.body.task_course,
	// 	task_priority: req.body.task_priority,
	// 	// user_name: req.session.user_name
	// };
	// const taskInsert = await query_db.insertTask(task);
	res.redirect('/assignment/new');
});

// Displays the Edit Assignment page
app.get('/assignment/edit', (req, res) => {
	let taskId = req.query.task_id;
	console.log(taskId);
	res.render('editAssn');
});

// Receives the updated assignment form data
app.post('/assignment/edit', (req, res) => {
	console.log(req.body);
	res.redirect('/assignment/new');
});

app.get('/login', (req, res) => {
	res.render('login');
});
//login function
app.post('/login', async (req, res) => {
	let body = await req.body;
	console.log(body);
	console.log(
		`user: ${req.body.user_name} | pass: ${req.body.user_password}`,
	);
	const valid_user = await query_db.getUser(req.body.user_name);
	console.log(valid_user);
	console.log(valid_user.count);
	if (valid_user.count < 1) {
		body.user_password = await bcrypt.hash(
			req.body.user_password,
			saltRounds,
		);
		const insertUser = await query_db.insertUser(body);
	} else {
		valid = await compareToHash(req.body.user_name, req.body.user_password);
		console.log(valid);
	}
	if (valid) {
		res.session.user_name = req.body.username;
	}
	res.redirect('/');
});

app.get('/api/createdb', async (req, res) => {
	// const dropcatTable = await sql`${create_db.dropCategories}`;
	// const droptaskTable = await sql`${create_db.dropTasks}`;
	// const dropuserTable = await sql`${create_db.dropUser}`;
	// console.log(dropuserTable.command);
	// console.log(dropcatTable.command);
	// console.log(droptaskTable.command);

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
	const userTest = {
		user_password: 'password',
		user_name: 'name0',
	};
	const user = {
		user_password: req.body.password,
		user_name: req.body.user_name,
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
	const taskTest = {
		task_name: 'name',
		task_date: '2000-01-01',
		task_desc: 'this is a task',
		user_name: 'name0',
	};

	//user_name = req.session.user_name

	const task = {
		task_name: req.body.task_name,
		task_date: req.body.task_date,
		task_desc: req.body.task_desc,
		task_course: req.body.task_course,
		task_priority: req.bodyd.task_priority,
		// user_name: req.body.user_name,
	};
	const taskInsert = await query_db.insertTask(task);
});

//Category insertion
app.get('/api/icat', async (req, res) => {
	const categoryTest = {
		cat_name: 'name',
		user_name: 'name0',
	};
	const category = {
		cat_name: req.body.cat_name,
		user_name: req.body.user_name,
	};
	const catInsert = await query_db.insertCategory(category);
});

app.post('/api/dtask', async (req, res) => {
	//insert id for test deletions
	const deleteTest = '';
	const deletetask = await query_db.deleteTask(req.body.task_id);
	console.log(deletetask);
	res.render('index');
});

//TODO: need to add user name session key in order to get the proper course deletions

app.post('/api/utask', async (req, res) => {
	const taskTest = {
		task_name: 'name',
		task_date: '2000-01-01',
		task_desc: 'this is a task',
		//insert the username youd like to update
		user_name: 'name0',
	};
	//user_name = req.session.user_name
	const task = {
		task_name: req.body.task_name,
		task_date: req.body.task_date,
		task_desc: req.body.task_desc,
		// user_name: req.body.user_name,
	};
	const updateTask = await query_db.updateTask(task);
	console.log(updateTask.command);
	res.render('index');
});

app.listen(3000, () => {
	console.log('server started');
});
