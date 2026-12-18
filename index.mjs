import express from 'express';
import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import session from 'express-session';
import 'dotenv/config';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({ extended: true }));

app.set('trust proxy', 1);
app.use(
	session({
		secret: 'keyboard cat',
		resave: false,
		saveUninitialized: true,
	}),
);

//setting up database connection pool
const pool = mysql.createPool({
	host: process.env.DB_HOST,
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_DATABASE,
	connectionLimit: 10,
	waitForConnections: true,
});

function isAuthenticated(req, res, next) {
	if (!req.session.currentUser) {
		res.redirect('/login');
	} else {
		//allows the nav to display user info and logout button
		res.locals.currentUser = req.session.currentUser;
		next();
	}
}

//routes
//any time index needs to be rendered, render using this
app.get('/', isAuthenticated, async (req, res) => {
	let sql = `SELECT *
			    FROM userTasks
                WHERE user_name=?
			    ORDER BY task_date ASC
			    LIMIT 4`;
    const [rows] = await pool.query(sql, [req.session.currentUser]);

    let sqlPending =    `SELECT COUNT(*) AS pending
                        FROM userTasks
                        WHERE user_name = ? AND task_status = 0`;
    const [rowsPending] = await pool.query(sqlPending, [req.session.currentUser]);

    let sqlComplete =   `SELECT COUNT(*) AS complete
                        FROM userTasks
                        WHERE user_name = ? AND task_status = 1`;
    const [rowsComplete] = await pool.query(sqlComplete, [req.session.currentUser]);

    let sqlDue =    `SELECT COUNT(*) AS dueSoon
                    FROM userTasks
                    WHERE user_name = ?
                    AND task_status = 0
                    AND task_date <= DATE_ADD(CURDATE(), INTERVAL 5 DAY)`;
  const [rowsDue] = await pool.query(sqlDue, [req.session.currentUser]);
    res.render('index', { taskList: rows , pending:rowsPending[0].pending, complete:rowsComplete[0].complete, dueSoon:rowsDue[0].dueSoon });

});

app.get('/login', (req, res) => {
	res.render('login');
});

app.get('/logout', isAuthenticated, (req, res) => {
	req.session.destroy();
	res.redirect('/login');
});

//Displays the Add Assignment page with the users items
app.get('/assignment/new', isAuthenticated, async (req, res) => {
	let username = req.session.currentUser;

	let sql = `SELECT *
              FROM userTasks
              WHERE user_name = ?
              ORDER BY task_date ASC`;

	const [rows] = await pool.query(sql, [username]);
	res.render('addAssn', { taskList: rows });
});

app.post('/createAccount', async (req, res) => {
	let username = req.body.userName;
	let password = req.body.userPassword;
	let confirmPassword = req.body.confirmPassword;

	if (password != confirmPassword) {
		res.render('login', { message: 'Passwords did not match!' });
	} else {
		let passHash = await bcrypt.hash(password, 10);

		let sqlCheck = `SELECT *
                            FROM userinfo
                            WHERE user_name=?`;
		const [row] = await pool.query(sqlCheck, [username]);

		if (row.length > 0) {
			res.render('login', {
				message: `${username} already has an account.`,
			});
		} else {
			let sqlCreate = `INSERT INTO userinfo
                                (user_name, user_password)
                                VALUES (?, ?)`;
			const [rows] = await pool.query(sqlCreate, [username, passHash]);
			res.render('login', {
				message: `Account created, login to confirm.`,
			});
		}
	}
});

app.post('/assignment/new', isAuthenticated, async (req, res) => {
	let username = req.session.currentUser;
	let task_name = req.body.task_name;
	let task_date = req.body.task_date;
	let task_desc = req.body.task_desc;
	let task_course = req.body.task_course;
	let task_priority = req.body.task_priority;
	let sql = `INSERT INTO userTasks
                (task_name, task_date, task_desc,
                task_course, task_priority, user_name)
                VALUES (?, ?, ?, ?, ?, ?)`;
	let params = [
		task_name,
		task_date,
		task_desc,
		task_course,
		task_priority,
		username,
	];
	const [rows] = await pool.query(sql, params);

	//keeps user on teh add assn page after saving
	res.redirect('/assignment/new');
});

//Retrieves an assignment only if it belongs to the logged in user
app.get('/assignment/edit', isAuthenticated, async (req, res) => {
	let taskId = req.query.taskId;
	let username = req.session.currentUser;

	let sql = `SELECT *,
                DATE_FORMAT(task_date, '%Y-%m-%d') AS formatted_date
                FROM userTasks
                WHERE task_id=?
                AND user_name = ?`;
	const [rows] = await pool.query(sql, [taskId, username]);

	if (rows.length === 0) {
		return res.redirect('/');
	}
	//Retrieves all the assignments beloging to the user
	let listSql = `SELECT *
                  FROM userTasks
                  WHERE user_name = ?
                  ORDER BY task_date ASC`;

	const [taskList] = await pool.query(listSql, [username]);

	res.render('editAssn', {
		taskInfo: rows, //the selected assignment
		taskList: taskList, //all of the users assignments
	});
});

app.post('/assignment/edit', isAuthenticated, async (req, res) => {
	let task_Id = req.body.task_id;
	let task_name = req.body.task_name;
	let task_date = req.body.task_date;
	let task_desc = req.body.task_desc;
	let task_course = req.body.task_course;
	let task_priority = req.body.task_priority;
	let task_status = [].concat(req.body.completed).pop();
	let sql = `UPDATE userTasks
                SET task_name = ?,
                task_date = ?,
                task_desc = ?,
                task_course = ?,
                task_priority = ?,
                task_status = ?
                WHERE task_id = ? AND user_name=?`; //add in protection so on owner user can edit task
	let params = [
		task_name,
		task_date,
		task_desc,
		task_course,
		task_priority,
		task_status,
		task_Id,
		req.session.currentUser,
	];
	const [rows] = await pool.query(sql, params);

	//keeps user on the add assn page after saving
	res.redirect('/assignment/new');
});

app.post('/login', async (req, res) => {
	let username = req.body.userName;
	let password = req.body.userPassword;

	let sql = `SELECT *
                FROM userinfo
                WHERE user_name=?`;
	const [rows] = await pool.query(sql, [username]);

	let passHash = '';
	if (rows.length > 0) {
		passHash = rows[0].user_password;
	}

	let match = await bcrypt.compare(password, passHash);

	if (match) {
		req.session.currentUser = username;
		res.redirect('/');
	} else {
		res.render('login', { message: 'Inccorect Username or Password!' });
	}
});

app.post('/assignment/delete', isAuthenticated, async (req, res) => {
	console.log('delete form submitted:', req.body);

	let taskId = req.body.task_id;
	let username = req.session.currentUser;
	let returnPage = req.body.returnPage;
	let editTaskId = req.body.editTaskId;

	let sql = `DELETE FROM userTasks
              WHERE task_id = ?
              AND user_name = ?`;

	let params = [taskId, username];
	await pool.query(sql, params);

	if (returnPage === '/') {
		res.redirect('/');
	} else if (
		returnPage === '/assignment/edit' &&
		editTaskId &&
		editTaskId !== taskId
	) {
		res.redirect('/assignment/edit?taskId=' + editTaskId);
	} else {
		res.redirect('/assignment/new');
	}
});


//updates the completed assignment checkbox status
app.post('/api/assignment/status', isAuthenticated, async (req, res) => {
    let taskId = Number(req.body.task_id);
    let taskStatus = req.body.task_status;
    let username = req.session.currentUser;

    //checks the assignment id and completion status
    if (taskStatus !== "0" && taskStatus !== "1") {
        //should return bad request if the assignment id is invalid or the completion status is not 1 or 0
        return res.status(400).json({ success: false });
    }
    let sql = `UPDATE userTasks
              SET task_status = ?
              WHERE task_id = ?
              AND user_name = ?`;

    let params = [taskStatus, taskId, username];
    const [result] = await pool.query(sql, params);
    res.json({ success: result.affectedRows > 0 });
});



app.get('/dbTest', async (req, res) => {
	try {
		const [rows] = await pool.query('SELECT CURDATE()');
		res.send(rows);
	} catch (err) {
		console.error('Database error:', err);
		res.status(500).send('Database error');
	}
}); //dbTest

app.get('/api/quotes', async (req, res) => {
	let getQuote = await fetch(
		'https://api.api-ninjas.com/v2/randomquotes?categories=success,wisdom',
		{
			headers: {
				'X-Api-Key': process.env.API_KEY,
			},
		},
	);

	let quote = await getQuote.json();
	console.log(quote);
	res.json({ quote: quote[0] });
});

app.get('/api/publicHoliday', async (req, res) => {
	let day = new Date();
	let date = `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
	// let date = '2026-01-01';
	console.log(date);
	let getHoliday = await fetch(
		`https://api.api-ninjas.com/v1/ispublicholiday?country=US&date=${date}`,
		{
			headers: {
				'X-Api-Key': process.env.API_KEY,
			},
		},
	);

	let Holiday = await getHoliday.json();
	console.log(Holiday);
	res.json({ Holiday });
});

app.listen(3000, () => {
	console.log('Express server running');
});
